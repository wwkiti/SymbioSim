import React, { useCallback, useEffect, useRef, useState } from 'react';
import { animate, MotionConfig, useReducedMotion } from 'motion/react';
import { Activity, ArrowLeftToLine, Bot, Camera, ChevronRight, Circle, CircleStop, FileVideo, FolderOpen, Layers3, LogOut, Moon, Pause, Play, Radio, RefreshCw, Settings2, SkipBack, Sun, Trash2, UserRound, Video, X } from 'lucide-react';
import { ViewerOverlay } from '@/components/viewer-overlay';
import { useLastUpdate } from '@/presentation';
import { OpeningExperience } from '@/components/opening-experience';
import { AlertDialog, Badge, Box, Button, Card, Flex, Heading, IconButton, Kbd, Slider, Switch, Tabs, Text, Theme } from '@radix-ui/themes';

// main.js toggles the native disabled property after mount. Omit the static
// Radix styling flag on those buttons so :disabled follows the controller.
const disabledUntilReady = { disabled: true, 'data-disabled': undefined };

function ThemeToggle({ dark, setDark }: { dark: boolean; setDark: (value: boolean) => void }) {
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    try { localStorage.setItem('embodiedar-theme', next ? 'dark' : 'light'); } catch { /* Private browser modes may disable persistence. */ }
    setDark(next);
    window.dispatchEvent(new CustomEvent('embodiedar:theme', { detail: next ? 'dark' : 'light' }));
  };
  return <IconButton id="theme-toggle" variant="ghost" color="gray" size="1" onClick={toggle} aria-label={dark ? '切换浅色主题' : '切换深色主题'} title={dark ? '切换浅色主题' : '切换深色主题'}>
    {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
  </IconButton>;
}

function LastUpdate() {
  const time = useLastUpdate();
  return <span className="last-update">{time ? `最近更新 ${time}` : '等待状态更新'}</span>;
}

