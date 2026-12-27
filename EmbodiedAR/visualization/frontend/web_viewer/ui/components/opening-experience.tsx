import { useCallback, useEffect, useState } from 'react';
import { Button, Dialog, VisuallyHidden } from '@radix-ui/themes';
import { SymbioSimMark } from './symbiosim-mark';
import './opening.css';

const SESSION_KEY = 'embodiedar-opening-seen';
const REDUCE_MOTION = '(prefers-reduced-motion: reduce)';

function rememberOpening() {
  try { sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* Private browsing. */ }
}

export function OpeningExperience() {
  const [open, setOpen] = useState(() => {
    if (window.matchMedia(REDUCE_MOTION).matches) {
      rememberOpening();
      return false;
    }
    try { return sessionStorage.getItem(SESSION_KEY) !== '1'; } catch { return true; }
  });
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const finish = useCallback(() => { rememberOpening(); setOpen(false); }, []);

  useEffect(() => {
    if (!canvas || !open) return;
    const controller = new AbortController();
    const { signal } = controller;
    const reduced = window.matchMedia(REDUCE_MOTION);
    reduced.addEventListener('change', finish, { signal });
    let frame: number;
    const timeout = window.setTimeout(finish, 6000);
    async function start(target: HTMLCanvasElement) {
      const { createOpeningCloud } = await import('./opening-cloud');
      if (signal.aborted) return;
      const draw = await createOpeningCloud(target, signal);
      if (signal.aborted) return;
      const startTime = performance.now();
      document.documentElement.dataset.opening = '';
      function tick(now: number) {
        const time = Math.max(0, (now - startTime) / 1000);
        if (time >= 4) return finish();
        if (time <= 3.12) draw(time);
        frame = requestAnimationFrame(tick);
      }
      tick(startTime);
    }
    start(canvas).catch(error => {
      if (signal.aborted) return;
      console.warn('[SymbioSim] 无法加载开场，直接进入工作区', error);
      finish();
    });
    return () => {
      controller.abort();
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      delete document.documentElement.dataset.opening;
    };
  }, [canvas, open, finish]);

  if (!open) return null;
  return <Dialog.Root open onOpenChange={value => { if (!value) finish(); }}>
    <Dialog.Content className="opening-experience" data-panel-overlay maxWidth="none"
      onPointerDownOutside={event => event.preventDefault()} onCloseAutoFocus={event => event.preventDefault()}>
      <Dialog.Title className="opening-brand"><SymbioSimMark />SymbioSim</Dialog.Title>
      <VisuallyHidden>
        <Dialog.Description>镜头从侧面拉远，左侧的真人与右侧的机器人握手。开场结束后自动进入三维工作区。按 Esc 可跳过。</Dialog.Description>
      </VisuallyHidden>
      <canvas ref={setCanvas} aria-hidden="true" />
      <Button type="button" variant="surface" className="opening-skip" onClick={finish} autoFocus>跳过</Button>
    </Dialog.Content>
  </Dialog.Root>;
}
