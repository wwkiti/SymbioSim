from functools import partial
from pathlib import Path
import tempfile
from urllib.parse import quote
import xml.etree.ElementTree as ET

import numpy as np
import yourdfpy
from scipy.spatial.transform import Rotation as SciRot

from visualization.robot import ROBOT_MODEL_DIR

URDF_PATH = ROBOT_MODEL_DIR / "urdf" / "biped_s53.urdf"
ROBOT_DOF_JOINT_NAMES = [
    "leg_l1_joint", "leg_l2_joint", "leg_l3_joint", "leg_l4_joint", "leg_l5_joint", "leg_l6_joint",
    "leg_r1_joint", "leg_r2_joint", "leg_r3_joint", "leg_r4_joint", "leg_r5_joint", "leg_r6_joint",
    "waist_yaw_joint",
    "zarm_l1_joint", "zarm_l2_joint", "zarm_l3_joint", "zarm_l4_joint", "zarm_l5_joint", "zarm_l6_joint", "zarm_l7_joint",
    "zarm_r1_joint", "zarm_r2_joint", "zarm_r3_joint", "zarm_r4_joint", "zarm_r5_joint", "zarm_r6_joint", "zarm_r7_joint",
]
LEGACY_S42_DOF_COUNT = 28


def parse_return_chr(return_chr):
    arr = np.asarray(return_chr, dtype=np.float32)
    if arr.size not in (13 + len(ROBOT_DOF_JOINT_NAMES), 13 + LEGACY_S42_DOF_COUNT):
        raise ValueError(
            f"Expected a 40-value S53 command or a 41-value legacy command, got {arr.size}"
        )

    root_pos = arr[0:3]
    root_quat = arr[3:7]
    qx, qy, qz, qw = root_quat
    raw_dof = arr[13:]
    if raw_dof.shape[0] == LEGACY_S42_DOF_COUNT:
        # Keep the existing 41-value transport format usable while the viewer
        # is switched to the S53 model.  S42/S43 is
        # [12 leg, 14 arm, 2 head], while S53 is
        # [12 leg, 1 waist yaw, 14 arm].
        dof = np.concatenate(
            [
                raw_dof[:12],
                np.zeros(1, dtype=raw_dof.dtype),
                raw_dof[12:26],
            ]
        )
    else:
        dof = raw_dof

    root_quat_wxyz = np.array([qw, qx, qy, qz], dtype=np.float32)
    return root_pos.astype(np.float32), root_quat_wxyz, dof


def load_urdf_with_resolved_meshes(urdf_path):
    urdf_path = Path(urdf_path).resolve()
    mesh_dir = urdf_path.parent.parent / "meshes"

    # The S53 URDF uses paths such as ../meshes/foo.STL and contains capsule
    # collision geometries.  The viewer only needs the kinematic graph here;
    # remove collisions from this temporary copy because yourdfpy does not
    # parse the capsule tag used by the S53 asset.
    urdf_root = ET.parse(urdf_path).getroot()
    for link in urdf_root.findall("link"):
        for collision in list(link.findall("collision")):
            link.remove(collision)

    for mesh_elem in urdf_root.findall(".//mesh"):
        mesh_name = Path(mesh_elem.attrib["filename"]).name
        mesh_path = mesh_dir / mesh_name
        if not mesh_path.is_file():
            raise FileNotFoundError(f"Robot mesh referenced by URDF does not exist: {mesh_path}")
        mesh_elem.set("filename", str(mesh_path))

    urdf_text = ET.tostring(urdf_root, encoding="unicode")

    tmp = tempfile.NamedTemporaryFile(mode="w", suffix=".urdf", delete=False)
    tmp.write(urdf_text)
    tmp.flush()
    tmp.close()
    return Path(tmp.name)


def _wxyz_to_matrix(quaternion_wxyz):
    quaternion_wxyz = np.asarray(quaternion_wxyz, dtype=np.float64)
    w, x, y, z = quaternion_wxyz
    return SciRot.from_quat([x, y, z, w]).as_matrix()


def _matrix_to_wxyz(rotation_matrix):
    quaternion_xyzw = SciRot.from_matrix(rotation_matrix).as_quat()
    x, y, z, w = quaternion_xyzw
    return np.array([w, x, y, z], dtype=np.float32)


def _compose_transform(position, quaternion_wxyz):
    transform = np.eye(4, dtype=np.float64)
    transform[:3, :3] = _wxyz_to_matrix(quaternion_wxyz)
    transform[:3, 3] = np.asarray(position, dtype=np.float64)
    return transform


def _rpy_to_wxyz(rpy):
    roll, pitch, yaw = rpy
    quat_xyzw = SciRot.from_euler("xyz", [roll, pitch, yaw]).as_quat()
    x, y, z, w = quat_xyzw
    return np.array([w, x, y, z], dtype=np.float32)


def _parse_xyz(text, default):
    if not text:
        return np.asarray(default, dtype=np.float32)
    return np.asarray([float(part) for part in text.split()], dtype=np.float32)


def make_mock_return_chr():
    root_pos = [-1.5, 0.0, 0.9]
    root_quat_xyzw = [0.0, 0.0, 0.0, 1.0]
    zero_list = [0.0] * 6
    # Keep the old 41-value mock frame for compatibility with the current
    # feeder and transport code.  parse_return_chr() maps it to S53's 27 DOFs.
    dof = [0.0] * LEGACY_S42_DOF_COUNT
    return root_pos + root_quat_xyzw + zero_list + dof


