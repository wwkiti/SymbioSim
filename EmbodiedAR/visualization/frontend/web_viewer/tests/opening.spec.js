import { test, expect } from '@playwright/test';

const overlay = page => page.getByRole('dialog', { name: 'EmbodiedAR', exact: true });
async function localPoint(page, x, y) {
  return page.locator('.opening-art > svg').evaluate((svg, point) => {
    const screen = new DOMPoint(point.x, point.y).matrixTransform(svg.getScreenCTM());
    return { x: screen.x, y: screen.y };
  }, { x, y });
}
test.beforeEach(async ({ page }) => {
  await page.route('**/main.js', route => route.abort());
});

test('mouse moves the articulated arm, dwells to shake, then exits and stays dismissed on reload', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const rendererRequest = page.waitForRequest('**/main.js');
  await page.goto('/');
  await rendererRequest; // Loading begins without waiting for the handshake.
  await expect(overlay(page)).toBeVisible();
  const upper = page.locator('#intro-human-upper-arm');
  const initial = await upper.getAttribute('transform');
  const away = await localPoint(page, 550, 355);
  await page.mouse.move(away.x, away.y);
  await expect.poll(() => upper.getAttribute('transform')).not.toBe(initial);
  await expect.poll(() => page.locator('.opening-atmosphere').evaluate(el => getComputedStyle(el).transform)).not.toBe('none');
  await expect(page.locator('.opening-experience canvas')).toHaveCount(0);
  await page.mouse.move(0, 0);
  await page.waitForTimeout(350);
  await expect(overlay(page)).toHaveAttribute('data-phase', 'waiting');
  const contact = await localPoint(page, 482, 297);
  await page.mouse.move(contact.x, contact.y);
  await expect(overlay(page)).toHaveAttribute('data-phase', 'greeting');
  await expect(page.getByText('握手成功，欢迎来到EmbodiedAR')).toBeVisible();
  await expect.poll(() => page.locator('#intro-grip').evaluate(el => Number(getComputedStyle(el).opacity))).toBe(1);
  await page.screenshot({ path: testInfo.outputPath('opening-handshake.png') });
  await expect(overlay(page)).toHaveAttribute('data-phase', 'leaving');
  await expect.poll(() => page.locator('#intro-robot').evaluate(el => Number(getComputedStyle(el).opacity))).toBeLessThan(1);
  await expect(overlay(page)).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('embodiedar-opening-seen'))).toBe('1');
  await page.mouse.move(2, 400);
  await expect(page.locator('#sidebar-toggle')).toHaveAttribute('aria-expanded', 'true');
  await page.reload();
  await expect(page.locator('#sidebar-toggle')).toBeAttached();
  await expect(overlay(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('brief contact does not trigger, keyboard can complete, and Escape can interrupt a handshake', async ({ page }) => {
  await page.goto('/');
  const point = await localPoint(page, 482, 297);
  await page.mouse.move(point.x, point.y);
  await page.mouse.move(900, 600);
  await page.waitForTimeout(400);
  await expect(overlay(page)).toHaveAttribute('data-phase', 'waiting');
  await page.getByRole('button', { name: '握手进入' }).focus();
  await page.keyboard.press('Enter');
  await expect(overlay(page)).toHaveAttribute('data-phase', 'greeting');
  await page.keyboard.press('Escape');
  await expect(overlay(page)).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveCSS('pointer-events', 'none');
  await page.mouse.move(2, 400);
  await expect(page.locator('#sidebar-toggle')).toHaveAttribute('aria-expanded', 'true');
});

test('skip is immediately available even without storage or the 3D renderer', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error('Storage disabled'); };
    Storage.prototype.setItem = () => { throw new Error('Storage disabled'); };
  });
  await page.goto('/');
  await page.getByRole('button', { name: /跳过/ }).click();
  await expect(overlay(page)).toHaveCount(0);
  await page.mouse.move(2, 400);
  await expect(page.locator('#sidebar-toggle')).toHaveAttribute('aria-expanded', 'true');
});

test('touch drags the hand into contact after resizing; cancel leaves it waiting', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.route('**/main.js', route => route.abort());
  await page.goto('http://127.0.0.1:8097/');
  await expect(page.getByText('拖动人的手，与机器人握手')).toBeVisible();
  await page.setViewportSize({ width: 430, height: 800 });
  const cdp = await context.newCDPSession(page);
  const start = await localPoint(page, 506, 310);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  await page.waitForTimeout(300);
  await expect(overlay(page)).toHaveAttribute('data-phase', 'waiting');
  // Cancellation can move the arm slightly. Read the actual hand location.
  const hand = await page.locator('#intro-human-hand').boundingBox();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: hand.x + hand.width / 2, y: hand.y + hand.height / 2 }] });
  const contact = await localPoint(page, 482, 297);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [contact] });
  await expect(overlay(page)).toHaveAttribute('data-phase', 'greeting');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(overlay(page)).toHaveCount(0);
  await page.locator('#sidebar-toggle').tap();
  await expect(page.locator('#sidebar-toggle')).toHaveAttribute('aria-expanded', 'true');
  await context.close();
});

test('reduced motion enters the workspace directly', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#sidebar-toggle')).toBeAttached();
  await expect(overlay(page)).toHaveCount(0);
  await page.mouse.move(2, 400);
  await expect(page.locator('#sidebar-toggle')).toHaveAttribute('aria-expanded', 'true');
});

test('opening artwork fits light, dark and mobile viewports', async ({ page }, testInfo) => {
  await page.goto('/');
  await expect(overlay(page)).toBeVisible();
  await expect(page.locator('.opening-letter').last()).toHaveCSS('opacity', '1');
  await page.screenshot({ path: testInfo.outputPath('opening-light.png') });
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await page.screenshot({ path: testInfo.outputPath('opening-dark.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  const title = await page.locator('.opening-title h2').boundingBox();
  expect(title.x).toBeGreaterThanOrEqual(0);
  expect(title.x + title.width).toBeLessThanOrEqual(390);
  await page.screenshot({ path: testInfo.outputPath('opening-mobile.png') });
  for (const id of ['intro-human', 'intro-robot']) {
    const box = await page.locator(`#${id}`).boundingBox();
    expect(box.x).toBeGreaterThan(0);
    expect(box.x + box.width).toBeLessThan(390);
  }
  // Changing the OS preference while effects run must also stop the opening.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(overlay(page)).toHaveCount(0);
});
