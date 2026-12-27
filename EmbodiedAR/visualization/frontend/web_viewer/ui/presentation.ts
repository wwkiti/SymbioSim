import { useSyncExternalStore } from 'react';

type Log = { id: number; time: string; message: string; level: 'info' | 'error' };
type Presentation = {
  panel?: 'controls' | 'recording';
  camera: string;
  disabledCameras: string[];
  scene: string;
  tcp: string;
  udp: string;
  status: string;
  health: string;
  updated: string;
  history: { time: number; fps: number }[];
  logs: Log[];
  toast: Log | null;
};

let snapshot: Presentation = {
  camera: 'free-view', disabledCameras: ['free-view', 'robot-view', 'smpl-view'],
  scene: '', tcp: '', udp: '', status: '正在初始化', health: 'status-idle', updated: '',
  history: [], logs: [], toast: null,
};
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function usePresentation() {
  return useSyncExternalStore(subscribe, () => snapshot);
}
export function useLastUpdate() {
  return useSyncExternalStore(subscribe, () => snapshot.updated);
}
export function publish(changes: Partial<Presentation>) {
  snapshot = { ...snapshot, ...changes };
  listeners.forEach(listener => listener());
}

let serial = 0;
const clock = new Intl.DateTimeFormat('zh-CN', { timeStyle: 'medium', hour12: false });
function report(message: string, error = false, toast = false) {
  const entry: Log = { id: ++serial, time: clock.format(), message, level: error ? 'error' : 'info' };
  publish({ logs: [entry, ...snapshot.logs].slice(0, 80), ...(toast && { toast: entry }) });
}

// Only watch controller outputs. Keep the mesh out of React and timeline
// updates local to the workbench instead of publishing them to this store.
export function observeViewer() {
  const element = (id: string) => document.getElementById(id)!;
  const system = element('system-status');
  const dot = element('system-status-dot');
  const rendererError = element('renderer-error');
  const devices = element('device-status');
  const sceneSelect = element('scene-select') as HTMLSelectElement;
  const sceneMessage = element('scene-message');
  // An unsuccessful replacement leaves the last successfully loaded scene visible.
  let loadedScene = '';
  const readScene = () => {
    const message = sceneMessage.textContent!;
    if (message.startsWith('已加载：')) loadedScene = message.slice(4);
    const scene = loadedScene || (sceneMessage.classList.contains('is-error') ? '' : sceneSelect.value);
    if (scene !== snapshot.scene) publish({ scene });
  };
  const scenes = new MutationObserver(readScene);
  scenes.observe(sceneSelect, { childList: true, attributeFilter: ['title'] });
  scenes.observe(sceneMessage, { childList: true });
  sceneSelect.addEventListener('change', readScene);
  let lastUpdate = 0;
  const systemObserver = new MutationObserver(() => {
    lastUpdate = Date.now();
    const status = system.textContent!;
    const health = Array.from(dot.classList).find(name => name !== 'status-dot') ?? 'status-idle';
    const lines = devices.textContent!;
    const tcp = lines.match(/^VR：(?!未知)(.+)/m)?.[1] ?? '';
    const udp = lines.match(/^mocap：(?!未知)(.+)/m)?.[1] ?? lines.match(/^设备：(?!未知)(.+)/m)?.[1] ?? '';
    if (tcp !== snapshot.tcp || udp !== snapshot.udp) publish({ tcp, udp });
    if (status === snapshot.status && health === snapshot.health) return;
    publish({ status, health, updated: clock.format(lastUpdate) });
    report('设备 · ' + status, health === 'status-error');
  });
  systemObserver.observe(system, { childList: true });
  systemObserver.observe(dot, { attributeFilter: ['class'] });
  systemObserver.observe(devices, { childList: true });

  new MutationObserver(() => {
    if (rendererError.hidden) return;
    publish({ status: '三维视图不可用', health: 'status-error' });
    report(rendererError.textContent!, true, true);
  }).observe(rendererError, { attributeFilter: ['hidden'] });

  for (const id of ['scene-message', 's53-motion-message', 'recording-playback-message', 'status']) {
    const node = element(id);
    let previous = '';
    new MutationObserver(() => {
      const message = node.textContent!.trim();
      const offline = id === 'status' && message.startsWith('状态获取失败');
      // Poll failures can repeat at 60 Hz. Notify once until recovery.
      if (message === previous && (!offline || snapshot.status === '状态获取失败')) return;
      previous = message;
      if (!message) return;
      if (offline) publish({ status: '状态获取失败', health: 'status-error', tcp: '', udp: '' });
      report(message, offline || node.classList.contains('is-error') || /^(操作失败|当前无法)/.test(message), true);
    }).observe(node, { childList: true });
  }

  // The first line describes a phase. Ignore frame counts on later lines.
  for (const [id, label] of Object.entries({
    's53-motion-status': 'S53', 'playback-status': '回放', 'recording-status': '录制', 'error-message': '设备',
  })) {
    const node = element(id);
    let previous = node.textContent!;
    new MutationObserver(() => {
      const phase = node.textContent!.split('\n', 1)[0];
      if (phase === previous) return;
      previous = phase;
      if (!phase || phase === '-') return;
      const error = id === 'error-message' || phase.startsWith('录制错误');
      report(label + ' · ' + phase, error, error);
    }).observe(node, { childList: true });
  }

  const cameras = document.querySelector('.camera-controls')!;
  new MutationObserver(() => {
    const active = cameras.querySelector('[aria-pressed=true]');
    const disabledCameras = Array.from(cameras.querySelectorAll('button:disabled'), button => button.id);
    if (disabledCameras.join() !== snapshot.disabledCameras.join()) publish({ disabledCameras });
    if (active && active.id !== snapshot.camera) {
      publish({ camera: active.id });
      report(active.textContent + '视角');
    }
  }).observe(cameras, { subtree: true, attributeFilter: ['aria-pressed', 'disabled'] });

  let start = performance.now();
  let frames = 0;
  function tick(now: number) {
    frames++;
    if (now - start >= 1000) {
      const time = now / 1000;
      const history = snapshot.history.filter(point => point.time > time - 60);
      history.push({ time, fps: frames * 1000 / (now - start) });
      publish({ history, updated: lastUpdate ? clock.format(lastUpdate) : '' });
      start = now;
      frames = 0;
    }
    requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => {
    start = performance.now();
    frames = 0;
  });
  requestAnimationFrame(tick);
}

export function blocksShortcut(event: KeyboardEvent) {
  return event.defaultPrevented || event.isComposing || event.ctrlKey || event.altKey || event.metaKey ||
    !!document.activeElement?.closest('input, textarea, select, [contenteditable]') ||
    !!document.querySelector('[role="dialog"]:not(.deck-panel), [role="alertdialog"], [aria-modal="true"], dialog[open]');
}
