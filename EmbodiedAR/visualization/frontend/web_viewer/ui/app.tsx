import React, { useEffect, useRef, useState } from 'react';
import { animate, MotionConfig, motion, useReducedMotion } from 'motion/react';
import { Activity, Bot, Camera, ChevronRight, Circle, CircleStop, FileVideo, FolderOpen, Layers3, LogOut, Moon, Pause, Play, Radio, RefreshCw, Settings2, SkipBack, Sun, Trash2, UserRound, Video } from 'lucide-react';
import { OpeningExperience } from '@/components/opening-experience';
import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const MotionButton = motion.create(Button);
function Action({ children, ...props }: React.ComponentProps<typeof MotionButton>) {
  const reduced = useReducedMotion();
  return <MotionButton type="button" whileTap={reduced ? undefined : { scale: 0.98 }} transition={{ duration: 0.12 }} {...props}>{children}</MotionButton>;
}

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    try { localStorage.setItem('embodiedar-theme', next ? 'dark' : 'light'); } catch { /* Private browser modes may disable persistence. */ }
    setDark(next);
    window.dispatchEvent(new CustomEvent('embodiedar:theme', { detail: next ? 'dark' : 'light' }));
  };
  return <Action id="theme-toggle" variant="ghost" size="icon-sm" onClick={toggle} aria-label={dark ? '切换浅色主题' : '切换深色主题'} title={dark ? '切换浅色主题' : '切换深色主题'}>
    {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
  </Action>;
}

