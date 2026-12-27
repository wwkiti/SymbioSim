import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { mockRuntime } from './mock-runtime.js';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('embodiedar-opening-seen', '1'));
});

async function loadMotion(page) {
  const calls = await mockRuntime(page);
  await page.goto('/');
  await page.locator('.mode-nav [data-tab=controls]').click();
  await page.locator('#s53-motion-load').click();
  await expect(page.locator('.workspace-deck')).toHaveAttribute('data-mode', 'motion');
  await page.locator('#panel-close').click();
  await expect(page.locator('#hud')).toHaveAttribute('aria-hidden', 'true');
  // aria-hidden flips before the drawer finishes moving the timeline.
  await expect(page.locator('.workspace')).toHaveCSS('left', '0px');
  return calls;
}

async function scrub(page, fraction) {
  const rail = page.locator('.seek-rail');
  await expect(rail).toBeEnabled();
  const { width } = await rail.boundingBox();
  await rail.click({ position: { x: width * fraction, y: 14 } });
  await expect.poll(async () => Number(await rail.getAttribute('aria-valuenow')) /
    Number(await rail.getAttribute('aria-valuemax'))).toBeCloseTo(fraction, 2);
}

test('official emblem, independent device links, camera proxies and all original DOM identities', async ({ page }) => {
  const state = {
    system_status: 'CONNECTING', components: { vr: 'CONNECTED', pico: 'CONNECTED', mocap: 'WARMING_UP' },
    robot: { root: { position: [0, 0, 1], quaternion_wxyz: [1, 0, 0, 0] } },
    human: { trans: [0, 0, 1], pose: Array.from({ length: 24 }, () => [0, 0, 0, 1]) },
  };
  await mockRuntime(page, state);
  await page.goto('/');
  const emblem = page.locator('.wordmark svg');
  await expect(emblem).toHaveAttribute('viewBox', '0 0 48 48');
  await expect(emblem.locator('path').first()).toHaveCSS('stroke', 'rgb(59, 110, 165)');
  await expect(emblem.locator('path').last()).toHaveCSS('stroke', 'rgb(107, 155, 210)');
  await expect(emblem.locator('circle')).toHaveCount(2);
  await expect(emblem.locator('circle').first()).toHaveCSS('fill', 'rgb(107, 155, 210)');
  await expect(emblem.locator('circle').last()).toHaveCSS('fill', 'rgb(59, 110, 165)');
  const theme = page.locator('#ui-root > .radix-themes');
  await expect(theme).toHaveClass(/light/);
  await expect(theme).toHaveAttribute('data-has-background', 'false');
  await expect(theme).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(theme).toHaveCSS('pointer-events', 'none');
  await expect(page.locator('#free-view')).toHaveCSS('background-color', 'rgb(59, 110, 165)');
  const pill = page.locator('.link-pill');
  await expect(pill).toHaveAccessibleName(/PC Web ⇄ PICO.*TCP 机器人：已连接.*UDP 人体：预热中/);
  await expect(pill.locator('i').first()).toHaveClass(/status-running/);
  await expect(pill.locator('i').last()).toHaveClass(/status-connecting/);
  state.components = { vr: 'FAILED', mocap: 'READY' };
  await expect(pill.locator('i').first()).toHaveClass(/status-error/);
  await expect(pill.locator('i').last()).toHaveClass(/status-running/);
  await expect(page.locator('.workspace-deck')).toHaveAttribute('data-mode', 'idle');
  await expect(page.locator('.add-mark')).toBeDisabled();
  await page.locator('[data-tab=recording]').click();
  await pill.click();
  await expect(page.locator('#hud')).toHaveAttribute('data-pinned', '');
  await expect(page.locator('#controls-tab')).toHaveAttribute('aria-selected', 'true');
  const names = ['自由', '机器人', '真人'];
  for (const index of [1, 2, 0]) {
    const proxy = page.locator('.camera-switch').getByRole('button', { name: names[index] });
    await proxy.click();
    await expect(page.locator(['#free-view', '#robot-view', '#smpl-view'][index])).toHaveAttribute('aria-pressed', 'true');
    await expect(proxy).toHaveAttribute('aria-pressed', 'true');
  }
  await page.locator('#robot-view').click();
  await expect(page.locator('.camera-switch [aria-pressed=true]')).toHaveAccessibleName('机器人');
  await page.locator('#robot-view').evaluate(button => { button.disabled = true; });
  await expect(page.locator('.camera-switch [aria-pressed=true]')).toBeDisabled();
  await page.locator('.telemetry-bar #theme-toggle').click();
  await expect(page.locator('html')).toHaveClass('dark');
  await expect(theme).toHaveClass(/dark/);
  await expect(emblem.locator('path').first()).toHaveCSS('stroke', 'rgb(92, 142, 196)');
  await expect(emblem.locator('path').last()).toHaveCSS('stroke', 'rgb(139, 183, 227)');
  await expect(page.locator('.camera-switch [aria-pressed=true]')).toHaveCSS('background-color', 'rgb(78, 128, 184)');
  await page.locator('.monitor-summary').click();
  await expect(page.locator('.monitor-panel')).toHaveClass(/dark/);
  await expect(page.locator('.monitor-panel')).toHaveAttribute('data-panel-overlay', 'true');
  const original = `connect-devices controls-tab device-status error-message error-row free-view hud
    playback-exit playback-load playback-progress playback-rewind playback-status playback-stop playback-time playback-toggle
    recording-delete recording-playback-message recording-select recording-start recording-status recording-stop recording-tab
    recordings-refresh renderer-error robot-view s53-motion-load s53-motion-load-label s53-motion-message s53-motion-progress
    s53-motion-rewind s53-motion-select s53-motion-status s53-motion-stop s53-motion-time s53-motion-toggle scene-message
    scene-select scenes-refresh show-registered-scene show-registered-scene-switch sidebar-toggle smpl-view status stop
    system-status system-status-dot tab-controls tab-recording theme-toggle`.split(/\s+/);
  expect(original).toHaveLength(49);
  const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id));
  expect(ids).toEqual(expect.arrayContaining([...original, 'scene', 'ui-root', 'panel-close', 'view-controls-label']));
  expect(new Set(ids).size).toBe(ids.length);
});

