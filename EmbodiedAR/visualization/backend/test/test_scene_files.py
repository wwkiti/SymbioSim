"""Scene directory listing and asset access through the viewer HTTP handler."""

import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch
from urllib.parse import quote

from visualization.backend.test.test_robot_motion_playback import MemoryConnection
from visualization.backend.web_viewer_server import make_handler


class SceneFileTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.scenes = self.root / "scene"
        self.scenes.mkdir()
        patcher = patch("visualization.backend.web_viewer_server.SCENE_DIR", self.scenes)
        patcher.start()
        self.addCleanup(patcher.stop)

    def request(self, path):
        handler = make_handler(Mock(), Mock(), Mock(), Mock())
        connection = MemoryConnection(f"GET {path} HTTP/1.0\r\n\r\n".encode())
        with patch.object(handler, "log_message"):
            handler(connection, ("127.0.0.1", 1), Mock())
        return connection.output.getvalue().split(b"\r\n\r\n", 1)

    def test_lists_supported_files_and_refreshes(self):
        for name in ("a.ply", "b.splat", "c.spz", "d.ksplat", "e.sog", "f.zip", "g.PLY", "notes.txt"):
            (self.scenes / name).write_bytes(b"data")
        (self.scenes / "folder.ply").mkdir()
        outside = self.root / "outside.ply"
        outside.write_bytes(b"outside")
        (self.scenes / "escape.ply").symlink_to(outside)
        header, body = self.request("/api/scenes")
        self.assertIn(b"200 OK", header)
        self.assertEqual(json.loads(body)["filenames"], ["a.ply", "b.splat", "c.spz", "d.ksplat", "e.sog", "f.zip", "g.PLY"])
        (self.scenes / "new.ply").write_bytes(b"new")
        self.assertIn("new.ply", json.loads(self.request("/api/scenes")[1])["filenames"])

    def test_viewer_serves_migrated_ui_assets(self):
        for path, content_type in (("/", b"text/html"), ("/ui-assets/ui.js", b"application/javascript"), ("/ui-assets/ui.css", b"text/css")):
            with self.subTest(path=path):
                header, body = self.request(path)
                self.assertIn(b"200 OK", header)
                self.assertIn(content_type, header)
                self.assertTrue(body)

    def test_viewer_serves_robot_mesh(self):
        mesh_dir = self.root / "meshes"
        mesh_dir.mkdir()
        mesh = mesh_dir / "sample.STL"
        mesh.write_bytes(b"solid sample\nendsolid sample\n")
        with patch("visualization.backend.web_viewer_server.ROBOT_ASSET_DIR", mesh_dir):
            header, body = self.request("/robot_assets/sample.STL")
        self.assertIn(b"200 OK", header)
        self.assertIn(b"model/stl", header)
        self.assertEqual(body, mesh.read_bytes())

    def test_empty_and_missing_directory(self):
        self.assertEqual(json.loads(self.request("/api/scenes")[1])["filenames"], [])
        self.scenes.rmdir()
        self.assertEqual(json.loads(self.request("/api/scenes")[1])["filenames"], [])

    def test_streams_selected_file_with_chinese_and_spaces(self):
        filename = "客厅 场景.ply"
        data = b"ply\n" + bytes(range(256)) * 5000
        (self.scenes / filename).write_bytes(data)
        header, body = self.request("/scene_assets/" + quote(filename))
        self.assertIn(b"200 OK", header)
        self.assertIn(f"Content-Length: {len(data)}".encode(), header)
        self.assertEqual(body, data)

    def test_rejects_traversal_symlinks_missing_and_unsupported_files(self):
        outside = self.root / "outside.ply"
        outside.write_bytes(b"outside")
        (self.scenes / "escape.ply").symlink_to(outside)
        (self.scenes / "notes.txt").write_bytes(b"notes")
        for filename in ("../outside.ply", "%2e%2e%2foutside.ply", "escape.ply", "notes.txt", "missing.ply", "%2Ftmp%2Foutside.ply"):
            with self.subTest(filename=filename):
                header, _ = self.request("/scene_assets/" + filename)
                self.assertIn(b"404", header)


if __name__ == "__main__":
    unittest.main()