function Section({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return <Card className="control-card"><CardHeader><CardTitle><Icon aria-hidden="true" />{title}</CardTitle></CardHeader><CardContent>{children}</CardContent></Card>;
}

// These small adapters preserve the existing renderer/controller's input
// contracts. Only this component owns the visible Radix switch or slider.
function DisplaySwitch({ id, children }: { id: string; children: React.ReactNode }) {
  const [checked, setChecked] = useState(true);
  const input = useRef<HTMLInputElement>(null);
  return <div className="switch-row">
    <Label htmlFor={`${id}-switch`}>{children}</Label>
    <input ref={input} id={id} type="checkbox" defaultChecked hidden />
    <Switch id={`${id}-switch`} checked={checked} onCheckedChange={value => {
      setChecked(value);
      if (input.current) { input.current.checked = value; input.current.dispatchEvent(new Event('change', { bubbles: true })); }
    }} />
  </div>;
}

function PlaybackSlider({ id = "playback-progress", label = "回放位置" }: { id?: string; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const lastCommittedValue = useRef<number | null>(null);
  const [state, setState] = useState({ value: 0, max: 0, disabled: true });
  useEffect(() => {
    const read = () => {
      const el = input.current!;
      const next = { value: Number(el.value), max: Number(el.max), disabled: el.disabled };
      setState(prev => prev.value === next.value && prev.max === next.max && prev.disabled === next.disabled ? prev : next);
    };
    window.addEventListener('embodiedar:controls', read);
    read();
    return () => window.removeEventListener('embodiedar:controls', read);
  }, []);
  const write = (values: number[], commit: boolean) => {
    if (!input.current) return;
    input.current.value = String(values[0]);
    setState(prev => ({ ...prev, value: values[0] }));
    // Radix commits keyboard changes before its value-change callback. Send
    // an input first so the existing motion controller recognizes the seek.
    if (commit) {
      lastCommittedValue.current = values[0];
      input.current.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (lastCommittedValue.current === values[0]) {
      lastCommittedValue.current = null;
      return;
    } else {
      lastCommittedValue.current = null;
    }
    input.current.dispatchEvent(new Event(commit ? 'change' : 'input', { bubbles: true }));
  };
  return <>
    <input id={id} ref={input} type="range" min="0" max="0" step="0.01" defaultValue="0" disabled hidden />
    <Slider aria-label={label} value={[Math.min(state.value, state.max)]} min={0} max={state.max || 1} step={0.01}
      disabled={state.disabled || !state.max} onPointerDownCapture={() => {
        if (!state.disabled) input.current?.dispatchEvent(new Event('embodiedar:seek-start'));
      }} onValueChange={values => write(values, false)} onValueCommit={values => write(values, true)} />
  </>;
}

function Controls() {
  return <>
    <Section icon={Radio} title="设备连接">
      <div className="button-grid">
        <Action id="connect-devices" disabled><Radio />连接设备</Action>
        <Action id="stop" variant="outline" className="text-destructive" disabled><CircleStop />停止</Action>
      </div>
      <details className="device-details"><summary><Activity aria-hidden="true" />设备运行详情<ChevronRight aria-hidden="true" /></summary><pre id="device-status" className="compact-status">等待设备连接</pre></details>
    </Section>
    <Section icon={Bot} title="机器人动作">
      <NativeSelect id="s53-motion-select" aria-label="选择 S53 JSON 动作文件" disabled><NativeSelectOption value="">正在读取动作列表…</NativeSelectOption></NativeSelect>
      <Action id="s53-motion-load" variant="secondary" className="w-full motion-load" disabled><FolderOpen /><span id="s53-motion-load-label">加载</span></Action>
      <div className="playback-buttons motion-buttons">
        <Action id="s53-motion-rewind" variant="ghost" size="icon" className="motion-side-control" aria-label="回到动作开头" title="回到动作开头" disabled><SkipBack aria-hidden="true" /></Action>
        <Action id="s53-motion-toggle" size="icon" className="motion-toggle" aria-label="播放动作" title="播放动作" disabled>
          <span data-motion-icon="play"><Play aria-hidden="true" /></span>
          <span data-motion-icon="pause" hidden><Pause aria-hidden="true" /></span>
        </Action>
        <Action id="s53-motion-stop" variant="ghost" size="icon" className="motion-side-control" aria-label="停止动作" title="停止动作" disabled><CircleStop aria-hidden="true" /></Action>
      </div>
      <div className="playback-timeline"><PlaybackSlider id="s53-motion-progress" label="动作位置" /><div id="s53-motion-time" className="playback-time">0:00.0 / 0:00.0</div></div>
      <div className="speed-controls motion-speed-controls"><div className="speed-options" role="group" aria-label="动作倍速">{[0.5, 1, 2].map(speed => <Action key={speed} data-motion-speed={speed} variant="ghost" size="sm" disabled>{speed}×</Action>)}</div></div>
      <pre id="s53-motion-status" className="compact-status">尚未加载机器人动作</pre>
      <div id="s53-motion-message" className="control-message" role="status" aria-live="polite" />
    </Section>
    <Section icon={Layers3} title="场景与显示">
      <div className="recording-file-row"><NativeSelect id="scene-select" aria-label="选择场景文件" disabled><NativeSelectOption value="">正在读取场景列表…</NativeSelectOption></NativeSelect><Action id="scenes-refresh" variant="outline" size="icon" aria-label="刷新场景列表" title="刷新场景列表"><RefreshCw /></Action></div>
      <div id="scene-message" className="control-message" role="status" aria-live="polite" />
      <Separator className="my-3" />
      <DisplaySwitch id="show-registered-scene">显示三维场景</DisplaySwitch>
    </Section>
  </>;
}

function Recording() {
  return <>
    <Section icon={Video} title="动作录制">
      <div className="button-grid">
        <Action id="recording-start" disabled><Circle />开始录制</Action>
        <Action id="recording-stop" variant="outline" disabled><CircleStop />结束录制</Action>
      </div>
      <pre id="recording-status" className="compact-status" role="status">正在检查录制状态…</pre>
    </Section>
    <Section icon={FileVideo} title="录制文件">
      <div className="recording-file-row">
        <NativeSelect id="recording-select" aria-label="录制文件" disabled><NativeSelectOption value="">正在读取文件…</NativeSelectOption></NativeSelect>
        <Action id="recordings-refresh" variant="outline" size="icon" aria-label="刷新录制列表" title="刷新录制列表" disabled><RefreshCw /></Action>
      </div>
      <div className="button-grid">
        <Action id="playback-load" variant="secondary" disabled><FolderOpen />打开回放</Action>
        <Action id="recording-delete" variant="ghost" className="text-destructive" disabled><Trash2 />删除记录</Action>
      </div>
    </Section>
    <Section icon={Play} title="回放控制">
      <div className="playback-buttons motion-buttons">
        <Action id="playback-rewind" variant="ghost" size="icon" className="motion-side-control" aria-label="回到回放开头" title="回到回放开头" disabled><SkipBack aria-hidden="true" /></Action>
        <Action id="playback-toggle" size="icon" className="motion-toggle" aria-label="播放回放" title="播放回放" disabled>
          <span data-playback-icon="play"><Play aria-hidden="true" /></span>
          <span data-playback-icon="pause" hidden><Pause aria-hidden="true" /></span>
        </Action>
        <Action id="playback-stop" variant="ghost" size="icon" className="motion-side-control" aria-label="停止回放" title="停止回放" disabled><CircleStop aria-hidden="true" /></Action>
      </div>
      <div className="playback-timeline"><PlaybackSlider /><div id="playback-time" className="playback-time">0:00.0 / 0:00.0</div></div>
      <div className="speed-controls"><span>播放速度</span><div className="speed-options">{[0.5, 1, 2].map(speed => <Action key={speed} data-playback-speed={speed} variant="ghost" size="sm" disabled>{speed}×</Action>)}</div></div>
      <pre id="playback-status" className="compact-status">正在检查回放状态…</pre>
      <Action id="playback-exit" variant="outline" className="w-full" disabled><LogOut />退出回放</Action>
    </Section>
    <div id="recording-playback-message" className="control-message" role="status" />
  </>;
}

function WorkspaceTabs() {
  const reduced = useReducedMotion();
  return <Tabs defaultValue="controls" className="workspace-tabs" onValueChange={value => {
    const content = document.querySelector('.tab-content');
    if (content) content.scrollTop = 0;
    const section = document.getElementById(`tab-${value}`);
    if (section && !reduced) animate(section, { opacity: [0.6, 1], y: [4, 0] }, { duration: 0.16 });
  }}>
    <TabsList className="workspace-tab-list" aria-label="控制面板页签">
      <TabsTrigger id="controls-tab" aria-controls="tab-controls" value="controls"><Settings2 />控制</TabsTrigger>
      <TabsTrigger id="recording-tab" aria-controls="tab-recording" value="recording"><Video />录制与回放</TabsTrigger>
    </TabsList>
    <div className="tab-content">
      <TabsContent id="tab-controls" aria-labelledby="controls-tab" value="controls" forceMount><Controls /></TabsContent>
      <TabsContent id="tab-recording" aria-labelledby="recording-tab" value="recording" forceMount><Recording /></TabsContent>
    </div>
  </Tabs>;
}

function DeleteConfirmation() {
  const [filename, setFilename] = useState<string | null>(null);
  const resolve = useRef<((confirmed: boolean) => void) | null>(null);
  const finish = (confirmed: boolean) => {
    resolve.current?.(confirmed);
    resolve.current = null;
    setFilename(null);
    requestAnimationFrame(() => window.dispatchEvent(new Event('embodiedar:dialog-close')));
  };
  useEffect(() => {
    const request = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      resolve.current?.(false);
      resolve.current = detail.resolve;
      setFilename(detail.filename);
    };
    window.addEventListener('embodiedar:confirm-delete', request);
    return () => { window.removeEventListener('embodiedar:confirm-delete', request); resolve.current?.(false); };
  }, []);
  return <AlertDialog open={filename !== null} onOpenChange={open => { if (!open) finish(false); }}>
    <AlertDialogContent>
      <AlertDialogTitle className="text-base font-semibold">删除这条录制？</AlertDialogTitle>
      <AlertDialogDescription className="text-sm leading-relaxed text-muted-foreground break-all">{filename} 将被永久删除，此操作无法撤销。</AlertDialogDescription>
      <div className="flex justify-end gap-2"><AlertDialogCancel onClick={() => finish(false)}>取消</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={() => finish(true)}><Trash2 />确认删除</AlertDialogAction></div>
    </AlertDialogContent>
  </AlertDialog>;
}

export function App() {
  return <MotionConfig reducedMotion="user" transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}>
    <OpeningExperience />
    <DeleteConfirmation />
    <Button id="sidebar-toggle" variant="ghost" className="sidebar-toggle is-collapsed" aria-label="展开EmbodiedAR控制面板" aria-controls="hud" aria-expanded="false" title="移至左侧边缘展开控制面板"><ChevronRight aria-hidden="true" /></Button>
    <aside id="hud" className="sidebar is-collapsed" aria-label="EmbodiedAR控制面板" aria-hidden="true" inert>
      <header className="sidebar-header">
        <div className="brand-row"><div className="brand"><div><h1>EmbodiedAR</h1><p>人机交互可视化系统</p></div></div><ThemeToggle /></div>
        <div className="system-summary"><Badge variant="secondary" className="system-badge"><span id="system-status-dot" className="status-dot status-idle" /><span id="system-status">等待连接设备</span></Badge><div id="status" className="last-update" role="status" /></div>
        <div id="error-row" className="error-row" hidden><span className="error-label">运行提示</span><span id="error-message">-</span></div>
        <div id="renderer-error" className="error-row" role="alert" hidden>三维组件加载失败。请检查网络后刷新；仍可切换面板和主题。</div>
      </header>
      <section className="view-controls"><nav className="camera-controls" aria-label="相机视角">
        <Action id="free-view" variant="outline" aria-pressed="true" disabled><Camera />自由</Action>
        <Action id="robot-view" variant="outline" aria-pressed="false" disabled><Bot />机器人</Action>
        <Action id="smpl-view" variant="outline" aria-pressed="false" disabled><UserRound />真人</Action>
      </nav></section>
      <WorkspaceTabs />
    </aside>
  </MotionConfig>;
}