test('scene chip keeps the loaded scene on failure and H hides the pinned drawer, both bars and trigger', async ({ page }) => {
  await mockRuntime(page);
  await page.route('**/api/scenes', route => route.fulfill({ json: { ok: true, filenames: ['room.ply', 'bad.ply'] } }));
  const triangle = 'ply\nformat ascii 1.0\nelement vertex 3\nproperty float x\nproperty float y\nproperty float z\nelement face 1\nproperty list uchar int vertex_indices\nend_header\n0 0 0\n1 0 0\n0 1 0\n3 0 1 2\n';
  await page.route('**/scene_assets/room.ply', route => route.fulfill({ body: triangle }));
  await page.route('**/scene_assets/bad.ply', route => route.fulfill({ status: 404 }));
  await page.goto('/');
  await expect(page.locator('#scene-message')).toHaveText('已加载：room.ply');
  await page.locator('.idle-track').click();
  await page.locator('#scene-select').selectOption('bad.ply');
  await expect(page.locator('#scene-message')).toContainText('仍显示上一个场景');
  await expect(page.locator('.scene-chip')).toHaveText('room.ply');
  await page.locator('#scene-select').focus();
  await page.keyboard.press('h');
  await expect(page.locator('.telemetry-bar')).toBeVisible(); // Select still owns input.
  await page.locator('#scene-select').blur();
  await page.keyboard.press('h');
  for (const selector of ['.telemetry-bar', '.workspace-deck', '.viewer-notice', '#sidebar-toggle']) {
    await expect(page.locator(selector)).toBeHidden();
  }
  await expect(page.locator('#hud')).toHaveAttribute('inert', '');
  await expect(page.locator('.restore')).toBeVisible();
  await page.keyboard.press('h');
  await expect(page.locator('.workspace-deck')).toBeVisible();
  await page.getByRole('button', { name: '纯净视图' }).click();
  await page.locator('.restore').click();
  await expect(page.locator('#sidebar-toggle')).toBeVisible();
});

