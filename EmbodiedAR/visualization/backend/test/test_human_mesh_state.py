import unittest

from visualization.backend.playback_manager import PlaybackManager


class HumanMeshStateTests(unittest.TestCase):
    def test_playback_without_mesh_explicitly_clears_the_display(self):
        human = PlaybackManager._build_human_state({"mesh_seq": 1}, None, {})
        self.assertTrue(human["mesh_clear"])
        self.assertIsNone(human["vertices"])

    def test_playback_with_mesh_does_not_clear_the_display(self):
        mesh = {"mesh_seq": 1, "vertices": [[0, 0, 0]]}
        human = PlaybackManager._build_human_state(None, mesh, {"faces": [[0, 0, 0]]})
        self.assertFalse(human["mesh_clear"])
        self.assertEqual(human["vertices"], [[0, 0, 0]])
