import { test, expect } from '@playwright/test';

// A minimal standard binary 3D Gaussian PLY, independent of the large scene files.
function gaussianPly() {
  const fields = ['x', 'y', 'z', 'rot_0', 'rot_1', 'rot_2', 'rot_3', 'scale_0', 'scale_1', 'scale_2', 'opacity', 'f_dc_0', 'f_dc_1', 'f_dc_2', ...Array.from({ length: 45 }, (_, i) => `f_rest_${i}`)];
  const header = Buffer.from(`ply\nformat binary_little_endian 1.0\nelement vertex 1\n${fields.map(name => `property float ${name}`).join('\n')}\nend_header\n`);
  const data = Buffer.alloc(fields.length * 4);
  for (const [name, value] of Object.entries({ rot_0: 1, scale_0: -2, scale_1: -2, scale_2: -2, opacity: 1 })) data.writeFloatLE(value, fields.indexOf(name) * 4);
  return Buffer.concat([header, data]);
}

test('loads a Gaussian scene using the real local Spark module without internet', async ({ page }) => {
  const externalRequests = [];
  const errors = [];
  const failures = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') failures.push(message.text()); });
  await page.addInitScript(() => sessionStorage.setItem('embodiedar-opening-seen', '1'));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.hostname !== '127.0.0.1') {
      externalRequests.push(url.href);
      return route.abort();
    }
    if (url.pathname === '/state') return route.fulfill({ json: { system_status: 'DISCONNECTED', components: {}, human: null, robot: null } });
    if (url.pathname.startsWith('/api/')) return route.fulfill({ json: url.pathname === '/api/scenes' ? { ok: true, filenames: ['gaussian.ply'] } : { ok: true, filenames: [], recordings: [] } });
    if (url.pathname === '/scene_assets/gaussian.ply') return route.fulfill({ contentType: 'application/octet-stream', body: gaussianPly() });
    return route.continue();
  });
  await page.goto('/');
  await expect(page.locator('#scene-message')).toContainText('已加载：gaussian.ply', { timeout: 30000 });
  await expect(page.locator('#renderer-error')).toBeHidden();
  expect(externalRequests).toEqual([]);
  expect(errors).toEqual([]);
  expect(failures).toEqual([]);
});
