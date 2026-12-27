"""Small generated kinematic fixture; contains no vendor robot geometry."""

import tempfile
from pathlib import Path
from unittest.mock import patch
import xml.etree.ElementTree as ET

from visualization.robot.robot_model import ROBOT_DOF_JOINT_NAMES


def use_synthetic_robot(test_case):
    """Point motion preprocessing at an independent 27-joint test model."""
    temporary = tempfile.TemporaryDirectory()
    test_case.addCleanup(temporary.cleanup)
    path = Path(temporary.name) / "synthetic.urdf"
    robot = ET.Element("robot", name="synthetic_test_robot")
    ET.SubElement(robot, "link", name="base_link")
    for name in ROBOT_DOF_JOINT_NAMES:
        child = name.replace("_joint", "_link")
        ET.SubElement(robot, "link", name=child)
        joint = ET.SubElement(robot, "joint", name=name, type="revolute")
        parent = "waist_yaw_link" if name.startswith("zarm_") else "base_link"
        ET.SubElement(joint, "parent", link=parent)
        ET.SubElement(joint, "child", link=child)
        ET.SubElement(joint, "origin", xyz="0 0 0.1", rpy="0 0 0")
        ET.SubElement(joint, "axis", xyz="0 0 1")
        ET.SubElement(joint, "limit", lower="-3.14", upper="3.14", effort="1", velocity="1")
    ET.ElementTree(robot).write(path, encoding="utf-8", xml_declaration=True)
    patcher = patch("visualization.robot.robot_model.URDF_PATH", path)
    patcher.start()
    test_case.addCleanup(patcher.stop)
