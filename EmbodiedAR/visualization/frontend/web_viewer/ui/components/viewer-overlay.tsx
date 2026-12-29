import { memo, useEffect, useEffectEvent, useId, useRef, useState, type ReactNode } from 'react';
import { Badge, Button, IconButton, Kbd, Popover, Separator } from '@radix-ui/themes';
import {
  Activity, AlertCircle, ArrowLeftRight, BookmarkPlus, Bot, Box, Camera, ChevronDown,
  Route, Info, LayoutPanelLeft, ListVideo, ListChecks, Maximize, Minimize, Settings2, UserRound, Video, X,
} from 'lucide-react';
import { SymbioSimMark } from './symbiosim-mark';
import { Evaluation, useMarks } from './evaluation';
import { Scrubber, Transport } from './timeline';
import { step, useTrack } from '../track';
import { blocksShortcut, publish, usePresentation } from '../presentation';
import './viewer-overlay.css';
import '../../multi-view.css';

type View = ReturnType<typeof usePresentation>;

function Trend({ history }: Pick<View, 'history'>) {
  const id = useId();
  const latest = history.at(-1);
  const high = Math.max(1, ...history.map(p => p.fps));
  const segments: string[][] = [];
  history.forEach((point, i) => {
    if (!i || point.time - history[i - 1].time > 1.5) segments.push([]);
    const x = 278 - (latest!.time - point.time) * 276 / 60;
    segments.at(-1)!.push(`${x.toFixed(1)},${(35 - 30 * point.fps / high).toFixed(1)}`);
  });
  return <div className="trend">
    <div className="metric"><span>页面帧率</span><strong>{latest?.fps.toFixed(0) ?? '--'} <small>FPS</small></strong></div>
    <div className="trend-chart">
      <svg width="100%" height="40" viewBox="0 0 280 40" preserveAspectRatio="none" aria-hidden>
        <defs><linearGradient id={id} x2="0" y2="1"><stop stopColor="currentColor" stopOpacity=".22"/><stop offset="1" stopColor="currentColor" stopOpacity=".01"/></linearGradient></defs>
        <path d="M0 5H280M0 20H280M0 35H280" stroke="currentColor" opacity=".16" strokeDasharray="2 3" />
        {segments.map(points => <g key={points[0]}>
          <polygon points={`${points[0].split(',')[0]},40 ${points.join(' ')} ${points.at(-1)!.split(',')[0]},40`} fill={`url(#${id})`} />
          <polyline points={points.join(' ')} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" fill="none"/>
          <circle cx={points.at(-1)!.split(',')[0]} cy={points.at(-1)!.split(',')[1]} r="2" fill="currentColor" />
        </g>)}
      </svg>
      {!latest && <span>等待采样</span>}
    </div>
  </div>;
}

const Monitor = memo(function Monitor({ view }: { view: View }) {
  const elapsed = Math.floor(performance.now() / 1000);
  const uptime = [Math.floor(elapsed / 3600), Math.floor(elapsed / 60) % 60, elapsed % 60]
    .map(num => String(num).padStart(2, '0')).join(':');
  return <>
    <header><h2>系统性能</h2><span>{view.status} · 最近 60 秒</span></header>
    <Trend history={view.history} />
    <div className="metric-list">
      <div className="metric"><span>页面运行时长</span><strong>{uptime}</strong></div>
    </div>
    <details className="viewer-logs">
      <summary>运行日志 <span>{view.logs.length}</span><ChevronDown /></summary>
      <div className="logs-list">
        {view.logs.map(log => <div key={log.id}><time>{log.time}</time><b className={log.level}>{log.level.toUpperCase()}</b><span>{log.message}</span></div>)}
        {!view.logs.length && <p>暂无运行记录</p>}
      </div>
      <Button variant="soft" size="1" disabled={!view.logs.length} onClick={() => publish({ logs: [] })}>清空日志</Button>
    </details>
  </>;
});

const cameras = [
  ['free-view', '自由', Camera], ['robot-view', '机器人', Bot], ['smpl-view', '真人', UserRound],
] as const;

