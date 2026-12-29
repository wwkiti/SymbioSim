"""Recover S53 joint trajectories from older recordings of world-space links."""

import numpy as np
from scipy.ndimage import gaussian_filter1d
from scipy.spatial.transform import Rotation, Slerp

from visualization.robot.robot_model import ROBOT_DOF_JOINT_NAMES, RobotLinkTransformExporter


def _rotations(poses):
    wxyz = np.array([pose["quaternion_wxyz"] for pose in poses], dtype=float)
    if wxyz.shape != (len(poses), 4) or not np.isfinite(wxyz).all():
        raise ValueError("invalid recorded quaternion")
    return Rotation.from_quat(wxyz[:, [1, 2, 3, 0]])


def _positions(poses):
    positions = np.array([pose["position"] for pose in poses], dtype=float)
    if positions.shape != (len(poses), 3) or not np.isfinite(positions).all():
        raise ValueError("invalid recorded position")
    return positions


def _joint_angles(links, joints, legacy):
    """Read the signed hinge rotations, independent of world heading and link length."""
    angles = np.zeros((len(links), len(ROBOT_DOF_JOINT_NAMES)))
    rotations = {"base_link": _rotations([frame["base_link"] for frame in links])}
    for i, name in enumerate(ROBOT_DOF_JOINT_NAMES):
        joint = joints[name]
        if legacy and name == "waist_yaw_joint":
            # The shoulders used to be direct children of the base.
            rotations[joint.child] = rotations["base_link"]
            continue
        child = _rotations([frame[joint.child] for frame in links])
        rotations[joint.child] = child
        relative = rotations[joint.parent].inv() * child
        angles[:, i] = relative.as_rotvec() @ joint.axis

    # The old forearm/wrist used intrinsic Z-Y-X, S53 uses Z-X-Y.
    # Swapping two angle values alone changes the palm orientation.
    for side in "lr":
        start = ROBOT_DOF_JOINT_NAMES.index(f"zarm_{side}5_joint")
        wrist = angles[:, start:start + 3]
        if legacy:
            palm = rotations[f"zarm_{side}4_link"].inv() * rotations[f"zarm_{side}7_link"]
        else:
            # Early S53 wave export baked the old scalar values into new axes.
            palm = Rotation.from_euler("ZYX", wrist)
        wrist[:] = palm.as_euler("ZXY")
    return angles


# Swing intervals measured on the original Block take, in recording seconds.
# The left foot moves back twice, then both feet shift to the side. Only
# contact timing is annotated here. Placement and facing come from the take.
_BLOCK_SWINGS = {
    "l": ((14.18, 14.99), (16.08, 16.80), (18.41, 19.31)),
    "r": ((15.19, 15.99), (17.27, 18.13)),
}


def _block_targets(times, links, ankle_height):
    """Lock each support foot between steps and lift only the swinging foot."""
    targets = []
    for side in "lr":
        swings = _BLOCK_SWINGS[side]
        feet = [frame[f"leg_{side}6_link"] for frame in links]
        xy = _positions(feet)[:, :2]
        yaw = np.unwrap(_rotations(feet).as_euler("xyz")[:, 2])
        recorded = np.column_stack((xy, yaw))
        anchors = []
        lifts, landings = zip(*swings)
        for start, end in zip((times[0], *landings), (*lifts, times[-1])):
            # The long hold at the end drifts. Estimate the landing from
            # the first 1.5 seconds on that foot, before it starts sliding.
            support = recorded[(times >= start) & (times <= min(end, start + 1.5))]
            if not len(support):
                return None  # A shortened copy cannot supply every landing.
            anchors.append(np.median(support, axis=0))

        path = np.tile(anchors[0], (len(times), 1))
        height = np.full(len(times), ankle_height)
        for (lift, land), delta in zip(swings, np.diff(anchors, axis=0)):
            phase = np.clip((times - lift) / (land - lift), 0, 1)
            # Ease into both contacts with zero horizontal and vertical speed.
            path += (phase**2 * (3 - 2 * phase))[:, None] * delta
            clearance = min(0.04, 0.25 * np.linalg.norm(delta[:2]))
            height += clearance * (4 * phase * (1 - phase))**2
        targets.append((np.column_stack((path[:, :2], height)), path[:, 2]))
    return targets