for (const playback of [false, true]) {
  const mode = playback ? 'playback' : 'motion';
  test(`${mode} transport uses real controls, precise seeks, bounded frame steps and speed cycle`, async ({ page }) => {
    const calls = await loadMotion(page);
    const deck = page.locator('.workspace-deck');
    const progress = page.locator(playback ? '#playback-progress' : '#s53-motion-progress');
    const action = playback ? '/api/playback/' : '/api/robot-motion/';
    const duration = playback ? 12 : 2;
    if (playback) {
      await page.locator('.add-mark').click();
      await page.locator('[data-tab=recording]').click();
      await page.locator('#recording-select').selectOption('sample.json.gz');
      await page.locator('#playback-load').click();
      await expect(deck).toHaveAttribute('data-mode', 'playback');
      await expect(page.locator('.mark-pin')).toHaveCount(0);
      await page.locator('#panel-close').click();
      await expect(page.locator('.workspace')).toHaveCSS('left', '0px');
    }
    const filename = playback ? 'sample.json.gz' : 'motion.json';
    await expect(page.locator('.track-chip')).toHaveText(filename);
    await expect(deck.locator('.active-track')).toContainText(filename);
    await expect(deck.locator('.time-display')).toContainText(playback ? '第 0 / 360 帧' : '第 0 / 61 帧');
    await page.keyboard.press('Space');
    await expect(deck.locator('.transport-play')).toHaveAccessibleName('暂停');
    expect(calls.at(-1).url).toBe(action + 'play');
    await deck.locator('.transport-play').click();
    await expect(deck.locator('.transport-play')).toHaveAccessibleName('播放');
    expect(calls.at(-1).url).toBe(action + 'pause');
    await progress.evaluate(input => {
      window.seekEvents = [];
      for (const name of ['embodiedar:seek-start', 'input', 'change']) {
        input.addEventListener(name, () => window.seekEvents.push(name));
      }
    });
    const seekCalls = () => calls.filter(c => c.url === action + 'seek');
    const step = async (key, seconds) => {
      const count = seekCalls().length;
      if (key.startsWith('Arrow')) await page.keyboard.press(key);
      else await deck.getByRole('button', { name: key, exact: true }).click();
      await expect.poll(() => seekCalls().length).toBe(count + 1);
      expect(seekCalls().at(-1).payload.time).toBeCloseTo(seconds, 10);
      await expect(progress).toBeEnabled();
    };
    await step('ArrowLeft', 0);
    await step('+1 帧', 1 / 30);
    await expect(deck.locator('.time-display')).toContainText('第 1 /');
    await step('ArrowRight', 2 / 30);
    await step('-1 帧', 1 / 30);
    await expect(deck.locator('.time-display')).toContainText('第 1 /');
    expect(await page.evaluate(() => window.seekEvents)).toEqual(Array(4).fill(['embodiedar:seek-start', 'input', 'change']).flat());
    await scrub(page, .5);
    await expect.poll(() => seekCalls().at(-1).payload.time).toBeCloseTo(duration / 2, 1);
    await expect(deck.locator('.time-display')).toContainText(playback ? '0:06.0 / 0:12.0' : '0:01.0 / 0:02.0');
    await deck.locator('.seek-rail').press('End');
    await expect.poll(() => seekCalls().at(-1).payload.time).toBe(duration);
    await expect(progress).toBeEnabled();
    await step('ArrowRight', duration);
    for (const speed of [2, .5, 1]) {
      await deck.locator('.cycle-speed').click();
      await expect(deck.locator('.cycle-speed')).toHaveText(speed + '×');
      expect(calls.at(-1)).toEqual({ url: action + 'speed', payload: { speed } });
    }
    await deck.getByRole('button', { name: '回到开头' }).click();
    await expect.poll(() => seekCalls().at(-1).payload.time).toBe(0);
    await deck.getByRole('button', { name: '停止', exact: true }).click();
    await expect.poll(() => calls.at(-1).url).toBe(action + 'stop');
    if (playback) {
      await page.locator('[data-tab=recording]').click();
      await page.locator('#playback-exit').click();
      await expect(deck).toHaveAttribute('data-mode', 'motion');
      await expect(page.locator('.mark-pin')).toHaveCount(1);
    }
  });
}

test('evaluation pins jump exactly, edit, persist per loaded file, export JSON and delete', async ({ page }) => {
  const calls = await loadMotion(page);
  const pins = page.locator('.mark-pin');
  const list = page.locator('.marks-summary');
  await scrub(page, .25);
  await page.keyboard.press('m');
  await expect(pins).toHaveCount(1);
  const first = calls.at(-1).payload.time;
  await scrub(page, .75);
  await page.locator('.add-mark').click();
  await expect(list).toHaveAccessibleName('标记列表 2');
  await pins.first().click();
  await expect.poll(() => calls.at(-1)).toEqual({ url: '/api/robot-motion/seek', payload: { time: first } });
  await page.locator('[data-tab=controls]').click();
  await page.locator('#s53-motion-select').selectOption('second.json');
  await expect(page.locator('.track-chip')).toHaveText('motion.json');
  await list.click();
  const panel = page.locator('.evaluation');
  await panel.locator('select').first().selectOption('高度偏差');
  await panel.locator('select').last().selectOption('接触异常');
  const note = panel.locator('input').first();
  await note.fill('检查髋部高度');
  const count = calls.length;
  await note.press('End');
  await note.pressSequentially(' mh');
  await note.press('ArrowLeft');
  await note.press('ArrowRight');
  await note.press('Escape');
  await expect(note).toHaveValue('检查髋部高度 mh');
  await expect(panel).toBeVisible();
  expect(calls).toHaveLength(count);
  await expect(pins.first()).toHaveAttribute('title', /高度偏差 · 0:00.5/);
  const download = page.waitForEvent('download');
  await panel.getByRole('button', { name: '导出 JSON' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('motion.json.marks.json');
  const report = JSON.parse(await readFile(await file.path(), 'utf8'));
  expect(report.track).toEqual({ filename: 'motion.json', mode: 'motion', durationSeconds: 2, fps: 30 });
  expect(report.marks).toHaveLength(2);
  expect(report.marks[0]).toEqual({ seconds: first, frame: 15, tag: '高度偏差', note: '检查髋部高度 mh' });
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('symbiosim:marks:motion:motion.json')))).toEqual(report.marks);
  await panel.locator('.jump').last().click();
  await expect.poll(() => calls.at(-1).payload.time).toBe(report.marks[1].seconds);
  await page.keyboard.press('Escape');
  await expect(list).toBeFocused();
  await expect(page.locator('#hud')).toHaveAttribute('data-pinned', '');
  await page.locator('#s53-motion-load').click();
  await expect(page.locator('.track-chip')).toHaveText('second.json');
  await expect(pins).toHaveCount(0);
  await page.locator('#s53-motion-select').selectOption('motion.json');
  await page.locator('#s53-motion-load').click();
  await expect(pins).toHaveCount(2);
  await page.reload();
  await expect(pins).toHaveCount(2);
  await list.click();
  await expect(note).toHaveValue('检查髋部高度 mh');
  await panel.locator('.remove').first().click();
  await expect(pins).toHaveCount(1);
  await page.reload();
  await expect(pins).toHaveCount(1);
  await expect(pins.first()).toHaveAttribute('title', /接触异常/);
});

