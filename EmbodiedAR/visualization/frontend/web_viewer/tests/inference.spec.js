import { test, expect } from '@playwright/test';
import { mockRuntime } from './mock-runtime.js';

const actions = ['Handshake', 'Push', 'Be pushed', 'Hug', 'Wave', 'Bend', 'Link arms', 'High-five',
  'Touch head', 'Be touched on the head', 'Block', 'Be blocked', 'Pull', 'Be pulled'];

async function open(page, inference) {
  await page.addInitScript(() => sessionStorage.setItem('embodiedar-opening-seen', '1'));
  const calls = await mockRuntime(page, { inference });
  await page.goto('/');
  await page.mouse.move(2, 400);
  await expect(page.locator('#sidebar-toggle')).toHaveAttribute('aria-expanded', 'true');
  await page.mouse.move(150, 200);
  return calls;
}

test('live actions release S53, switch and reset without restarting, and expose VR and timing', async ({ page }) => {
  const info = { available: true, enabled: false, vr_enabled: true, actions, action: 'Handshake', mode: 'model', status: 'disabled', predictions: 0 };
  const calls = await open(page, info);
  const unload = page.locator('#s53-motion-unload');
  const load = page.locator('#s53-motion-load');
  const start = page.locator('#inference-start');
  const select = page.locator('#inference-action');
  const vr = page.locator('#inference-vr');
  await expect(vr).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('实时交互推理')).toBeVisible();
  await expect(unload).toBeDisabled();
  await load.click();
  await expect(unload).toBeEnabled();
  await unload.click();
  await expect(unload).toBeDisabled();
  await expect(page.locator('#s53-motion-toggle')).toBeDisabled();
  await load.click();
  await expect(page.locator('#inference-message')).toContainText('自动卸载');
  await expect(select.locator('option')).toHaveCount(14);
  await expect(start).toHaveText('开始推理');
  await start.click();
  await expect(unload).toBeDisabled();
  await expect(page.locator('.track-chip')).toHaveText('实时推理 · Handshake');
  await expect(page.locator('#inference-status')).toContainText('预测 14 帧 · 10 FPS · 延迟 37 ms');
  await expect(vr).toHaveAttribute('aria-checked', 'true');
  await select.selectOption('High-five');
  await expect(start).toHaveText('切换动作');
  await start.click();
  await expect(page.locator('.track-chip')).toHaveText('实时推理 · High-five');
  await expect(start).toHaveText('新一轮');
  await start.click();
  await vr.click();
  await expect(vr).toHaveAttribute('aria-checked', 'false');
  await page.locator('#inference-stop').click();
  await expect(start).toHaveText('开始推理');
  await expect(page.locator('.track-chip')).toHaveText('未加载轨道');
  await start.click();
  await expect(start).toHaveText('新一轮');
  await expect(vr).toHaveAttribute('aria-checked', 'false');
  info.vr_enabled = true; // Headset changed the setting between browser polls.
  await expect(vr).toHaveAttribute('aria-checked', 'true');
  expect(calls.filter(c => c.url === '/api/inference/start').every(c => !('vr_enabled' in c.payload))).toBe(true);
  expect(calls.filter(c => c.url.startsWith('/api/inference/')).map(c => c.url.split('/').pop()))
    .toEqual(['start', 'switch', 'reset', 'vr', 'stop', 'start']);
  expect(calls.some(c => c.url === '/api/robot-motion/unload')).toBe(true);
});

test('missing resources disable inference only and worker errors are visible in both themes', async ({ page }) => {
  const info = { actions, action: 'Wave', available: false, status: 'unavailable', missing: ['last(4).ckpt', 'diffusers'] };
  await open(page, info);
  await expect(page.locator('#inference-message')).toContainText('last(4).ckpt');
  await expect(page.locator('#inference-start')).toBeDisabled();
  await expect(page.locator('#inference-vr')).toBeDisabled();
  await expect(page.locator('#inference-action')).toBeDisabled();
  await expect(page.locator('#s53-motion-load')).toBeEnabled();
  await expect(page.locator('#connect-devices')).toBeEnabled();
  Object.assign(info, { available: true, status: 'warming_up', mode: 'model_fallback', enabled: true });
  await expect(page.locator('#inference-status')).toContainText('模型预热中 · Wave · 模型回退');
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveClass('dark');
  Object.assign(info, { status: 'error', enabled: false, error: '模型加载失败' });
  await expect(page.locator('#inference-message')).toContainText('模型加载失败');
  await expect(page.locator('#inference-start')).toBeEnabled();
  expect(await page.locator('#tab-controls').evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
});