function linkState(label: string, fallback: string) {
  if (!label) return fallback;
  if (/失败|错误/.test(label)) return 'status-error';
  if (/已连接|就绪|运行中|已完成/.test(label)) return 'status-running';
  if (/启动中|监听|预热|等待/.test(label)) return 'status-connecting';
  return 'status-idle';
}

type HeaderProps = { view: View; filename?: string; theme: ReactNode; hide: () => void };
function Telemetry({ view, filename, theme, hide }: HeaderProps) {
  const { scene, tcp, udp, health, status } = view;
  const links = `${status} · TCP 机器人：${tcp || status} · UDP 人体：${udp || status}`;
  return <header className="glass telemetry-bar">
    <div className="wordmark"><SymbioSimMark /><h1>SymbioSim</h1></div>
    <div className="contexts">
      <Badge className="scene-chip" title={scene || '未加载场景'}><Box /><span>{scene || '未加载场景'}</span></Badge>
      <Badge className="track-chip" title={filename || '未加载轨道'}><Route /><span>{filename || '未加载轨道'}</span></Badge>
    </div>
    <Button variant="surface" className="link-pill" aria-controls="hud" data-open-controls title={links} aria-label={`PC Web ⇄ PICO · ${links}，打开设备连接`}>
      <strong>PC Web</strong><ArrowLeftRight /><strong>PICO</strong>
      <span className="link-state" title={`TCP 机器人 · ${tcp || status}`}><i className={`status-dot ${linkState(tcp, health)}`} />TCP</span>
      <span className="link-state" title={`UDP 人体 · ${udp || status}`}><i className={`status-dot ${linkState(udp, health)}`} />UDP</span>
    </Button>
    <nav className="camera-switch" aria-label="工作台视角">
      {cameras.map(([id, label, Icon]) => <Button variant="ghost" key={id} aria-label={label} title={label + '视角'}
        aria-pressed={view.camera === id} disabled={view.disabledCameras.includes(id)}
        onClick={() => document.getElementById(id)?.click()}><Icon /><span>{label}</span></Button>)}
      <Button id="multi-view-toggle" variant="ghost" aria-label="三屏" title="三屏同显"
        disabled data-disabled={undefined} aria-pressed="false" aria-controls="camera-previews">
        <LayoutPanelLeft /><span>三屏</span>
      </Button>
    </nav>
    <Separator orientation="vertical" />
    <IconButton variant="ghost" className="tool" title="纯净视图 (H)" aria-label="纯净视图" onClick={hide}><Maximize /></IconButton>
    {theme}
  </header>;
}