test('modal focus protects the active track and Escape closes only the modal', async ({ page }) => {
  const calls = await loadMotion(page);
  await page.locator('[data-tab=recording]').click();
  await page.locator('#recording-select').selectOption('sample.json.gz');
  await page.locator('#recording-delete').click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  for (const key of ['h', 'm', 'ArrowRight', 'ArrowLeft']) await page.keyboard.press(key);
  await expect(page.locator('.restore')).toHaveCount(0);
  await expect(page.locator('.mark-pin')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(page.locator('#hud')).toHaveAttribute('data-pinned', '');
  expect(calls.map(call => call.url)).toEqual(['/api/robot-motion/load']);
});

test('bars stay inside the viewport and clear the drawer across desktop and phone sizes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await loadMotion(page);
  await expect(page.locator('.workspace-deck')).toHaveCSS('width', '1160px');
  await expect(page.locator('.telemetry-bar')).toHaveCSS('height', '48px');
  await page.locator('.link-pill').click();
  await expect(page.locator('#hud')).toHaveAttribute('data-pinned', '');
  for (const width of [1440, 1280, 1050, 920, 820, 768, 430, 390, 375, 360, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => page.evaluate(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const hud = rect('#hud');
      const bars = ['.telemetry-bar', '.workspace-deck', '.deck-row'];
      return bars.filter(selector => {
        const bar = rect(selector);
        const element = document.querySelector(selector);
        return bar.x < 0 || bar.right > innerWidth || element.scrollWidth > element.clientWidth + 1 ||
          (bar.left < hud.right && hud.left < bar.right && bar.top < hud.bottom && hud.top < bar.bottom);
      });
    }), { message: 'Overlapping UI at ' + width }).toEqual([]);
  }
});

test('dragging previews motion without sending intermediate seeks and commits once outside the rail', async ({ page }) => {
  const calls = await loadMotion(page);
  const rail = page.locator('.seek-rail');
  const { x, y, width } = await rail.boundingBox();
  await page.mouse.move(x + .15 * width, y + 12);
  await page.mouse.down();
  await page.mouse.move(x + .6 * width, y + 12, { steps: 6 });
  await expect(page.locator('.time-display')).toContainText('0:01.2 / 0:02.0');
  const seeks = () => calls.filter(call => call.url.endsWith('/seek'));
  expect(seeks()).toHaveLength(0);
  await page.mouse.move(x + width + 30, y - 50, { steps: 4 });
  await page.mouse.up();
  await expect(page.locator('#s53-motion-status')).toContainText('第 60 帧');
  expect(seeks()).toEqual([{ url: '/api/robot-motion/seek', payload: { time: 2 } }]);
});

test('when storage is blocked, unsaved marks remain available for JSON export', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage disabled'); } });
  });
  await loadMotion(page);
  await page.keyboard.press('m');
  await page.locator('.marks-summary').click();
  await expect(page.locator('.evaluation footer')).toContainText('本地保存失败');
  await page.locator('.evaluation input').fill('临时标记');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出 JSON' }).click();
  const report = JSON.parse(await readFile(await (await download).path(), 'utf8'));
  expect(report.marks[0].note).toBe('临时标记');
});