def _standing_targets(positions, rotation, angles, links, ankle_height):
    # Keep the recorded base XY and orientation. Estimate one stance for the
    # clip, so sway and bowing do not drag the feet with the pelvis.
    left, right = [_positions([frame[f"leg_{s}6_link"] for frame in links]) for s in "lr"]
    width = np.median(np.linalg.norm(left[:, :2] - right[:, :2], axis=1))
    heading = np.median(np.unwrap(rotation.as_euler("xyz")[:, 2]))
    lateral_axis = np.array([-np.sin(heading), np.cos(heading), 0.0])
    center = np.r_[np.median(positions[:, :2], axis=0), ankle_height]
    ankles = [center + lateral_axis * width / 2, center - lateral_axis * width / 2]
    foot_yaws = heading + np.median(angles[:, [1, 7]], axis=0)
    return [(ankle, np.full(len(links), yaw)) for ankle, yaw in zip(ankles, foot_yaws)]


def _solve_legs(positions, rotation, angles, targets, joints):
    """Fit the S53 pelvis height and both leg chains to the ankle targets."""
    def offset(name):
        return joints[name].origin[:3, 3]

    # The S53 has symmetric legs. Account for the small X offsets of the
    # knee and ankle when applying the cosine rule in the leg's pitch plane.
    bones = np.array([offset("leg_l4_joint"), offset("leg_l5_joint")])
    thigh, shin = np.linalg.norm(bones, axis=1)
    thigh_bias, shin_bias = np.arctan2(-bones[:, 0], -bones[:, 2])
    bend = np.maximum(angles[:, [3, 9]].mean(axis=1), 0.2)  # avoid locking the knees
    length_sq = thigh**2 + shin**2
    reach_sq = length_sq + 2 * thigh * shin * np.cos(bend - thigh_bias + shin_bias)

    # The hip roll changes the height of the hip pitch joint. Refine the
    # common base height against the more extended leg, then solve each leg.
    for iteration in range(4):
        heights = []
        for i, side in enumerate("lr"):
            ankle, yaw = targets[i]
            forward = np.column_stack((np.cos(yaw), np.sin(yaw), np.zeros_like(yaw)))
            lateral = np.column_stack((-np.sin(yaw), np.cos(yaw), np.zeros_like(yaw)))
            delta = ankle - positions - rotation.apply(offset(f"leg_{side}1_joint"))
            # The pitch plane contains both the hip-to-ankle line and foot X.
            normal = np.cross(forward, delta)
            normal /= np.linalg.norm(normal, axis=1, keepdims=True)
            local = rotation.inv().apply(normal)
            roll = np.arctan2(local[:, 2], local[:, 1])
            twist = np.arcsin(np.clip(-local[:, 0], -1, 1))
            plane = rotation * Rotation.from_euler("XZ", np.column_stack((roll, twist)))
            leg = delta - plane.apply(offset(f"leg_{side}3_joint"))
            if iteration < 3:
                rise = np.sqrt(np.maximum(0, reach_sq - np.sum(leg[:, :2]**2, axis=1)))
                heights.append(positions[:, 2] + leg[:, 2] + rise)
                continue

            x, _, z = plane.inv().apply(leg).T
            flex = np.arccos(np.clip((x**2 + z**2 - length_sq) / (2 * thigh * shin), -1, 1))
            knee = flex + thigh_bias - shin_bias
            hip = (np.arctan2(-x, -z) - thigh_bias
                   - np.arctan2(shin * np.sin(flex), thigh + shin * np.cos(flex)))
            toe = plane.inv().apply(forward)
            pitch = np.arctan2(-toe[:, 2], toe[:, 0]) - hip - knee
            ankle_roll = np.arctan2(-normal[:, 2], np.sum(normal * lateral, axis=1))
            angles[:, 6*i:6*(i+1)] = np.column_stack((roll, twist, hip, knee, pitch, ankle_roll))
        if heights:
            positions[:, 2] = np.minimum(*heights)