type Panel = 'marks' | 'monitor' | null;
export function ViewerOverlay({ theme }: { theme: ReactNode }) {
  const view = usePresentation();
  const { toast } = view;
  const track = useTrack();
  const { marks, add, save, unsaved } = useMarks(track);
  const [pure, setPure] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const deck = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => publish({ toast: null }), toast.level === 'info' ? 2600 : 5500);
    return () => clearTimeout(timer);
  }, [toast]);

  function togglePure() {
    if (!pure) document.getElementById('panel-close')?.click();
    setPanel(null);
    setPure(!pure);
  }
  const shortcut = useEffectEvent((event: KeyboardEvent) => {
    if (blocksShortcut(event)) return;
    // The drawer's Radix sliders and tab list already implement arrow navigation.
    if (event.key.startsWith('Arrow') && document.activeElement?.closest('#hud [role=slider], #hud [role=tab]')) return;
    const key = event.key.toLowerCase();
    if (key === 'h' && !event.repeat) {
      togglePure();
    } else if (track) {
      if (key === ' ') {
        event.preventDefault();
        if (!event.repeat) track.source.toggle.click();
      } else if (key === 'arrowleft' || key === 'arrowright') {
        event.preventDefault();
        step(track, key === 'arrowleft' ? -1 : 1);
      } else if (key === 'm' && !event.repeat) add();
    }
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => shortcut(event);
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, []);
  useEffect(() => {
    if (!track && panel === 'marks') setPanel(null);
  }, [!!track, panel]);

  // Keep the workbench shortcuts available in non-modal popovers. Native
  // editing controls own Escape as well as text and arrow keys.
  const popoverProps = {
    side: 'top', align: 'end', sideOffset: 12, collisionPadding: 12,
    onEscapeKeyDown: (event: KeyboardEvent) => { if (blocksShortcut(event)) event.preventDefault(); },
  } as const;

  return <main className="workspace" data-pure={pure}>
    <Telemetry view={view} filename={track?.filename || (view.status.startsWith('实时推理 · ') ? view.status : undefined)} theme={theme} hide={togglePure} />
    {pure && <Button variant="surface" className="glass restore" title="恢复工作台 (H)" aria-label="恢复工作台" onClick={togglePure}>
      <Minimize /><Kbd size="1">H</Kbd>
    </Button>}
    <footer ref={deck} className="workspace-deck glass" data-mode={track?.mode ?? 'idle'}>
      <div className="deck-row">
        <nav className="mode-nav" aria-label="工作模式">
          <Button variant="surface" aria-controls="hud" data-tab="controls" aria-pressed={view.panel === 'controls'}><Settings2 />控制</Button>
          <Button variant="surface" aria-controls="hud" data-tab="recording" aria-pressed={view.panel === 'recording'}><Video />录制与回放</Button>
        </nav>
        {track ? <>
          <div className="active-track" title={track.filename}>
            <ListVideo /><b>{track.mode === 'motion' ? 'S53' : '回放'}</b> · <span>{track.filename}</span>
          </div>
          <Transport track={track} />
        </> : <Button variant="ghost" className="idle-track" data-open-controls><Route />加载机器人动作或打开录制回放</Button>}
        <div className="evaluation-tools">
          <Button variant="ghost" className="tool add-mark" disabled={!track?.canSeek || !track.filename} onClick={add} title="标记当前时刻 (M)" aria-label="标记">
            <BookmarkPlus /><span>标记</span>
          </Button>
          <Popover.Root open={panel === 'marks'} onOpenChange={open => setPanel(open ? 'marks' : null)}>
            <Popover.Anchor virtualRef={deck} />
            <Popover.Trigger>
              <Button variant="ghost" className="tool marks-summary" disabled={!track} title="评测标记" aria-label={`标记列表 ${marks.length}`}>
                <ListChecks /><span>标记列表</span><b>{marks.length}</b>
              </Button>
            </Popover.Trigger>
            {track && <Popover.Content {...popoverProps} data-panel-overlay className="glass deck-panel evaluation" aria-label="评测标记">
              <Evaluation track={track} scene={view.scene} marks={marks} save={save} unsaved={unsaved} />
            </Popover.Content>}
          </Popover.Root>
          <Popover.Root open={panel === 'monitor'} onOpenChange={open => setPanel(open ? 'monitor' : null)}>
            <Popover.Anchor virtualRef={deck} />
            <Popover.Trigger>
              <Button variant="ghost" className="tool monitor-summary" aria-label="系统性能与运行日志" title={`${view.status} · 系统性能与运行日志`}>
                <Activity /><span>{view.history.at(-1)?.fps.toFixed(0) ?? '--'} FPS</span>
              </Button>
            </Popover.Trigger>
            <Popover.Content {...popoverProps} data-panel-overlay className="glass deck-panel monitor-panel" aria-label="系统性能">
              <Monitor view={view} />
            </Popover.Content>
          </Popover.Root>
        </div>
      </div>
      {track && <Scrubber key={track.mode + track.filename} track={track} marks={marks} />}
    </footer>
    {toast && !pure && <div className="glass viewer-notice" role="status">
      {toast.level === 'error' ? <AlertCircle className="warn" /> : <Info className="info" />}
      <span>{toast.message}</span>
      <IconButton variant="ghost" color="gray" aria-label="关闭通知" onClick={() => publish({ toast: null })}><X /></IconButton>
    </div>}
  </main>;
}