function Section({ icon: Icon, title, action, children }: { icon: React.ElementType; title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return <Card className="control-card" size="1">
    <Flex align="center" justify="between" mb="2">
      <Heading as="h2" size="2"><Icon aria-hidden="true" />{title}</Heading>
      {action}
    </Flex>
    <Box>{children}</Box>
  </Card>;
}

// These small adapters preserve the existing renderer/controller's input
// contracts. Only this component owns the visible Radix switch or slider.
function DisplaySwitch({ id, children }: { id: string; children: React.ReactNode }) {
  const [checked, setChecked] = useState(true);
  const input = useRef<HTMLInputElement>(null);
  return <div className="switch-row">
    <Text as="label" size="1" htmlFor={`${id}-switch`}>{children}</Text>
    <input ref={input} id={id} type="checkbox" defaultChecked hidden />
    <Switch size="1" id={`${id}-switch`} checked={checked} onCheckedChange={value => {
      setChecked(value);
      if (input.current) { input.current.checked = value; input.current.dispatchEvent(new Event('change', { bubbles: true })); }
    }} />
  </div>;
}

function PlaybackSlider({ id = "playback-progress", label = "回放位置" }: { id?: string; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  // Themes forwards aria-label to the root, but the thumb owns role="slider".
  const labelThumb = useCallback((root: HTMLSpanElement | null) => {
    root?.querySelector('[role="slider"]')?.setAttribute('aria-label', label);
  }, [label]);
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
    {/* The controller needs unrounded 1/30 s positions. The drawer still steps by 0.01 s. */}
    <input id={id} ref={input} type="range" min="0" max="0" step="any" defaultValue="0" disabled hidden />
    <Slider ref={labelThumb} size="1" value={[Math.min(state.value, state.max)]} min={0} max={state.max || 1} step={0.01}
      disabled={state.disabled || !state.max} onPointerDownCapture={() => {
        if (!state.disabled) input.current?.dispatchEvent(new Event('embodiedar:seek-start'));
      }} onValueChange={values => write(values, false)} onValueCommit={values => write(values, true)} />
  </>;
}

type InferenceState = {
  actions: string[]; action: string; status: string; mode: string;
  enabled: boolean; available: boolean; vr_enabled: boolean; predictions: number;
  latency_ms?: number; fps: number; missing?: string[]; error?: string;
  pending: boolean; playback: boolean; fileLoaded: boolean;
};

const phases: Record<string, string> = {
  disabled: '未启动', unavailable: '不可用', loading: '正在加载', warming_up: '模型预热中',
  ready: '已就绪，等待人体数据', running: '推理中', completed: '本轮已完成', error: '启动失败',
};

function InferenceSection() {
  const [info, setInfo] = useState<InferenceState>();
  const [selected, setSelected] = useState('');
  useEffect(() => {
    const receive = (event: Event) => setInfo((event as CustomEvent<InferenceState>).detail);
    window.addEventListener('embodiedar:inference', receive);
    return () => window.removeEventListener('embodiedar:inference', receive);
  }, []);
  const send = (operation: string, payload = {}) => {
    window.dispatchEvent(new CustomEvent('embodiedar:infer', { detail: { operation, payload } }));
  };
  const action = selected || info?.action || info?.actions[0] || '';
  const locked = !info?.available || info.pending || info.playback;
  const operation = !info?.enabled || info.fileLoaded ? 'start' : action === info.action ? 'reset' : 'switch';
  const label = { start: '开始推理', reset: '新一轮', switch: '切换动作' }[operation];
  const latency = info?.latency_ms == null ? '—' : Math.round(info.latency_ms) + ' ms';
  const mode = info?.mode === 'fixed' ? '固定轨迹' : info?.mode === 'model_fallback' ? '模型回退' : '模型';
  const phase = info?.enabled && (info.playback || info.fileLoaded) ? '已暂停' : phases[info?.status || 'unavailable'];
  const missing = info?.missing || [];
  const hint = info?.error || (!info?.available
    ? '缺少推理资源或依赖' + (missing.length ? ' · ' + missing.slice(0, 2).join('、') : '')
      + (missing.length > 2 ? ` 等 ${missing.length} 项` : '')
    : info.playback ? '请先退出录制回放' : info.fileLoaded ? '开始推理将自动卸载 S53 动作' : '');
  return <Section icon={Activity} title="实时交互推理" action={
    <div className="switch-row">
      <Text as="label" htmlFor="inference-vr" size="1">发送至 VR</Text>
      <Switch id="inference-vr" size="1" disabled={locked} checked={!!info?.vr_enabled}
        onCheckedChange={vr_enabled => send('vr', { vr_enabled })} />
    </div>}>
    <select id="inference-action" aria-label="选择交互动作" value={action} disabled={locked}
      onChange={event => setSelected(event.target.value)}>
      {info?.actions.length ? info.actions.map(name => <option key={name}>{name}</option>) : <option value="">暂无可用动作</option>}
    </select>
    <div className="button-grid">
      <Button id="inference-start" disabled={locked || !action} onClick={() => send(operation, { action })}>
        {operation === 'start' ? <Play /> : <RefreshCw />}{label}
      </Button>
      <Button id="inference-stop" variant="surface" color="red" disabled={!info?.enabled || info.pending}
        onClick={() => send('stop')}><CircleStop />停止推理</Button>
    </div>
    <pre id="inference-status" className="compact-status">{phase}{info?.available && ` · ${info.action} · ${mode}\n预测 ${info.predictions} 帧 · ${info.fps ?? 0} FPS · 延迟 ${latency}`}</pre>
    <div id="inference-message" title={missing.join('、')} className={`control-message${info?.error ? ' is-error' : ''}`} role="status">{hint}</div>
  </Section>;
}

function Controls() {
  return <>
    <Section icon={Radio} title="设备连接">
      <div className="button-grid">
        <Button id="connect-devices" {...disabledUntilReady}><Radio />连接设备</Button>
        <Button id="stop" variant="surface" color="red" {...disabledUntilReady}><CircleStop />停止</Button>
      </div>
      <details className="device-details"><summary><Activity aria-hidden="true" />设备运行详情<ChevronRight aria-hidden="true" /></summary><pre id="device-status" className="compact-status">等待设备连接</pre></details>
    </Section>
    <Section icon={Bot} title="机器人动作" action={
      <Button id="s53-motion-unload" size="1" variant="ghost" {...disabledUntilReady}><LogOut />卸载</Button>}>
      <div className="motion-file-row">
        <select id="s53-motion-select" aria-label="选择 S53 JSON 动作文件" disabled><option value="">正在读取动作列表…</option></select>
        <Button id="s53-motion-load" variant="soft" {...disabledUntilReady}><FolderOpen /><span id="s53-motion-load-label">加载</span></Button>
      </div>
      <div className="playback-buttons motion-buttons">
        <IconButton id="s53-motion-rewind" variant="surface" className="motion-side-control" aria-label="回到动作开头" title="回到动作开头" {...disabledUntilReady}><SkipBack aria-hidden="true" /></IconButton>
        <IconButton id="s53-motion-toggle" className="motion-toggle" aria-label="播放动作" title="播放动作" {...disabledUntilReady}>
          <span data-motion-icon="play"><Play aria-hidden="true" /></span>
          <span data-motion-icon="pause" hidden><Pause aria-hidden="true" /></span>
        </IconButton>
        <IconButton id="s53-motion-stop" variant="surface" className="motion-side-control" aria-label="停止动作" title="停止动作" {...disabledUntilReady}><CircleStop aria-hidden="true" /></IconButton>
      </div>
      <div className="playback-timeline"><PlaybackSlider id="s53-motion-progress" label="动作位置" /><div id="s53-motion-time" className="playback-time">0:00.0 / 0:00.0</div></div>
      <div className="speed-controls motion-speed-controls"><span>动作速度</span><div className="speed-options" role="group" aria-label="动作倍速">{[0.5, 1, 2].map(speed => <Button key={speed} data-motion-speed={speed} variant="surface" size="1" {...disabledUntilReady}>{speed}×</Button>)}</div></div>
      <pre id="s53-motion-status" className="compact-status">尚未加载机器人动作</pre>
      <div id="s53-motion-message" className="control-message" role="status" aria-live="polite" />
    </Section>
    <InferenceSection />
    <Section icon={Layers3} title="场景与显示" action={<DisplaySwitch id="show-registered-scene">显示三维场景</DisplaySwitch>}>
      <div className="recording-file-row"><select id="scene-select" aria-label="选择场景文件" disabled><option value="">正在读取场景列表…</option></select><IconButton id="scenes-refresh" variant="surface" aria-label="刷新场景列表" title="刷新场景列表"><RefreshCw /></IconButton></div>
      <div id="scene-message" className="control-message" role="status" aria-live="polite" />
    </Section>
  </>;
}

function Recording() {
  return <>
    <Section icon={Video} title="动作录制">
      <div className="button-grid">
        <Button id="recording-start" {...disabledUntilReady}><Circle />开始录制</Button>
        <Button id="recording-stop" variant="surface" {...disabledUntilReady}><CircleStop />结束录制</Button>
      </div>
      <pre id="recording-status" className="compact-status" role="status">正在检查录制状态…</pre>
    </Section>
    <Section icon={FileVideo} title="录制文件">
      <div className="recording-file-row">
        <select id="recording-select" aria-label="录制文件" disabled><option value="">正在读取文件…</option></select>
        <IconButton id="recordings-refresh" variant="surface" aria-label="刷新录制列表" title="刷新录制列表" {...disabledUntilReady}><RefreshCw /></IconButton>
      </div>
      <div className="button-grid">
        <Button id="playback-load" variant="soft" {...disabledUntilReady}><FolderOpen />打开回放</Button>
        <Button id="recording-delete" variant="surface" color="red" {...disabledUntilReady}><Trash2 />删除记录</Button>
      </div>
    </Section>
    <Section icon={Play} title="回放控制">
      <div className="playback-buttons motion-buttons">
        <IconButton id="playback-rewind" variant="surface" className="motion-side-control" aria-label="回到回放开头" title="回到回放开头" {...disabledUntilReady}><SkipBack aria-hidden="true" /></IconButton>
        <IconButton id="playback-toggle" className="motion-toggle" aria-label="播放回放" title="播放回放" {...disabledUntilReady}>
          <span data-playback-icon="play"><Play aria-hidden="true" /></span>
          <span data-playback-icon="pause" hidden><Pause aria-hidden="true" /></span>
        </IconButton>
        <IconButton id="playback-stop" variant="surface" className="motion-side-control" aria-label="停止回放" title="停止回放" {...disabledUntilReady}><CircleStop aria-hidden="true" /></IconButton>
      </div>
      <div className="playback-timeline"><PlaybackSlider /><div id="playback-time" className="playback-time">0:00.0 / 0:00.0</div></div>
      <div className="speed-controls"><span>播放速度</span><div className="speed-options">{[0.5, 1, 2].map(speed => <Button key={speed} data-playback-speed={speed} variant="surface" size="1" {...disabledUntilReady}>{speed}×</Button>)}</div></div>
      <pre id="playback-status" className="compact-status">正在检查回放状态…</pre>
      <Button id="playback-exit" variant="surface" {...disabledUntilReady}><LogOut />退出回放</Button>
    </Section>
    <div id="recording-playback-message" className="control-message" role="status" />
  </>;
}

function WorkspaceTabs() {
  const reduced = useReducedMotion();
  return <Tabs.Root defaultValue="controls" className="workspace-tabs" onValueChange={value => {
    const content = document.querySelector('.tab-content');
    if (content) content.scrollTop = 0;
    const section = document.getElementById(`tab-${value}`);
    if (section && !reduced) animate(section, { opacity: [0.6, 1], y: [4, 0] }, { duration: 0.16 });
  }}>
    <Tabs.List className="workspace-tab-list" aria-label="控制面板页签">
      <Tabs.Trigger id="controls-tab" aria-controls="tab-controls" value="controls"><Settings2 />控制</Tabs.Trigger>
      <Tabs.Trigger id="recording-tab" aria-controls="tab-recording" value="recording"><Video />录制与回放</Tabs.Trigger>
    </Tabs.List>
    <div className="tab-content">
      <Tabs.Content id="tab-controls" aria-labelledby="controls-tab" value="controls" forceMount><Controls /></Tabs.Content>
      <Tabs.Content id="tab-recording" aria-labelledby="recording-tab" value="recording" forceMount><Recording /></Tabs.Content>
    </div>
  </Tabs.Root>;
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
  return <AlertDialog.Root open={filename !== null} onOpenChange={open => { if (!open) finish(false); }}>
    <AlertDialog.Content data-panel-overlay maxWidth="420px">
      <AlertDialog.Title>删除这条录制？</AlertDialog.Title>
      <AlertDialog.Description size="2" color="gray">{filename} 将被永久删除，此操作无法撤销。</AlertDialog.Description>
      <Flex justify="end" gap="2" mt="4">
        <AlertDialog.Cancel><Button color="gray" variant="soft">取消</Button></AlertDialog.Cancel>
        <AlertDialog.Action><Button color="red" onClick={() => finish(true)}><Trash2 size={15} />确认删除</Button></AlertDialog.Action>
      </Flex>
    </AlertDialog.Content>
  </AlertDialog.Root>;
}

export function App() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  return <Theme appearance={dark ? 'dark' : 'light'} grayColor="slate" radius="medium" scaling="95%" hasBackground={false}>
    <MotionConfig reducedMotion="user" transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}>
      <div id="camera-previews" />
      <OpeningExperience />
      <DeleteConfirmation />
      <IconButton id="sidebar-toggle" variant="ghost" color="gray" className="sidebar-toggle is-collapsed" aria-label="展开 SymbioSim 控制面板" aria-controls="hud" aria-expanded="false" title="移至左侧边缘展开控制面板"><ChevronRight aria-hidden="true" /></IconButton>
      <aside id="hud" className="sidebar is-collapsed" aria-label="SymbioSim 控制面板" aria-hidden="true" inert>
        <header className="sidebar-header">
          <div className="system-summary">
            <Badge variant="soft" className="system-badge"><span id="system-status-dot" className="status-dot status-idle" /><span id="system-status">等待连接设备</span></Badge>
            <div id="status" className="last-update" role="status" />
            <LastUpdate />
            <IconButton id="panel-close" size="1" variant="surface" aria-label="关闭控制面板" title="关闭控制面板"><X /></IconButton>
          </div>
          <div id="error-row" className="error-row" hidden><span className="error-label">运行提示</span><span id="error-message">-</span></div>
          <div id="renderer-error" className="error-row" role="alert" hidden>三维组件加载失败。请检查网络后刷新；仍可切换面板和主题。</div>
        </header>
        <section className="view-controls" aria-labelledby="view-controls-label"><div id="view-controls-label" className="section-label">观察视角</div><nav className="camera-controls" aria-label="相机视角">
          <Button id="free-view" variant="surface" aria-pressed="true" {...disabledUntilReady}><Camera />自由</Button>
          <Button id="robot-view" variant="surface" aria-pressed="false" {...disabledUntilReady}><Bot />机器人</Button>
          <Button id="smpl-view" variant="surface" aria-pressed="false" {...disabledUntilReady}><UserRound />真人</Button>
        </nav></section>
        <WorkspaceTabs />
        <footer className="panel-footer"><span><ArrowLeftToLine aria-hidden="true" />点击画面或按键收起</span><Kbd size="1">Esc</Kbd></footer>
      </aside>
      <ViewerOverlay theme={<ThemeToggle dark={dark} setDark={setDark} />} />
    </MotionConfig>
  </Theme>;
}
