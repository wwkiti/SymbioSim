import { useEffect, useState } from 'react';

export const FPS = 30;
export type Mode = 'motion' | 'playback';

function controls(mode: Mode) {
  const prefix = mode === 'motion' ? 's53-motion' : 'playback';
  const get = (suffix: string) => document.getElementById(`${prefix}-${suffix}`)!;
  const speeds = Array.from(document.querySelectorAll<HTMLButtonElement>(`[data-${mode}-speed]`));
  return {
    mode, speeds,
    progress: get('progress') as HTMLInputElement,
    time: get('time'), status: get('status'),
    select: document.getElementById(mode === 'motion' ? 's53-motion-select' : 'recording-select') as HTMLSelectElement,
    rewind: get('rewind') as HTMLButtonElement,
    toggle: get('toggle') as HTMLButtonElement,
    stop: get('stop') as HTMLButtonElement,
  };
}

type Controls = ReturnType<typeof controls>;
function readTrack(source: Controls) {
  const { progress, status, time, select, speeds, toggle, rewind, stop, mode } = source;
  const position = Number(progress.value);
  const duration = Number(progress.max);
  const lines = status.textContent!.split('\n');
  // The file picker may already point at the next file while this one still plays.
  const filename = (mode === 'playback' ? lines[1] : lines[0].match(/ · (.+)$/)?.[1]) || select.value;
  const frames = lines[1]?.match(/第 (\d+) 帧 \/ 共 (\d+) 帧/);
  const activeSpeed = speeds.findIndex(button => button.classList.contains('is-active'));
  const nextSpeed = speeds[(activeSpeed + 1) % speeds.length];
  return {
    source, mode, filename, position, duration, time: time.textContent!,
    frame: frames ? Number(frames[1]) : Math.round(position * FPS),
    total: frames ? Number(frames[2]) : Math.round(duration * FPS),
    playing: toggle.getAttribute('aria-label')?.startsWith('暂停') ?? false,
    speed: speeds[activeSpeed]?.textContent ?? '1×', nextSpeed,
    canSeek: !progress.disabled && duration > 0, canToggle: !toggle.disabled,
    canRewind: !rewind.disabled, canStop: !stop.disabled, canSpeed: !nextSpeed.disabled,
  };
}
export type Track = ReturnType<typeof readTrack>;

export function useTrack() {
  const [track, setTrack] = useState<Track | null>(null);
  useEffect(() => {
    const motion = controls('motion');
    const playback = controls('playback');
    const exit = document.getElementById('playback-exit') as HTMLButtonElement;
    let previous: Track | null = null;
    let frame = 0;
    const sync = () => {
      frame = 0;
      let active = !exit.disabled || !playback.progress.disabled ? playback
        : !motion.progress.disabled ? motion : null;
      // An outstanding controller command temporarily locks the entire track.
      // Retain its identity (and any open notes) but respect every disabled state.
      if (!active && previous) {
        const status = previous.source.status.textContent!;
        if (previous.mode === 'playback' ? /^(正在播放|已暂停)\n/.test(status) : status.includes(' · ')) {
          active = previous.source;
        }
      }
      const next = active && readTrack(active);
      if (next && previous && (Object.keys(next) as (keyof Track)[]).every(key => next[key] === previous![key])) return;
      if (!next && !previous) return;
      previous = next;
      setTrack(next);
    };
    // main.js emits several controls events per update. Sample only the final
    // state and ignore repeated DOM writes while the track is paused.
    const schedule = () => { if (!frame) frame = requestAnimationFrame(sync); };
    const observer = new MutationObserver(schedule);
    for (const source of [motion, playback]) {
      const { progress, select, status, time, toggle, rewind, stop, speeds } = source;
      for (const node of [progress, select, status, time, toggle, rewind, stop, ...speeds]) {
        observer.observe(node, { childList: true, attributeFilter: ['disabled', 'aria-label', 'class', 'max', 'title'] });
      }
      select.addEventListener('change', schedule);
      progress.addEventListener('input', schedule);
    }
    observer.observe(exit, { attributeFilter: ['disabled'] });
    window.addEventListener('embodiedar:controls', schedule);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('embodiedar:controls', schedule);
      for (const { select, progress } of [motion, playback]) {
        select.removeEventListener('change', schedule);
        progress.removeEventListener('input', schedule);
      }
    };
  }, []);
  return track;
}

export function seek(track: Track, seconds: number) {
  const { progress } = track.source;
  if (progress.disabled || !Number.isFinite(seconds)) return;
  progress.dispatchEvent(new Event('embodiedar:seek-start'));
  const target = Math.max(0, Math.min(seconds, Number(progress.max)));
  progress.value = String(target);
  // Chrome serializes ranges with ~15 significant digits, so 1/30 can land
  // just before frame 1. The backend chooses the last frame at or before t.
  if (Number(progress.value) < target) progress.value = String(target * (1 + 1e-14));
  progress.dispatchEvent(new Event('input', { bubbles: true }));
  progress.dispatchEvent(new Event('change', { bubbles: true }));
}

export function step(track: Track, direction: -1 | 1) {
  const frame = Number(track.source.progress.value) * FPS;
  // Eliminate floating point drift across successive steps at exact boundaries.
  const current = Math.abs(frame - Math.round(frame)) < 1e-9 ? Math.round(frame) : frame;
  seek(track, (current + direction) / FPS);
}

export function timecode(seconds: number) {
  const tenths = Math.round(seconds * 10);
  return `${Math.floor(tenths / 600)}:${((tenths % 600) / 10).toFixed(1).padStart(4, '0')}`;
}
