import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHumanMeshUpdater } from '../human-mesh.js';

class BufferAttribute {
  constructor(array, itemSize) {
    this.array = array;
    this.itemSize = itemSize;
  }
}

function makeViewer() {
  const geometry = {
    attributes: {},
    getAttribute(name) { return this.attributes[name]; },
    setAttribute(name, attribute) { this.attributes[name] = attribute; },
    setIndex(index) { this.index = index; },
    computeVertexNormals() {},
    computeBoundingSphere() {},
  };
  const mesh = { geometry, visible: true };
  return { mesh, update: createHumanMeshUpdater(mesh, { BufferAttribute }) };
}

const sample = { mesh_seq: 1, vertices: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], faces: [[0, 1, 2]] };

test('keeps the last mesh visible until a new mesh or an explicit clear', () => {
  const { mesh, update } = makeViewer();
  assert.equal(mesh.visible, false);
  update({ mesh_seq: null, vertices: null, faces: null });
  assert.equal(mesh.visible, false);
  update(sample);
  assert.equal(mesh.visible, true);
  assert.deepEqual(Array.from(mesh.geometry.getAttribute('position').array), sample.vertices.flat());
  update({ mesh_seq: 1, vertices: null, faces: null });
  assert.equal(mesh.visible, true);
  assert.deepEqual(Array.from(mesh.geometry.getAttribute('position').array), sample.vertices.flat());
  update({ ...sample, mesh_seq: 2, vertices: [[9, 8, 7], [6, 5, 4], [3, 2, 1]] });
  assert.equal(mesh.visible, true);
  assert.deepEqual(Array.from(mesh.geometry.getAttribute('position').array), [9, 8, 7, 6, 5, 4, 3, 2, 1]);
  update(null);
  assert.equal(mesh.visible, false);
  update({ mesh_seq: 2, vertices: null, faces: null });
  assert.equal(mesh.visible, false);
  update(sample);
  assert.equal(mesh.visible, true);
});

test('clears an action-only playback and can restore the same mesh sequence', () => {
  const { mesh, update } = makeViewer();
  update(sample);
  update({ mesh_clear: true, vertices: null, faces: null });
  assert.equal(mesh.visible, false);
  update(sample);
  assert.equal(mesh.visible, true);
});
