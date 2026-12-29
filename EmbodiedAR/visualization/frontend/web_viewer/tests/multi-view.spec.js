import { test, expect } from '@playwright/test';
import { mockRuntime } from './mock-runtime.js';

test('three cameras share a canvas and recover from missing tracking', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => sessionStorage.setItem('embodiedar-opening-seen', '1'));
  const state = {
    robot: { root: { position: [0, 0, 1], quaternion_wxyz: [1, 0, 0, 0] } },
    human: { trans: [1, 0, 1], pose: Array(24).fill([0, 0, 0, 1]) },
  };
  await mockRuntime(page, state);
  await page.goto('/?views=3');
  const toggle = page.getByRole('button', { name: '三屏', exact: true });
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  const panes = page.locator('.camera-preview');
  await expect(panes).toHaveText(['机器人', '真人']);
  await panes.last().click();
  await expect(page.locator('#smpl-view')).toHaveAttribute('aria-pressed', 'true');
  await expect(panes).toHaveText(['自由', '机器人']);
  await page.setViewportSize({ width: 900, height: 640 });
  await panes.last().click();
  await expect(page.locator('#robot-view')).toHaveAttribute('aria-pressed', 'true');
  state.robot = null;
  await expect(page.locator('#free-view')).toHaveAttribute('aria-pressed', 'true');
  await expect(panes.first()).toBeDisabled();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(panes).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('bundled Spark renders a binary Gaussian PLY with three active views', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('embodiedar-opening-seen', '1'));
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await mockRuntime(page, {
    robot: { root: { position: [0, 0, 1], quaternion_wxyz: [1, 0, 0, 0] } },
    human: { trans: [1, 0, 1], pose: Array(24).fill([0, 0, 0, 1]) },
  });
  await page.route('**/api/scenes', route => route.fulfill({ json: { ok: true, filenames: ['s.ply'] } }));
  const names = ['x', 'y', 'z', 'f_dc_0', 'f_dc_1', 'f_dc_2', 'opacity',
    'scale_0', 'scale_1', 'scale_2', 'rot_0', 'rot_1', 'rot_2', 'rot_3'];
  const header = 'ply\nformat binary_little_endian 1.0\nelement vertex 1\n'
    + names.map(name => 'property float ' + name + '\n').join('') + 'end_header\n';
  const data = new Float32Array([1, 1, 1, 1, 1, 1, 3, -2, -2, -2, 1, 0, 0, 0]);
  const body = Buffer.concat([Buffer.from(header), Buffer.from(data.buffer)]);
  await page.route('**/scene_assets/**', route => route.fulfill({ contentType: 'application/octet-stream', body }));
  await page.goto('/');
  await expect(page.locator('#scene-message')).toContainText('已加载', { timeout: 12000 });
  const toggle = page.locator('#multi-view-toggle');
  // Count actual per-camera Spark instances across repeated activations.
  await page.evaluate(async () => {
    const { SparkRenderer } = await import('@sparkjsdev/spark');
    const render = SparkRenderer.prototype.renderTarget;
    window.previewRenderers = new Set();
    SparkRenderer.prototype.renderTarget = function (...args) {
      window.previewRenderers.add(this);
      return render.apply(this, args);
    };
  });
  for (let i = 0; i < 3; i++) {
    await toggle.click();
    await expect(page.locator('.camera-preview')).toHaveCount(2);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await toggle.click();
    await expect(page.locator('.camera-preview')).toHaveCount(0);
  }
  await toggle.click();
  await page.locator('.camera-preview').last().click();
  await expect(page.locator('#smpl-view')).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  expect(await page.evaluate(() => window.previewRenderers.size)).toBe(2);
  expect(errors).toEqual([]);
});

test('toolbar toggles in place and restores the original canvas and orbit controls', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => sessionStorage.setItem('embodiedar-opening-seen', '1'));
  await mockRuntime(page, {
    robot: { root: { position: [0, 0, 1], quaternion_wxyz: [1, 0, 0, 0] } },
    human: { trans: [1, 0, 1], pose: Array(24).fill([0, 0, 0, 1]) },
  });
  await page.goto('/');
  const toggle = page.locator('.telemetry-bar').getByRole('button', { name: '三屏' });
  const panes = page.locator('.camera-preview');
  await expect(toggle).toBeEnabled();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(panes).toHaveCount(0);
  await page.evaluate(async () => {
    window.originalCanvas = document.querySelector('#scene');
    const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
    const update = OrbitControls.prototype.update;
    OrbitControls.prototype.update = function (...args) {
      window.orbit = this;
      return update.apply(this, args);
    };
  });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(panes).toHaveText(['机器人', '真人']);
  await expect(panes.first()).toHaveCSS('border-radius', '14px');
  const label = panes.first().locator('span');
  await expect(label).toHaveCSS('color', 'rgb(32, 54, 78)');
  await page.locator('#theme-toggle').click();
  await expect(label).toHaveCSS('color', 'rgb(227, 237, 247)');
  await expect(toggle).toHaveCSS('background-color', 'rgb(78, 128, 184)');
  await panes.first().click();
  await expect(page.locator('#robot-view')).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(panes).toHaveCount(0);
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#robot-view')).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(panes).toHaveText(['自由', '真人']);
  await panes.first().click();
  await toggle.click();
  await expect(panes).toHaveCount(0);
  await expect(page.locator('#free-view')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.querySelector('#scene') === window.originalCanvas)).toBe(true);
  await expect.poll(() => page.evaluate(() => window.orbit?.enabled)).toBe(true);
  const position = () => page.evaluate(() => window.orbit.object.position.toArray());
  const before = await position();
  await page.mouse.move(700, 450);
  await page.mouse.down();
  await page.mouse.move(850, 480, { steps: 4 });
  await page.mouse.up();
  await expect.poll(position).not.toEqual(before);
  expect(errors).toEqual([]);
});
