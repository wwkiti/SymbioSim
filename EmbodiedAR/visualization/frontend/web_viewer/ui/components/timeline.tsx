import { Button, IconButton } from '@radix-ui/themes';
import { useRef, useState, type PointerEvent } from 'react';
import { Pause, Play, SkipBack, Square, StepBack, StepForward } from 'lucide-react';
import { FPS, seek, step, timecode, type Track } from '../track';
import type { Mark } from './evaluation';

export function Transport({ track }: { track: Track }) {
  const { source, canSeek, playing } = track;
  const label = playing ? '暂停' : '播放';
  return <div className="transport" role="group" aria-label="时间轴控制">
    <IconButton variant="ghost" className="tool" aria-label="回到开头" title="回到开头" disabled={!track.canRewind}
      onClick={() => source.rewind.click()}><SkipBack /></IconButton>
    <IconButton variant="ghost" className="tool" aria-label="-1 帧" title="后退 1 帧 (←)" disabled={!canSeek}
      onClick={() => step(track, -1)}><StepBack /></IconButton>
    <IconButton radius="full" className="transport-play" aria-label={label} title={`${label} (Space)`}
      disabled={!track.canToggle} onClick={() => source.toggle.click()}>{playing ? <Pause /> : <Play />}</IconButton>
    <IconButton variant="ghost" className="tool" aria-label="+1 帧" title="前进 1 帧 (→)" disabled={!canSeek}
      onClick={() => step(track, 1)}><StepForward /></IconButton>
    <IconButton variant="ghost" className="tool" aria-label="停止" title="停止" disabled={!track.canStop}
      onClick={() => source.stop.click()}><Square /></IconButton>
    <Button variant="soft" className="cycle-speed" title="切换倍速" aria-label="切换倍速" disabled={!track.canSpeed}
      onClick={() => track.nextSpeed.click()}>{track.speed}</Button>
    <div className="time-display">
      <strong>{track.time}</strong>
      <span>第 {track.frame} / {track.total} 帧</span>
    </div>
  </div>;
}

function ticks(duration: number) {
  const unit = 10 ** Math.floor(Math.log10(duration / 6));
  const interval = [1, 2, 5, 10].map(n => n * unit).find(n => duration / n <= 8)!;
  const labels = [];
  for (let i = 0; i * interval < duration - interval * .65; i++) labels.push(i * interval);
  return [...labels, duration];
}

export function Scrubber({ track, marks }: { track: Track; marks: Mark[] }) {
  const { canSeek, duration, source } = track;
  const dragging = useRef<number | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const position = preview ?? track.position;
  const percentage = (s: number) => `${100 * Math.min(s / (duration || 1), 1)}%`;
  function move(event: PointerEvent<HTMLDivElement>) {
    if (dragging.current !== event.pointerId) return;
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const value = duration * Math.max(0, Math.min(1, (event.clientX - left) / width));
    source.progress.value = String(value);
    source.progress.dispatchEvent(new Event('input', { bubbles: true }));
    setPreview(value);
  }
  function start(event: PointerEvent<HTMLDivElement>) {
    if (!canSeek || source.progress.disabled || event.button !== 0 || !event.isPrimary) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragging.current = event.pointerId;
    source.progress.dispatchEvent(new Event('embodiedar:seek-start'));
    move(event);
  }
  function finish(event: PointerEvent<HTMLDivElement>) {
    if (dragging.current !== event.pointerId) return;
    dragging.current = null;
    setPreview(null);
    // Commit before the controller's window-level pointerup fallback runs.
    source.progress.dispatchEvent(new Event('change', { bubbles: true }));
  }
  return <div className="scrubber">
    <div className="ruler" aria-hidden="true">
      {duration > 0 && ticks(duration).map(t => <span key={t} style={{ left: percentage(t) }}>{timecode(t)}</span>)}
    </div>
    <div className="seek-rail" role="slider" aria-label="时间轴位置" aria-valuenow={position}
      aria-valuetext={timecode(position)} aria-valuemin={0} aria-valuemax={duration} aria-disabled={!canSeek}
      tabIndex={canSeek ? 0 : -1} onPointerDown={start} onPointerMove={move}
      onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}
      onKeyDown={event => {
        if (!canSeek) return;
        const values: Record<string, number> = { Home: 0, End: duration, ArrowUp: position + 1 / FPS, ArrowDown: position - 1 / FPS };
        if (event.key in values) {
          event.preventDefault();
          seek(track, values[event.key]);
        }
      }}>
      <div className="rail-fill" style={{ width: percentage(position) }}><i /></div>
    </div>
    {marks.map(mark => {
      const label = `${mark.tag} · ${timecode(mark.seconds)}`;
      return <IconButton variant="ghost" className="mark-pin" key={mark.seconds} style={{ left: percentage(mark.seconds) }}
        aria-label={`跳转到标记 ${label}`} title={label} disabled={!canSeek}
        onClick={() => seek(track, mark.seconds)} />;
    })}
  </div>;
}