def _match_right_hand(positions, rotation, angles, links, times, meshes, joints, high_five):
    """Blend in a damped IK correction only as the two recorded hands meet."""
    if not meshes or any("zarm_r7_end_effector" not in frame for frame in links):
        return
    indices = np.searchsorted([m["time"] for m in meshes], times, side="right") - 1
    skeletons = [meshes[max(0, i)].get("smpl_joints") for i in indices]
    if any(not isinstance(skeleton, list) or len(skeleton) < 24 for skeleton in skeletons):
        return
    human = np.array([skeleton[23] for skeleton in skeletons], dtype=float)  # SMPL right hand
    if human.shape != positions.shape or not np.isfinite(human).all():
        return
    source = _positions([frame["zarm_r7_end_effector"] for frame in links])
    distance = np.linalg.norm(source - human, axis=1)
    # Fade in over the last 16 cm of the approach. Both hand references
    # are inside their meshes, so leave room for the two palms.
    weight = gaussian_filter1d(np.clip((0.39 - distance) / 0.16, 0, 1), 1.1)[:, None]
    # On the S53 right hand, local -Z points along the fingers and +Y
    # faces out of the palm. Point the fingers up or forward respectively.
    if high_five:
        goal = human - rotation.apply([0.07, 0, 0])
        palm = rotation * Rotation.from_matrix([[0, 1, 0], [1, 0, 0], [0, 0, -1]])
        orientation_weight = 0.14
    else:
        goal = human - rotation.apply([0, 0.105, 0])
        palm = rotation * Rotation.from_matrix([[0, 0, -1], [0, 1, 0], [1, 0, 0]])
        orientation_weight = 0.05

    arm = [joints[f"zarm_r{i}_joint"] for i in range(1, 8)]
    lower = [joint.limit.lower for joint in arm]
    upper = [joint.limit.upper for joint in arm]
    original = angles[:, -7:]
    solution = original.copy()
    for iteration in range(8):
        point = positions + rotation.apply(joints["waist_yaw_joint"].origin[:3, 3])
        basis = rotation
        origins, axes = [], []
        for joint, angle in zip(arm, solution.T):
            point = point + basis.apply(joint.origin[:3, 3])
            origins.append(point)
            axes.append(basis.apply(joint.axis))
            basis = basis * Rotation.from_rotvec(angle[:, None] * joint.axis)
        point = point + basis.apply(joints["zarm_r7_end_effector_joint"].origin[:3, 3])
        if iteration == 0:
            target = point + weight * (goal - point)
            orientation = Rotation.from_rotvec(weight * (palm * basis.inv()).as_rotvec()) * basis

        # Batched geometric Jacobians. Damping keeps near-straight elbows stable.
        linear = np.cross(axes, point - np.array(origins))
        angular = orientation_weight * np.array(axes)
        jac = np.concatenate((linear, angular), axis=2).transpose(1, 2, 0)
        error = np.column_stack((target - point, orientation_weight * (orientation * basis.inv()).as_rotvec()))
        transpose = jac.transpose(0, 2, 1)
        step = transpose @ np.linalg.solve(jac @ transpose + 0.09**2 * np.eye(6), error[:, :, None])
        solution = np.clip(solution + step[:, :, 0], lower, upper)
    original += gaussian_filter1d(solution - original, 0.8, axis=0)


