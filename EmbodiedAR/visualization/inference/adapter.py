"""Retarget S43 IK and GMR poses to a grounded S53 command."""
import xml.etree.ElementTree as ET

import numpy as np
from scipy.spatial.transform import Rotation

from visualization.robot.robot_model import ROBOT_DOF_JOINT_NAMES, URDF_PATH, RobotLinkTransformExporter


class S53Adapter:
    def __init__(self):
        import trimesh

        self.fk = RobotLinkTransformExporter()
        urdf = ET.parse(URDF_PATH)
        joints = [urdf.find(f"./joint[@name='{name}']") for name in ROBOT_DOF_JOINT_NAMES]
        self.axes = np.array([np.fromstring(j.find("axis").get("xyz"), sep=" ") for j in joints])
        self.limits = np.array([[float(j.find("limit").get(key)) for j in joints]
                                for key in ("lower", "upper")])
        self.wrists = [ROBOT_DOF_JOINT_NAMES.index(f"zarm_{side}5_joint") for side in "lr"]
        self.source_axes = self.axes.copy()
        for start in self.wrists:
            self.source_axes[start:start + 3] = np.eye(3)[[2, 1, 0]]
        self.feet = {}
        for side in ("l", "r"):
            path = URDF_PATH.parent.parent / "meshes" / f"{side}_foot_roll.STL"
            self.feet[f"leg_{side}6_link"] = trimesh.load_mesh(path).convex_hull.vertices

    def convert(self, prediction, fraction):
        roots, angles = prediction
        if not np.isfinite(roots).all() or not np.isfinite(angles).all():
            raise ValueError("Non-finite IK prediction")
        # Interpolate rotations along the shortest arc between 10 Hz predictions.
        start, end = (Rotation.from_rotvec(frame) for frame in angles)
        rotation = start * Rotation.from_rotvec((start.inv() * end).as_rotvec() * fraction)
        root = roots[0] + fraction * (roots[1] - roots[0])
        # IK omits the two right ankle joints and final wrist joint.
        # Insert zeros for those and the additional S53 waist yaw.
        pose = np.zeros((27, 3))
        vectors = rotation.as_rotvec()
        pose[:10], pose[13:26] = vectors[1:11], vectors[11:24]
        return self._command(root, rotation[0], (pose * self.source_axes).sum(axis=1))

    def convert_gmr(self, root, rotation, angles):
        # 12 leg hinges, 14 arm hinges and two head joints absent on S53.
        dof = np.r_[angles[:12], 0., angles[12:26]]
        return self._command(root, rotation, dof)

    def _command(self, root, rotation, dof):
        for start in self.wrists:
            wrist = dof[start:start + 3]
            wrist[:] = Rotation.from_euler("ZYX", wrist).as_euler("ZXY")
        dof = np.clip(dof, *self.limits)
        command = root.tolist() + rotation.as_quat().tolist() + [0.] * 6 + dof.tolist()
        if not np.isfinite(command).all():
            raise ValueError("Non-finite inference output")
        links = self.fk.export(command)["links"]
        heights = []
        for name, vertices in self.feet.items():
            link = links[name]
            w, x, y, z = link["quaternion_wxyz"]
            up = Rotation.from_quat([x, y, z, w]).as_matrix()[2]
            heights.append((vertices @ up).min() + link["position"][2])
        command[2] -= float(min(heights))
        if not np.isfinite(command[2]):
            raise ValueError("Non-finite foot height")
        return command