class RobotLinkTransformExporter:
    def __init__(self, urdf_path=URDF_PATH):
        resolved_urdf_path = load_urdf_with_resolved_meshes(urdf_path)
        try:
            self._urdf = yourdfpy.URDF.load(
                resolved_urdf_path,
                build_scene_graph=True,
                load_meshes=False,
                filename_handler=partial(
                    yourdfpy.filename_handler_magic,
                    dir=resolved_urdf_path.parent,
                ),
            )
        finally:
            resolved_urdf_path.unlink()
        self._link_names = list(self._urdf.link_map.keys())
        self._parent_map = {link_name: None for link_name in self._link_names}
        for joint in self._urdf.joint_map.values():
            self._parent_map[joint.child] = joint.parent

    @property
    def joint_map(self):
        """Origins, axes and limits of the model used for forward kinematics."""
        return self._urdf.joint_map

    def export(self, return_chr):
        root_pos, root_quat_wxyz, dof = parse_return_chr(return_chr)
        if dof.shape[0] != len(ROBOT_DOF_JOINT_NAMES):
            raise ValueError(f"Expected {len(ROBOT_DOF_JOINT_NAMES)} robot dofs, got {dof.shape[0]}")

        cfg = {name: float(value) for name, value in zip(ROBOT_DOF_JOINT_NAMES, dof)}
        self._urdf.update_cfg(cfg)

        world_from_base = _compose_transform(root_pos, root_quat_wxyz)
        links = {}
        for link_name in self._link_names:
            base_from_link = self._urdf.get_transform(link_name, frame_from=None)
            world_from_link = world_from_base @ base_from_link
            links[link_name] = {
                "position": world_from_link[:3, 3].astype(np.float32).tolist(),
                "quaternion_wxyz": _matrix_to_wxyz(world_from_link[:3, :3]).tolist(),
                "parent": self._parent_map.get(link_name),
            }

        return {
            "root": {
                "position": np.asarray(root_pos, dtype=np.float32).tolist(),
                "quaternion_wxyz": np.asarray(root_quat_wxyz, dtype=np.float32).tolist(),
            },
            "links": links,
        }


class RobotMeshManifestExporter:
    def __init__(self, urdf_path=URDF_PATH, assets_url_prefix="/robot_assets/"):
        self._urdf_path = Path(urdf_path).resolve()
        self._assets_dir = self._urdf_path.parent.parent / "meshes"
        self._assets_url_prefix = assets_url_prefix.rstrip("/") + "/"

    @property
    def assets_dir(self):
        return self._assets_dir

    def export(self):
        root = ET.parse(self._urdf_path).getroot()
        visuals = []

        for link_elem in root.findall("link"):
            link_name = link_elem.attrib.get("name")
            if not link_name:
                continue

            for visual_index, visual_elem in enumerate(link_elem.findall("visual")):
                geometry_elem = visual_elem.find("geometry")
                mesh_elem = None if geometry_elem is None else geometry_elem.find("mesh")
                if mesh_elem is None:
                    continue

                mesh_filename = mesh_elem.attrib.get("filename", "")
                if not mesh_filename:
                    continue

                relative_mesh_path = mesh_filename
                package_prefix = "package://kuavo_assets/models/biped_s42/meshes/"
                if mesh_filename.startswith(package_prefix):
                    relative_mesh_path = mesh_filename[len(package_prefix):]
                else:
                    relative_mesh_path = Path(mesh_filename).name

                mesh_path = (self._assets_dir / relative_mesh_path).resolve()
                if not str(mesh_path).startswith(str(self._assets_dir.resolve())):
                    continue

                origin_elem = visual_elem.find("origin")
                local_position = _parse_xyz(
                    None if origin_elem is None else origin_elem.attrib.get("xyz"),
                    [0.0, 0.0, 0.0],
                )
                local_rpy = _parse_xyz(
                    None if origin_elem is None else origin_elem.attrib.get("rpy"),
                    [0.0, 0.0, 0.0],
                )
                local_quaternion_wxyz = _rpy_to_wxyz(local_rpy)

                scale = _parse_xyz(mesh_elem.attrib.get("scale"), [1.0, 1.0, 1.0])

                color_rgba = [0.82, 0.84, 0.88, 1.0]
                material_elem = visual_elem.find("material")
                color_elem = None if material_elem is None else material_elem.find("color")
                if color_elem is not None and color_elem.attrib.get("rgba"):
                    rgba_values = [float(part) for part in color_elem.attrib["rgba"].split()]
                    if len(rgba_values) == 4:
                        color_rgba = rgba_values

                visuals.append(
                    {
                        "name": f"{link_name}#{visual_index}",
                        "link_name": link_name,
                        "url": self._assets_url_prefix + quote(relative_mesh_path),
                        "mesh_path": relative_mesh_path,
                        "format": mesh_path.suffix.lower().lstrip("."),
                        "position": local_position.tolist(),
                        "quaternion_wxyz": local_quaternion_wxyz.tolist(),
                        "scale": scale.tolist(),
                        "color_rgba": color_rgba,
                    }
                )

        return {
            "id": f"{self._urdf_path.name}:{len(visuals)}",
            "visuals": visuals,
        }
