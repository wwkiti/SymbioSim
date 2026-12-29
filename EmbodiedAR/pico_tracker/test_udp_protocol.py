"""Exercise the PBS3 wire format and the receiver's committed frame order."""

import json
import struct
import unittest
from unittest.mock import patch

from pico_tracker.udp_protocol import PicoFrameAssembler, parse_packet


def fragment(epoch, frame, part, *, roles=None, ticks=123456, x=1., w=1.):
    if roles is None:
        roles = range(12 * part, 12 * (part + 1))
    header = struct.pack("<IiqiHHH", 0x50425333, frame, ticks, epoch, part, 2, len(roles))
    return header + b"".join(
        struct.pack("<iid3f4f12f", role, 0, 0., x, role, 0., 0., 0., 0., w, *([0.] * 12))
        for role in roles
    )


class PicoFrameAssemblerTests(unittest.TestCase):
    def setUp(self):
        self.receiver = PicoFrameAssembler()

    def complete(self, epoch, frame):
        self.assertIsNone(self.receiver.add_datagram(fragment(epoch, frame, 0)))
        result = self.receiver.add_datagram(fragment(epoch, frame, 1))
        self.assertEqual((result.tracking_space_epoch, result.frame_index), (epoch, frame))
        return result

    def test_wire_layout_reversed_and_duplicate_fragments(self):
        first, last = (fragment(1, 7, part) for part in (0, 1))
        self.assertEqual((len(first), len(last)), (1130, 1130))
        self.assertEqual(parse_packet(last)["joints"][0]["role"], 12)
        self.assertIsNone(self.receiver.add_datagram(last))
        self.assertIsNone(self.receiver.add_datagram(last))
        self.assertIsNone(self.receiver.tracking_space_epoch)
        result = self.receiver.add_datagram(first)
        self.assertEqual(result.timestamp_utc_ticks, 123456)
        self.assertEqual(result.positions[:, 1].tolist(), list(range(24)))
        self.assertFalse(self.receiver.requires_recalibration)

    def test_lost_fragment_does_not_block_later_frame(self):
        self.assertIsNone(self.receiver.add_datagram(fragment(1, 4, 0)))
        self.complete(1, 5)
        with self.assertRaises(ValueError):
            self.receiver.add_datagram(fragment(1, 4, 1))

    def test_duplicate_does_not_extend_half_second_ttl(self):
        with patch("pico_tracker.udp_protocol.time.monotonic") as clock:
            clock.return_value = 1.
            self.receiver.add_datagram(fragment(1, 0, 0))
            clock.return_value = 1.49
            self.receiver.add_datagram(fragment(1, 0, 0))
            clock.return_value = 1.51
            self.assertIsNone(self.receiver.add_datagram(fragment(1, 0, 1)))
            self.assertEqual(self.receiver.dropped_frames, 1)
            self.assertEqual(self.receiver.add_datagram(fragment(1, 0, 0)).frame_index, 0)

    def test_only_32_incomplete_frames_are_retained(self):
        for frame in range(33):
            self.assertIsNone(self.receiver.add_datagram(fragment(1, frame, 0)))
        self.assertEqual(self.receiver.dropped_frames, 1)
        self.assertEqual(len(self.receiver._pending), 32)
        self.assertNotIn((1, 0), self.receiver._pending)
        self.assertEqual(self.receiver.add_datagram(fragment(1, 1, 1)).frame_index, 1)

    def test_bad_packet_sizes_and_inconsistent_headers_are_rejected(self):
        packet = fragment(1, 0, 0)
        for data in (packet[:25], packet[:-1], packet + b"\0"):
            with self.assertRaises(ValueError):
                self.receiver.add_datagram(data)
        self.receiver.add_datagram(packet)
        with self.assertRaisesRegex(ValueError, "inconsistent"):
            self.receiver.add_datagram(fragment(1, 0, 1, ticks=456))
        self.complete(1, 0)

    def test_invalid_skeleton_cannot_commit_a_new_epoch(self):
        self.complete(1, 7)
        for invalid in (dict(roles=range(12, 23)), dict(roles=range(11, 23)),
                        dict(x=float("nan")), dict(w=float("inf"))):
            with self.subTest(invalid=invalid):
                self.receiver.add_datagram(fragment(4, 0, 0))
                with self.assertRaises(ValueError):
                    self.receiver.add_datagram(fragment(4, 0, 1, **invalid))
                self.assertEqual(self.receiver.tracking_space_epoch, 1)
                self.assertFalse(self.receiver.requires_recalibration)
        self.complete(1, 8)

    def test_completed_and_older_frames_are_rejected_in_same_epoch(self):
        self.complete(1, 10)
        for frame in (10, 9):
            for part in (0, 1):
                with self.assertRaises(ValueError):
                    self.receiver.add_datagram(fragment(1, frame, part))
        self.complete(1, 11)

    def test_unseen_intermediate_epoch_cannot_roll_back_1_3_2_3(self):
        self.complete(1, 10)
        self.complete(3, 2)
        self.assertTrue(self.receiver.requires_recalibration)
        self.receiver.requires_recalibration = False
        for part in (0, 1):
            with self.assertRaisesRegex(ValueError, "stale tracking_space_epoch"):
                self.receiver.add_datagram(fragment(2, 99, part))
        self.complete(3, 3)
        self.assertFalse(self.receiver.requires_recalibration)

    def test_incomplete_epoch_preserves_live_and_pending_frames(self):
        self.complete(1, 10)
        self.receiver.add_datagram(fragment(1, 11, 0))
        self.receiver.add_datagram(fragment(3, 0, 1))
        self.assertEqual(self.receiver.tracking_space_epoch, 1)
        self.assertFalse(self.receiver.requires_recalibration)
        self.assertEqual(self.receiver.add_datagram(fragment(1, 11, 1)).frame_index, 11)
        self.receiver.add_datagram(fragment(1, 12, 0))
        self.assertEqual(self.receiver.add_datagram(fragment(3, 0, 0)).tracking_space_epoch, 3)
        self.assertTrue(self.receiver.requires_recalibration)
        self.assertNotIn((1, 12), self.receiver._pending)

    def test_app_restart_with_higher_epoch_can_resume_at_frame_zero(self):
        self.complete(3, 100000)
        self.complete(1700000000, 0)
        self.assertTrue(self.receiver.requires_recalibration)
        self.receiver.requires_recalibration = False
        self.complete(1700000000, 1)
        self.assertFalse(self.receiver.requires_recalibration)

    def test_json_and_binary_share_validation_and_committed_order(self):
        self.complete(1, 2)
        joints = [dict(role=i, position=[0, 0, 0], rotation=[0, 0, 0, 1]) for i in range(24)]
        payload = dict(frame=0, tracking_space_epoch=3, timestampUtcTicks=99, joints=joints[:-1])
        with self.assertRaises(ValueError):
            self.receiver.add_datagram(json.dumps(payload).encode())
        self.complete(1, 3)
        data = json.dumps(dict(payload, joints=joints)).encode()
        self.assertEqual(self.receiver.add_datagram(data).tracking_space_epoch, 3)
        for duplicate in (data, fragment(3, 0, 0)):
            with self.assertRaises(ValueError):
                self.receiver.add_datagram(duplicate)
