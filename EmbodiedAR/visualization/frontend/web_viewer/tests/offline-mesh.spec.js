import { test, expect } from '@playwright/test';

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

test('loads a mesh offline and keeps it when Spark is unavailable', async ({ page }) => {
  const externalRequests = [];
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => sessionStorage.setItem('embodiedar-opening-seen', '1'));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/vendor/spark/spark.module.js') return route.abort();
    if (url.hostname !== '127.0.0.1') {
      externalRequests.push(url.href);
      return route.abort();
    }
    if (url.pathname === '/state') {
      return route.fulfill({ json: { system_status: 'DISCONNECTED', components: {}, human: null, robot: null } });
    }
    if (url.pathname.startsWith('/api/')) {
      return route.fulfill({ json: url.pathname === '/api/scenes'
        ? { ok: true, filenames: ['mesh.ply', 'splat.ply'] }
        : { ok: true, filenames: [], recordings: [] } });
    }
    if (url.pathname.startsWith('/scene_assets/')) {
      return route.fulfill({ contentType: 'application/octet-stream', body: url.pathname.endsWith('/mesh.ply') ? triangle : splat });
    }
    return route.continue();
  });

  await page.goto('/');
  const message = page.locator('#scene-message');
  await expect(message).toContainText('已加载：mesh.ply');
  await expect(page.locator('#renderer-error')).toBeHidden();
  expect(externalRequests).toEqual([]);
  expect(errors).toEqual([]);

  await page.locator('#scene-select').selectOption('splat.ply');
  await expect(message).toContainText('仍显示上一个场景');
  await expect(page.locator('#renderer-error')).toBeHidden();
  expect(externalRequests).toEqual([]);
  expect(errors).toEqual([]);
});

test('can select a mesh after the default splat fails offline', async ({ page }) => {
  const externalRequests = [];
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => sessionStorage.setItem('embodiedar-opening-seen', '1'));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/vendor/spark/spark.module.js') return route.abort();
    if (url.hostname !== '127.0.0.1') {
      externalRequests.push(url.href);
      return route.abort();
    }
    if (url.pathname === '/state') {
      return route.fulfill({ json: { system_status: 'DISCONNECTED', components: {}, human: null, robot: null } });
    }
    if (url.pathname.startsWith('/api/')) {
      return route.fulfill({ json: url.pathname === '/api/scenes'
        ? { ok: true, filenames: ['3dgs.ply', 'mesh.ply'] }
        : { ok: true, filenames: [], recordings: [] } });
    }
    if (url.pathname.startsWith('/scene_assets/')) {
      return route.fulfill({ contentType: 'application/octet-stream', body: url.pathname.endsWith('/mesh.ply') ? triangle : splat });
    }
    return route.continue();
  });

  await page.goto('/');
  const message = page.locator('#scene-message');
  await expect(message).toContainText('场景加载失败：3dgs.ply');
  expect(externalRequests).toEqual([]);
  await expect(page.locator('#renderer-error')).toBeHidden();

  await page.locator('#scene-select').selectOption('mesh.ply');
  await expect(message).toContainText('已加载：mesh.ply');
  await expect(page.locator('#renderer-error')).toBeHidden();
  expect(errors).toEqual([]);
});
