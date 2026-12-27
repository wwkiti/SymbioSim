import { test, expect } from '@playwright/test';
import { readdirSync } from 'node:fs';

const overlay = page => page.getByRole('dialog', { name: 'SymbioSim', exact: true });
const cloud = readdirSync('ui-assets').find(name => /^opening-cloud-.*\.js$/.test(name));
const cloudPath = '/ui-assets/' + cloud;

test.beforeEach(async ({ page }) => {
  // The opening must also work if the WebGL module is unavailable.
  await page.route('**/main.js', route => route.abort());
});

async function open(page) {
  await page.goto('/');
  await expect(overlay(page)).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-opening', '');
}

async function entered(page) {
  await expect(overlay(page)).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-opening', '');
  await expect(page.locator('body')).not.toHaveCSS('pointer-events', 'none');
  await expect(page.locator('#scene')).toBeVisible();
  await expect(page.locator('#scene')).toHaveCSS('pointer-events', 'auto');
  await expect(page.locator('.workspace-deck')).toHaveCSS('opacity', '1');
}

test('automatically reveals the workspace and only requests the cloud once per session', async ({ page }) => {
  const errors = [], clouds = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    if (request.url().endsWith(cloudPath)) clouds.push(request.url());
  });
  const rendererRequest = page.waitForRequest('**/main.js');
  await open(page);
  await rendererRequest;
  await expect(page.locator('.workspace-deck')).toHaveCSS('opacity', '0');
  await expect(page.locator('#scene')).toHaveCSS('transform', 'none');
  // Capture the two reconstructed figures after the camera has pulled back.
  await page.waitForTimeout(1750);
  const canvas = overlay(page).locator('canvas');
  const samples = await canvas.evaluate(el => {
    const ctx = el.getContext('2d');
    const { width, height } = el;
    const rgba = ctx.getImageData(0, height * .3, width, height * .4).data;
    const darkPixels = [0, 0];
    for (let i = 0; i < rgba.length; i += 4) {
      if (rgba[i] < 155 && rgba[i + 3] > 200) darkPixels[i / 4 % width < width / 2 ? 0 : 1]++;
    }
    return darkPixels;
  });
  expect(Math.min(...samples)).toBeGreaterThan(100);
  await entered(page);
  expect(await page.evaluate(() => sessionStorage.getItem('embodiedar-opening-seen'))).toBe('1');
  await page.reload();
  await entered(page);
  expect(clouds).toHaveLength(1);
  expect(errors).toEqual([]);
});

test('side view keeps the blue human left and the robot right at the same head height', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const views = await page.evaluate(async url => {
    // Sample the settled pose directly so the iris cannot advance during a slow test.
    const { createOpeningCloud } = await import(url);
    const canvas = document.body.appendChild(document.createElement('canvas'));
    const draw = await createOpeningCloud(canvas, new AbortController().signal);
    return [[1080, 640], [390, 844]].map(([w, h]) => {
      canvas.style.cssText = `position:fixed;width:${w}px;height:${h}px`;
      draw(2.05);
      const { width, height } = canvas;
      const pixels = canvas.getContext('2d').getImageData(0, 0, width, height / 2).data;
      const top = [height, height], blue = [0, 0];
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i] > 160) continue; // Exclude the sky and the glow.
        const side = i / 4 % width < width / 2 ? 0 : 1;
        top[side] = Math.min(top[side], Math.floor(i / 4 / width));
        if (pixels[i + 2] - pixels[i] > 110) blue[side]++;
      }
      return { top: top.map(y => y / height), blue };
    });
  }, cloudPath);
  for (const { top, blue } of views) {
    expect(Math.min(...top)).toBeGreaterThan(.04);
    expect(Math.max(...top)).toBeLessThan(.4);
    expect(Math.abs(top[0] - top[1])).toBeLessThan(.025);
    expect(blue[0]).toBeGreaterThan(100);
    expect(blue[1]).toBeLessThan(blue[0] * .05);
  }
});

test('Escape cancels the animation and releases modal focus', async ({ page }) => {
  await open(page);
  await expect(overlay(page).getByRole('button', { name: '跳过' })).toBeFocused();
  await page.keyboard.press('Escape');
  await entered(page);
  await page.mouse.move(2, 400);
  await expect(page.locator('#sidebar-toggle')).toHaveAttribute('aria-expanded', 'true');
});

test('skip works without storage, even if the cloud has not arrived', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error('Storage disabled'); };
    Storage.prototype.setItem = () => { throw new Error('Storage disabled'); };
  });
  await page.goto('/');
  await page.getByRole('button', { name: '跳过' }).click();
  await entered(page);
});

test('failure loading the cloud falls through to the workspace', async ({ page }) => {
  await page.route('**' + cloudPath, route => route.abort());
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('embodiedar-opening-seen'))).toBe('1');
  await entered(page);
});

test('reduced motion enters directly and switching it on during playback closes the opening', async ({ page }) => {
  await open(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await entered(page);
  await page.evaluate(() => sessionStorage.clear());
  const clouds = [];
  page.on('request', request => { if (request.url().endsWith(cloudPath)) clouds.push(request.url()); });
  await page.reload();
  await entered(page);
  expect(clouds).toEqual([]);
});

test.describe('mobile opening', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  test('dark theme, touch skip and resizing preserve the active workspace', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('embodiedar-theme', 'dark'));
    await open(page);
    await page.setViewportSize({ width: 430, height: 800 });
    const canvas = overlay(page).locator('canvas');
    await expect(canvas).toHaveCSS('width', '430px');
    await expect(canvas).toHaveCSS('height', '800px');
    await expect.poll(() => canvas.evaluate(el => el.getContext('2d').getImageData(1, 1, 1, 1).data[0])).toBeLessThan(70);
    await page.getByRole('button', { name: '跳过' }).tap();
    await entered(page);
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.locator('#sidebar-toggle').tap();
    await expect(page.locator('#sidebar-toggle')).toHaveAttribute('aria-expanded', 'true');
    await page.locator('#panel-close').tap();
    await expect(page.locator('#sidebar-toggle')).toHaveAttribute('aria-expanded', 'false');
  });
});
