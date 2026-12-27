import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

// A colored triangle with no normals exercises the real PLYLoader and the
// viewer's normal generation. A face-free PLY exercises the Spark route.
const triangle = `ply
format ascii 1.0
element vertex 3
property float x
property float y
property float z
property uchar red
property uchar green
property uchar blue
element face 1
property list uchar int vertex_indices
end_header
0 0 0 255 0 0
1 0 0 0 255 0
0 1 0 0 0 255
3 0 1 2
`;
const splat = `ply
format ascii 1.0
element vertex 1
property float x
property float y
property float z
property float opacity
end_header
0 0 0 1
`;

test('loads PLY meshes with Three.js and preserves the previous scene on failure', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    sessionStorage.setItem('embodiedar-opening-seen', '1');
    window.__sceneTest = { geometries: [], splats: [] };
  });
  await page.route('**/vendor/three/**', async route => {
    const name = new URL(route.request().url()).pathname.split('/vendor/three/')[1];
    let body = await readFile(path.resolve('vendor/three', name), 'utf8');
    if (name === 'addons/loaders/PLYLoader.js') {
      // Observe the real parser's output and disposal without replacing it.
      body += `\nimport { Object3D } from 'three';
        const add = Object3D.prototype.add;
        Object3D.prototype.add = function (...objects) {
          for (const object of objects) {
            if (object.isMesh && window.__sceneTest.geometries.includes(object.geometry)) window.__sceneTest.mesh = object;
          }
          return add.apply(this, objects);
        };
        const originalParse = PLYLoader.prototype.parse;
        PLYLoader.prototype.parse = function (...args) {
          const geometry = originalParse.apply(this, args);
          geometry.addEventListener('dispose', () => { geometry.wasDisposed = true; });
          window.__sceneTest.geometries.push(geometry);
          return geometry;
        };`;
    }
    await route.fulfill({ contentType: 'text/javascript', body, headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  await page.route('**/vendor/spark/spark.module.js', route => route.fulfill({
    contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' },
    body: `import { Group } from 'three';
      export class SparkRenderer extends Group {}
      export class SplatMesh extends Group {
        constructor(source) { super(); this.source = source; this.initialized = Promise.resolve(); window.__sceneTest.splats.push(this); }
        dispose() { this.wasDisposed = true; }
      }`,
  }));
  await page.route('**/state', route => route.fulfill({ json: { system_status: 'DISCONNECTED', components: {}, human: null, robot: null } }));
  await page.route('**/api/**', route => {
    const pathname = new URL(route.request().url()).pathname;
    return route.fulfill({ json: pathname === '/api/scenes'
      ? { ok: true, filenames: ['mesh.ply', 'splat.ply', 'broken.ply'] }
      : { ok: true, filenames: [], recordings: [] } });
  });
  await page.route('**/scene_assets/**', route => {
    const name = new URL(route.request().url()).pathname.split('/').pop();
    if (name === 'broken.ply') return route.fulfill({ status: 404, body: 'missing' });
    return route.fulfill({ contentType: 'application/octet-stream', body: name === 'mesh.ply' ? triangle : splat });
  });

  await page.goto('/');
  const message = page.locator('#scene-message');
  const select = page.locator('#scene-select');
  await expect(message).toContainText('已加载：mesh.ply');
  expect(await page.evaluate(() => {
    const { mesh, geometries, splats } = window.__sceneTest;
    return {
      geometryCount: geometries.length,
      splatCount: splats.length,
      vertices: mesh.geometry.getAttribute('position').count,
      hasNormals: !!mesh.geometry.getAttribute('normal'),
      hasColors: !!mesh.geometry.getAttribute('color'),
      usesColors: mesh.material.vertexColors,
      attached: !!mesh.parent,
    };
  })).toEqual({ geometryCount: 1, splatCount: 0, vertices: 3, hasNormals: true, hasColors: true, usesColors: true, attached: true });

  await select.selectOption('broken.ply');
  await expect(message).toContainText('仍显示上一个场景');
  expect(await page.evaluate(() => ({ attached: !!window.__sceneTest.mesh.parent, disposed: !!window.__sceneTest.mesh.geometry.wasDisposed })))
    .toEqual({ attached: true, disposed: false });

  await select.selectOption('splat.ply');
  await expect(message).toContainText('已加载：splat.ply');
  expect(await page.evaluate(() => ({
    meshAttached: !!window.__sceneTest.mesh.parent,
    meshDisposed: !!window.__sceneTest.mesh.geometry.wasDisposed,
    splatAttached: !!window.__sceneTest.splats[0].parent,
    splatFile: window.__sceneTest.splats[0].source.fileName,
  }))).toEqual({ meshAttached: false, meshDisposed: true, splatAttached: true, splatFile: 'splat.ply' });

  await select.selectOption('mesh.ply');
  await expect(message).toContainText('已加载：mesh.ply');
  expect(await page.evaluate(() => ({
    splatAttached: !!window.__sceneTest.splats[0].parent,
    splatDisposed: !!window.__sceneTest.splats[0].wasDisposed,
    meshAttached: !!window.__sceneTest.mesh.parent,
  }))).toEqual({ splatAttached: false, splatDisposed: true, meshAttached: true });
  expect(errors).toEqual([]);
});