class S53RecordingTrack:
    """One independent FK model per recording. Sampling does not depend on seek order."""

    def __init__(self, frames, recording_id, meshes):
        self._exporter = RobotLinkTransformExporter()
        joints = self._exporter.joint_map
        # Match playback's bisect_right semantics for duplicate timestamps.
        samples = {frame["time"]: frame for frame in frames}
        self._times = np.array(list(samples), dtype=float)
        links = [frame["links"] for frame in samples.values()]
        roots = [frame["root"] for frame in samples.values()]
        self._positions = _positions(roots)
        self._rotation = _rotations(roots)
        angles = _joint_angles(links, joints, "waist_yaw_link" not in links[0])

        # Some 5–10 Hz samples arrived in bursts (e.g. 190 ms then 7 ms).
        # Limit this to two sample periods so genuine long gaps survive.
        intervals = np.diff(self._times)
        pairs = intervals[:-1] + intervals[1:] <= 0.4
        late = np.flatnonzero(pairs & (intervals[:-1] > 3 * intervals[1:])) + 1
        self._times[late] = (self._times[late - 1] + self._times[late + 1]) / 2
        if len(samples) > 1:
            self._slerp = Slerp(self._times, self._rotation)

        self._floor = np.zeros(len(samples))
        ankle_height = -joints["ll_foot_toe_joint"].origin[2, 3]
        targets = None
        if recording_id.startswith(("Handshake-", "High-five-", "Bend-", "Wave-")):
            targets = _standing_targets(self._positions, self._rotation, angles, links, ankle_height)
        elif recording_id == "Block-20260727-160110":
            targets = _block_targets(self._times, links, ankle_height)
        if targets is not None:
            _solve_legs(self._positions, self._rotation, angles, targets, joints)
        else:
            # Other legacy motions may step onto an object or leave the floor.
            soles = [key for key in links[0] if "_foot_" in key]
            if soles:
                heights = [_positions([f[key] for f in links])[:, 2] for key in soles]
                self._floor = np.maximum(0.0, np.min(heights, axis=0))
        if recording_id.startswith(("Handshake-", "High-five-")):
            _match_right_hand(self._positions, self._rotation, angles, links,
                              self._times, meshes, joints, recording_id.startswith("High-five-"))

        limits = [joints[name].limit for name in ROBOT_DOF_JOINT_NAMES]
        self._lower = np.array([v.lower for v in limits])
        self._upper = np.array([v.upper for v in limits])
        self._angles = np.clip(angles, self._lower, self._upper)
        speed = np.array([v.velocity for v in limits])
        for i, dt in enumerate(np.diff(self._times), start=1):
            prev = self._angles[i - 1]
            self._angles[i] = np.clip(self._angles[i], prev - speed * dt, prev + speed * dt)
        if not np.isfinite(self._angles).all() or not np.isfinite(self._positions).all():
            raise ValueError("invalid retargeted pose")

    def sample(self, seconds):
        t = np.clip(seconds, self._times[0], self._times[-1])
        right = min(np.searchsorted(self._times, t, side="right"), len(self._times) - 1)
        left = max(0, right - 1)
        weight = (t - self._times[left]) / (self._times[right] - self._times[left]) if right else 0
        position = (1 - weight) * self._positions[left] + weight * self._positions[right]
        angles = (1 - weight) * self._angles[left] + weight * self._angles[right]
        # Even two identical values at a joint limit can round past it when blended.
        np.clip(angles, self._lower, self._upper, out=angles)
        rotation = self._slerp(t) if right else self._rotation[0]
        command = position.tolist() + rotation.as_quat().tolist() + [0.0] * 6 + angles.tolist()
        pose = self._exporter.export(command)
        # Correct sub-frame interpolation error with one rigid translation.
        height = (1 - weight) * self._floor[left] + weight * self._floor[right]
        lowest = min(link["position"][2] for name, link in pose["links"].items() if "_foot_" in name)
        dz = float(height - lowest)
        for link in pose["links"].values():
            link["position"][2] += dz
        pose["root"]["position"][2] += dz
        command[2] = pose["root"]["position"][2]
        pose["return_chr"] = command
        pose["time"] = float(t)
        return pose
