'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let en = false;
const local = (zh, english) => en ? english : zh;

const clips = [
  { id: '15', duration: '0:13', label: ['双手搬取纸箱', 'Lifting a box'] },
  { id: '14', duration: '0:16', label: ['走近并打开冰箱', 'Opening a refrigerator'] },
  { id: '17', duration: '0:14', label: ['握手时的伸手配合', 'Reaching for a handshake'] },
  { id: '16', duration: '0:12', label: ['握手动作的三维回放', '3D handshake replay'] }
];
const clipFor = video => clips.find(clip => clip.id === video.dataset.clip);
const reel = $('#reel'), viewer = $('#viewer'), notice = $('#notice');

function mark(group, selected) {
  all('button', group).forEach(button => button.setAttribute('aria-pressed', button === selected));
}

// Underlines follow the actual link widths, including after a language change.
function underline(group) {
  const active = $('[aria-current], [aria-selected="true"]', group);
  group.style.setProperty('--x', (active?.offsetLeft || 0) + 'px');
  group.style.setProperty('--length', active?.offsetWidth || 0);
}

const header = $('header'), nav = $('#nav'), menu = $('.menu');
const sections = all('a', nav).map(link => ({ link, section: $(link.hash) }));
const progress = $('#progress');
let activeLink, scrolling = false;

function updateScroll() {
  scrolling = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  const y = Math.max(0, scrollY);
  const cutoff = header.offsetHeight + Math.min(100, innerHeight * 0.15);
  let next = null;
  for (const { section, link } of sections) {
    if (section.getBoundingClientRect().top <= cutoff) next = link;
  }
  if (max > 0 && y >= max - 2) next = sections.at(-1).link;
  progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
  header.classList.toggle('raised', y > 12);
  if (next !== activeLink) {
    activeLink?.removeAttribute('aria-current');
    activeLink = next;
    activeLink?.setAttribute('aria-current', 'location');
    underline(nav);
  }
}

function queueScroll() {
  if (!scrolling) requestAnimationFrame(updateScroll);
  scrolling = true;
}
window.addEventListener('scroll', queueScroll, { passive: true });

function toggleNav(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => toggleNav(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleNav(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleNav(false);
    menu.focus();
  }
});
matchMedia('(max-width: 1060px)').addEventListener('change', () => toggleNav(false));

// Base styles stay visible even when observation or animation is unavailable.
if ('IntersectionObserver' in window && Element.prototype.animate) {
  const entrance = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entrance.unobserve(entry.target);
      if (motion.matches || entry.boundingClientRect.top < 0) continue;
      entry.target.animate([
        { opacity: 0, transform: 'translateY(16px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 550, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
  });
  all('.overview > *, .title, .note, #featureGrid article, #ac-panel, .study, .pub, .institutions')
    .forEach(el => entrance.observe(el));
}

// An explicit pause survives viewport changes, tab switches and dialogs.
const inline = all('main video');
const visible = new Set();
const preference = new Map();
const heroPlay = $('#heroPlay');
const covers = all('#heroStage video');
const activeCover = () => $('#heroStage .selected');

function paintPlay(video) {
  const hero = video.classList.contains('cover');
  if (hero && video !== activeCover()) return;
  const button = hero ? heroPlay : $('.playToggle', video.parentElement);
  const label = video.paused ? local('播放', 'Play') : local('暂停', 'Pause');
  button.title = label;
  button.setAttribute('aria-label', label);
  $('use', button).setAttribute('href', video.paused ? '#play' : '#pause');
  if (!hero) video.parentElement.classList.toggle('paused', video.paused);
}

function shouldPlay(video) {
  return visible.has(video) && !document.hidden && !video.closest('[inert]')
    && !document.querySelector('dialog[open]') && (preference.get(video) ?? !motion.matches);
}

function syncVideo(video) {
  if (!shouldPlay(video)) {
    video.pause();
  } else if (video.paused) {
    video.play().catch(() => paintPlay(video));
  }
}

function syncInline() {
  inline.forEach(syncVideo);
}

function togglePlay(video) {
  const play = video.paused;
  if (video === activeCover()) covers.forEach(cover => preference.set(cover, play));
  else preference.set(video, play);
  syncVideo(video);
}

function clock(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

function setupPlayer(player) {
  const video = $('video', player);
  player.append($('#playerControls').content.cloneNode(true));
  video.controls = false;
  const range = $('input', player), time = $('.time', player);
  const speed = $('.speed', player);
  video.onclick = $('.playToggle', player).onclick = () => togglePlay(video);
  $('.cinema', player).onclick = () => openReel(clipFor(video));
  speed.onclick = () => {
    video.playbackRate = video.playbackRate === 1.5 ? 0.5 : video.playbackRate + 0.5;
    speed.textContent = video.playbackRate + '×';
  };
  function updateTime() {
    if (!Number.isFinite(video.duration) || !video.duration) return;
    range.max = video.duration;
    range.value = video.currentTime;
    range.style.setProperty('--played', (video.currentTime / video.duration * 100) + '%');
    time.textContent = clock(video.currentTime) + ' / ' + clock(video.duration);
    range.setAttribute('aria-valuetext', time.textContent);
  }
  range.oninput = () => {
    video.currentTime = Number(range.value);
    updateTime();
  };
  video.ontimeupdate = video.onloadedmetadata = updateTime;
  updateTime();
  let timer;
  player.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse') return;
    player.classList.add('touch');
    clearTimeout(timer);
    timer = setTimeout(() => player.classList.remove('touch'), 3000);
  });
}

all('.player').forEach(setupPlayer);
for (const video of inline) {
  video.muted = true;
  video.onplay = () => {
    if (!shouldPlay(video)) video.pause();
    paintPlay(video);
  };
  video.onpause = () => paintPlay(video);
  syncVideo(video);
}
function updateVisibility(video, inView) {
  if (inView) visible.add(video);
  else visible.delete(video);
  syncVideo(video);
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) updateVisibility(entry.target, entry.isIntersecting && entry.intersectionRatio > 0);
  }, { threshold: [0, 0.001] });
  inline.forEach(video => observer.observe(video));
} else {
  const check = () => inline.forEach(video => {
    const rect = video.getBoundingClientRect();
    updateVisibility(video, rect.bottom > 0 && rect.top < innerHeight);
  });
  window.addEventListener('scroll', check, { passive: true });
  window.addEventListener('resize', check);
  check();
}
document.addEventListener('visibilitychange', syncInline);
motion.addEventListener('change', syncInline);
heroPlay.onclick = () => togglePlay(activeCover());
const heroPills = $('.heroBar .pills');
for (const button of all('button', heroPills)) {
  button.onclick = () => {
    mark(heroPills, button);
    for (const video of covers) {
      video.inert = video.dataset.clip !== button.dataset.clip;
      video.classList.toggle('selected', !video.inert);
      syncVideo(video);
    }
    paintPlay(activeCover());
  };
}

const interaction = $('#interactionMedia'), interactionTabs = $('#interactionTabs');
all('button', interactionTabs).forEach((button, index) => {
  button.onclick = () => {
    mark(interactionTabs, button);
    [...interaction.children].forEach((el, i) => { el.inert = i !== index; });
    syncVideo($('video', interaction));
  };
});

// Keep the native dialog focus trap, Escape handling and focus restoration.
function openDialog(dialog) {
  dialog.showModal();
  syncInline();
}
for (const dialog of all('dialog')) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.close();
    }
  });
  dialog.addEventListener('close', syncInline);
}
$('#exitReel').onclick = () => reel.close();
$('#exitViewer').onclick = () => viewer.close();
$('#close').onclick = () => notice.close();

// Each cinema clip keeps its own frame while the next one fades in.
const playlist = $('#playlist'), reelStage = $('#screen');
let current = clips[0], demo = $('#demo');
for (const clip of clips) {
  const item = document.createElement('button');
  const thumb = document.createElement('span');
  const img = new Image();
  clip.source = inline.find(video => video.dataset.clip === clip.id);
  img.src = clip.source.poster;
  img.alt = '';
  const duration = document.createElement('small');
  duration.textContent = clip.duration;
  thumb.className = 'thumbnail';
  thumb.append(img, duration);
  clip.title = document.createElement('span');
  item.append(thumb, clip.title);
  item.onclick = () => selectClip(clip);
  playlist.append(item);
}
function selectClip(clip) {
  if (current !== clip) {
    const hadFocus = document.activeElement === demo;
    demo.pause();
    demo.removeAttribute('id');
    demo.inert = true;
    current = clip;
    demo = $('[data-clip="' + clip.id + '"]', reelStage);
    if (!demo) {
      demo = document.createElement('video');
      demo.dataset.clip = clip.id;
      demo.controls = demo.playsInline = demo.muted = true;
      demo.poster = clip.source.poster;
      demo.src = clip.source.src;
      reelStage.append(demo);
    }
    demo.inert = false;
    demo.id = 'demo';
    demo.currentTime = 0;
    if (hadFocus) demo.focus({ preventScroll: true });
  }
  mark(playlist, clip.title.parentElement);
  demo.setAttribute('aria-label', local(...clip.label));
  demo.play().catch(() => { /* Native controls remain available if playback is blocked. */ });
}
function openReel(clip = current) {
  openDialog(reel);
  selectClip(clip);
}
$('#watch').onclick = () => openReel();
all('.openReel').forEach(button => { button.onclick = () => openReel(); });
reel.addEventListener('close', () => demo.pause());
reelStage.addEventListener('ended', event => {
  const next = clips[clips.indexOf(current) + 1];
  if (event.target === demo && reel.open && next) selectClip(next);
}, true);
reel.addEventListener('keydown', event => {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (step) {
    event.preventDefault();
    selectClip(clips[(clips.indexOf(current) + step + clips.length) % clips.length]);
  } else if (event.key === ' ') {
    event.preventDefault();
    if (demo.paused) selectClip(current);
    else demo.pause();
  }
});

// Keep one interactive SVG and one selection as the diagram moves into the viewer.
function setupArchitecture() {
  const section = $('#architecture');
  const root = $('.ac', section);
  const one = selector => $(selector, root);
  const dialog = $('.ac-dialog');
  const diagram = one('.ac-map');
  const tablist = one('.ac-tabs');
  const tabs = all('[role="tab"]', tablist);
  const nodes = new Map(all('[data-node]', diagram).map(node => [node.dataset.node, node]));
  const inspector = one('#ac-inspector');
  const summary = one('.ac-summary');
  const touch = matchMedia('(pointer: coarse)');
  const captions = [
    ['SymbioSim 将真人动作同步到仿真环境，再通过 AR 将机器人的响应呈现给参与者。',
      'SymbioSim maps human motion into simulation and shows the robot’s response in AR.'],
    ['在同一轮实验中，策略根据真人动作控制机器人，参与者看到 AR 画面后作出新的响应。',
      'The policy reacts to human motion. The participant sees the result in AR and responds.'],
    ['研究人员结合交互记录和参与者反馈改进策略，再用下一轮实验验证效果。',
      'Researchers use trial logs and participant feedback to refine the policy and test it in the next trial.']
  ];
  const bands = {
    A: ['A · 一次场景构建', 'A · Scene setup'],
    B: ['B · 实时交互', 'B · Real-time loop'],
    C: ['C · 跨轮次优化', 'C · Policy learning']
  };
  // Each entry contains the input, output and engineering description in both languages.
  const modules = {
    capture: [
      ['真实场景', '图像与深度', 'RGB-D 相机采集同一视角下的彩色图像和深度图，供三维重建使用。'],
      ['Room', 'RGB-D frames', 'An RGB-D camera captures paired color and depth frames for 3D reconstruction.']
    ],
    align: [
      ['图像与深度', 'USD 场景与变换', '通过 3DGS 重建房间并对齐虚实坐标系，让虚拟机器人与真实物体共享空间参照。'],
      ['RGB-D frames', 'USD + transform', 'The 3DGS reconstruction aligns the simulated room with the physical coordinate frame.']
    ],
    robot: [
      ['场景与模型', '任务配置', '在重建场景中加载机器人模型，指定物体初始状态与任务目标。'],
      ['Scene + model', 'Task setup', 'The simulator loads the robot and sets initial object poses and task goals.']
    ],
    track: [
      ['真人动作', '人体运动序列', '追踪参与者的位置和姿态变化，为每帧动作添加时间戳。'],
      ['Movement', 'Body pose', 'Motion tracking timestamps each change in the participant’s position and pose.']
    ],
    sync: [
      ['位姿与坐标变换', '实时人体状态', '将人体位姿映射到仿真坐标系，并按时间戳与仿真状态对齐。'],
      ['Pose + transform', 'Live state', 'The core maps body poses into simulation coordinates and aligns their timestamps.']
    ],
    policy: [
      ['人体与仿真状态', '控制指令', '研究人员可一键接入自定义算法，或用内置策略将人体动作和仿真观测转换为控制指令。'],
      ['Pose + sim state', 'Actions', 'A built-in or custom policy converts the task, human pose and observations into actions.']
    ],
    physics: [
      ['控制指令', '仿真状态', 'Isaac Sim 计算动力学、碰撞和接触，更新机器人与物体的状态。'],
      ['Actions', 'Sim state', 'Isaac Sim computes dynamics, collisions and contacts to update robot and object states.']
    ],
    render: [
      ['同步位姿与状态', 'AR 画面与日志', '按照头显视角渲染虚拟机器人，同步记录人机动作和任务事件。'],
      ['Pose + sim state', 'AR view + logs', 'The core renders the headset view and logs human motion, robot actions and task events.']
    ],
    ar: [
      ['AR 画面', '动作与评价', '参与者通过头显观察机器人并作出响应，实验结束后提交评分与偏好。'],
      ['AR view', 'Motion + ratings', 'Participants react to the robot in AR and report their preferences after the trial.']
    ],
    evaluate: [
      ['日志与评价', '评测数据与反馈', '研究人员在网页端同步回放三维场景，对比多种策略的任务指标与用户评分并导出数据。'],
      ['Logs + ratings', 'Evaluation data', 'The web interface aligns 3D replays, compares metrics across policies and exports results.']
    ],
    optimize: [
      ['评测数据与反馈', '更新后的策略', '研究人员利用真实交互数据和参与者偏好改进策略，再将新策略接入下一轮实验。'],
      ['Trial feedback', 'Updated policy', 'Researchers use interaction data and participant preferences to refine the policy for the next trial.']
    ]
  };

  let mode = 0;
  let pinned = null;
  let preview = null;
  let compact;
  const edges = all('[data-link]', diagram).map(group => {
    const loop = Number(group.dataset.loop || 0);
    if (loop === 1) {
      // Keep the solid arrow intact under a moving glint.
      const overlay = group.querySelector('path').cloneNode();
      overlay.classList.add('ac-flow');
      group.append(overlay);
    }
    return {group, loop, ends:group.dataset.link.split(' ')};
  });
  const frames = all('[data-members]', diagram).map(group => [group, group.dataset.members.split(' ')]);
  const layout = all('[data-small]', diagram).map(el => {
    const attrs = {g:['transform'], rect:['x', 'y', 'width', 'height'], path:['d']}[el.localName];
    const small = el.dataset.small;
    const values = el.localName === 'g' ? ['translate(' + small + ')'] :
      el.localName === 'rect' ? small.split(' ') : [small];
    return {el, attrs, values, full:attrs.map(attr => el.getAttribute(attr))};
  });

  function resizeDiagram() {
    underline(tablist);
    const small = !dialog.open && root.clientWidth < 820;
    if (small === compact) return;
    compact = small;
    root.classList.toggle('ac-compact', small);
    diagram.setAttribute('viewBox', small ? '0 0 420 540' : '0 0 1320 680');
    for (const {el, attrs, values, full} of layout) {
      attrs.forEach((key, i) => el.setAttribute(key, (small ? values : full)[i]));
    }
  }

  function highlight(current) {
    const active = new Set();
    for (const {group, ends, loop} of edges) {
      const show = current ? ends.includes(current) : !mode || loop === mode;
      if (show) ends.forEach(id => active.add(id));
      group.classList.toggle('ac-dim', !show);
      group.classList.toggle('ac-current', !!current && show);
    }
    for (const [id, node] of nodes) {
      node.classList.toggle('ac-dim', !active.has(id));
      node.classList.toggle('ac-current', id === current);
      node.setAttribute('aria-pressed', id === pinned);
    }
    for (const [frame, ids] of frames) {
      const background = !current && mode === 2 && (frame.classList.contains('ac-band-b') || ids.includes('sync'));
      frame.classList.toggle('ac-dim', background || !ids.some(id => active.has(id)));
    }
  }

  let previous;
  function inspect(animate = true) {
    const current = preview || pinned;
    const node = nodes.get(current);
    const badge = one('.ac-badge');
    const icon = one('.ac-inspect-icon use');
    highlight(current);
    one('.ac-io').hidden = !node;
    badge.hidden = !node;
    one('.ac-hint').hidden = Boolean(node);
    one('.ac-unpin').hidden = !pinned;
    if (node) {
      const [input, output, description] = local(...modules[current]);
      inspector.dataset.band = node.dataset.band;
      icon.setAttribute('href', node.querySelector('use').getAttribute('href'));
      one('.ac-module').textContent = node.querySelector('.ac-name').textContent;
      badge.textContent = local(...bands[node.dataset.band]);
      one('.ac-desc').textContent = description;
      one('.ac-in').textContent = input;
      one('.ac-out').textContent = output;
    } else {
      delete inspector.dataset.band;
      badge.textContent = one('.ac-in').textContent = one('.ac-out').textContent = '';
      icon.setAttribute('href', ['#ac-align', '#ac-sync', '#ac-chart'][mode]);
      one('.ac-module').textContent = tabs[mode].textContent;
      one('.ac-desc').textContent = local(...captions[mode]);
    }
    const key = current || mode;
    if (animate && previous !== key && !motion.matches && summary.animate) {
      summary.getAnimations().forEach(animation => animation.cancel());
      summary.animate([{ opacity:.5, transform:'translateY(3px)' }, { opacity:1, transform:'none' }],
        { duration:210, easing:'ease-out' });
    }
    previous = key;
  }

  function clear() {
    preview = pinned = null;
    inspect();
  }

  function select(index) {
    mode = index;
    root.dataset.mode = mode;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', i === mode);
      tab.tabIndex = i === mode ? 0 : -1;
    });
    underline(tablist);
    one('#ac-panel').setAttribute('aria-labelledby', tabs[index].id);
    clear();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', event => {
      const next = {
        ArrowLeft:(i + 2) % 3, ArrowRight:(i + 1) % 3, Home:0, End:2
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      tabs[next].focus();
    });
  });

  for (const [id, node] of nodes) {
    node.prepend(document.createElementNS(diagram.namespaceURI, 'title'));
    function show() {
      preview = id;
      inspect();
    }
    function leave() {
      if (preview !== id) return;
      preview = null;
      inspect();
    }
    function toggle() {
      pinned = pinned === id ? null : id;
      preview = null;
      inspect();
    }
    // Opening the dialog can place a node under a stationary pointer.
    node.addEventListener('pointermove', event => {
      if (!pinned && preview !== id && event.pointerType !== 'touch') show();
    });
    node.addEventListener('pointerleave', leave);
    node.addEventListener('focus', () => {
      if (node.matches(':focus-visible')) show();
    });
    node.addEventListener('blur', leave);
    node.addEventListener('click', toggle);
    node.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      if (!event.repeat) toggle();
    });
  }
  diagram.addEventListener('click', event => {
    if (!event.target.closest('[data-node]')) clear();
  });
  one('.ac-unpin').addEventListener('click', () => {
    if (document.activeElement === one('.ac-unpin')) tabs[mode].focus({preventScroll:true});
    clear();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && (pinned || preview) && (dialog.open || !$('dialog[open]'))) {
      event.preventDefault();
      clear();
    }
  });

  const flow = one('.ac-motion');
  const expand = one('.ac-expand');
  const stage = one('.ac-stage');
  const zoomButtons = all('[data-zoom]', root);
  function labelControls() {
    flow.title = root.classList.contains('ac-paused')
      ? local('播放流动动画', 'Play flow animation') : local('暂停流动动画', 'Pause flow animation');
    flow.setAttribute('aria-label', flow.title);
    expand.title = dialog.open ? local('关闭', 'Close') : local('放大查看', 'Enlarge');
    expand.setAttribute('aria-haspopup', dialog.open ? 'false' : 'dialog');
    $('span', expand).textContent = expand.title;
    one('.ac-hint span').textContent = touch.matches
      ? local('轻触模块查看详情', 'Tap a module to inspect it')
      : local('悬停查看 · 点击固定', 'Hover to inspect · Click to pin');
  }
  flow.addEventListener('click', () => {
    root.classList.toggle('ac-paused');
    labelControls();
  });
  touch.addEventListener('change', labelControls);

  let zoom = null;

  // Stay centered on the same data when zooming. Touch and trackpad panning are native.
  function sizeViewer(factor) {
    if (!dialog.open) return;
    const {clientWidth:w, clientHeight:h} = stage;
    const ratio = 1320 / 680;
    const fit = Math.floor(Math.min(w, h * ratio));
    const full = Math.max(fit, Math.min(1080, Math.max(840, Math.floor(h * ratio))));
    const limit = Math.max(full, 1320) * 2;
    const previous = diagram.clientWidth;
    const x = (stage.scrollLeft + w / 2) / stage.scrollWidth;
    const y = (stage.scrollTop + h / 2) / stage.scrollHeight;
    if (factor) zoom = factor === 'fit' ? 1 : previous * Number(factor) / fit;
    const width = Math.max(fit, Math.min(limit, Math.round(zoom === null ? full : fit * zoom)));
    diagram.style.width = width + 'px';
    stage.scrollLeft = (factor ? x : .5) * stage.scrollWidth - w / 2;
    stage.scrollTop = (factor ? y : .5) * stage.scrollHeight - h / 2;
    for (const button of zoomButtons) {
      button.disabled = button.dataset.zoom === '1.25' ? width === limit : width === fit;
    }
  }
  zoomButtons.forEach(button => button.addEventListener('click', () => sizeViewer(button.dataset.zoom)));
  window.addEventListener('resize', () => sizeViewer());
  expand.addEventListener('click', () => {
    if (dialog.open) return dialog.close();
    // Reserve the section's exact footprint for scroll tracking while its contents are away.
    section.style.minHeight = section.getBoundingClientRect().height + 'px';
    dialog.append(root);
    openDialog(dialog);
    resizeDiagram();
    labelControls();
    expand.focus({preventScroll:true});
    sizeViewer();
  });
  dialog.addEventListener('close', () => {
    zoom = null;
    diagram.style.removeProperty('width');
    section.append(root);
    resizeDiagram();
    section.style.removeProperty('min-height');
    labelControls();
    expand.focus({preventScroll:true});
  });

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(resizeDiagram);
    observer.observe(root);
    observer.observe(tablist);
  } else {
    window.addEventListener('resize', resizeDiagram);
  }
  resizeDiagram();
  select(0);

  return function translateArchitecture() {
    for (const node of nodes.values()) {
      const label = $('.ac-name', node).textContent + ' · ' + $('.ac-tag', node).textContent;
      node.setAttribute('aria-label', label);
      $('title', node).textContent = label;
    }
    for (const button of [...zoomButtons, one('.ac-unpin')]) button.title = button.getAttribute('aria-label');
    labelControls();
    inspect(false);
    underline(tablist);
  };
}
const translateArchitecture = setupArchitecture();

// The photo viewer handles only the AR stills in the overview and feature 03.
const canvas = $('#canvas'), large = $('#largeFig');
let scale = 1, photoRatio;

// Anchor zoom at the pointer, or at the center for keyboard and button input.
function zoom(to, x = canvas.clientWidth / 2, y = canvas.clientHeight / 2) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const rect = large.getBoundingClientRect(), box = canvas.getBoundingClientRect();
  const fx = (box.left + x - rect.left) / rect.width;
  const fy = (box.top + y - rect.top) / rect.height;
  scale = Math.min(5, Math.max(1, to));
  large.style.width = Math.min(w, h * photoRatio) * scale + 'px';
  canvas.scrollLeft = fx * large.clientWidth - x;
  canvas.scrollTop = fy * large.clientHeight - y;
  canvas.classList.toggle('zoomed', scale > 1);
  $('#zoomLevel').value = Math.round(scale * 100) + '%';
  $('#less').disabled = scale <= 1;
  $('#more').disabled = scale >= 5;
}

function showFigure(button) {
  const source = $('img', button);
  $('#imageTitle').textContent = $('.badge', button).textContent;
  photoRatio = source.getAttribute('width') / source.getAttribute('height');
  large.style.aspectRatio = photoRatio;
  if (large.src !== source.src) large.src = source.src;
  large.alt = source.alt;
  openDialog(viewer);
  zoom(1);
}

for (const button of all('.imageView')) button.onclick = () => showFigure(button);
$('#more').onclick = () => zoom(scale * 1.4);
$('#less').onclick = () => zoom(scale / 1.4);
$('#fit').onclick = () => zoom(1);
canvas.addEventListener('wheel', event => {
  event.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const delta = event.deltaY * (event.deltaMode ? 16 : 1);
  zoom(scale * Math.exp(-Math.max(-200, Math.min(200, delta)) * 0.002),
    event.clientX - rect.left, event.clientY - rect.top);
}, { passive: false });
let drag;
canvas.onpointerdown = event => {
  if (scale <= 1 || event.button !== 0 || !event.isPrimary) return;
  drag = { x: event.clientX + canvas.scrollLeft, y: event.clientY + canvas.scrollTop };
  canvas.setPointerCapture(event.pointerId);
  canvas.classList.add('dragging');
};
canvas.onpointermove = event => {
  if (!drag || !canvas.hasPointerCapture(event.pointerId)) return;
  canvas.scrollLeft = drag.x - event.clientX;
  canvas.scrollTop = drag.y - event.clientY;
};
canvas.onlostpointercapture = () => {
  canvas.classList.remove('dragging');
  drag = null;
};

const copy = $('#copy'), body = $('#body');
const copyLabel = () => local('复制 BibTeX', 'Copy BibTeX');
function showNotice(title, citation) {
  $('#modalTitle').textContent = title;
  const content = document.createElement('pre');
  content.textContent = citation;
  body.replaceChildren(content);
  copy.hidden = false;
  copy.textContent = copyLabel();
  openDialog(notice);
}
copy.onclick = async () => {
  const citation = $('pre', body);
  let success = false;
  try {
    await navigator.clipboard.writeText(citation.textContent);
    success = true;
  } catch {
    // Plain HTTP or file previews may only support copying the selected text.
    const selection = window.getSelection();
    selection.selectAllChildren(citation);
    try { success = document.execCommand('copy'); } catch { /* Keep the text selected. */ }
    if (success) selection.removeAllRanges();
  }
  if (!citation.isConnected) return;
  copy.textContent = success ? local('已复制', 'Copied') : local('已选中，请手动复制', 'Selected — copy manually');
};
$('#cite').onclick = () => showNotice('BibTeX', `@inproceedings{chen2025symbridge,
  title = {SymBridge: A Human-in-the-Loop Cyber-Physical Interactive System for Adaptive Human-Robot Symbiosis},
  author = {Haoran Chen and Yiteng Xu and Yiming Ren and Yaoqin Ye and Xinran Li and Ning Ding and Yuxuan Wu and Yaoze Liu and Peishan Cong and Ziyi Wang and Bushi Liu and Yuhan Chen and Zhiyang Dou and Xiaokun Leng and Manyi Li and Yuexin Ma and Changhe Tu},
  booktitle = {SIGGRAPH Asia 2025 Conference Papers},
  year = {2025}
}`);

$('#citeAg').onclick = () => showNotice('BibTeX', `@inproceedings{Wang_2025_ICCV,
  title = {{AG$^2$aussian}: Anchor-Graph Structured Gaussian Splatting for Instance-Level 3D Scene Understanding and Editing},
  author = {Wang, Zhaonan and Li, Manyi and Tu, Changhe},
  booktitle = {Proceedings of the IEEE/CVF International Conference on Computer Vision (ICCV)},
  year = {2025},
  pages = {26806--26816}
}`);

// Only SVG labels with explicit line breaks need new spans. Media and controls stay in place.
function setText(el, text) {
  if (el.localName !== 'text' || !text.includes('|')) {
    el.textContent = text;
    return;
  }
  const lines = text.split('|');
  const height = el.classList.contains('ac-band-name') ? 22 : 18;
  el.replaceChildren(...lines.map((line, i) => {
    const span = document.createElementNS(el.namespaceURI, 'tspan');
    span.setAttribute('x', el.getAttribute('x') || 0);
    span.setAttribute('y', Number(el.getAttribute('y')) + (i - (lines.length - 1) / 2) * height);
    span.textContent = line;
    return span;
  }));
}

const words = all('[data-en]').map(el => [el, el.textContent, el.dataset.en]);
const labels = all('[data-aria]').map(el => [el, el.getAttribute('aria-label'), el.dataset.aria]);
const alts = all('[data-alt]').map(el => [el, el.alt, el.dataset.alt]);
const description = $('meta[name="description"]');
const originalDescription = description.content;
function translate() {
  document.documentElement.lang = en ? 'en' : 'zh-CN';
  for (const [el, zh, english] of words) setText(el, local(zh, english));
  for (const [el, zh, english] of labels) el.setAttribute('aria-label', local(zh, english));
  for (const [img, zh, english] of alts) img.alt = local(zh, english);
  document.title = 'SymbioSim · ' + $('.intro h2').textContent;
  description.content = local(originalDescription, 'SymbioSim uses augmented reality to study how humanoid robots move, manipulate objects and interact with people in shared spaces.');
  $('.lang span').textContent = local('EN', '中文');
  $('.lang').setAttribute('aria-label', local('Switch to English', '切换至中文'));
  for (const button of all('.imageView')) {
    button.setAttribute('aria-label', local('放大查看', 'Enlarge ') + $('.badge', button).textContent);
  }
  for (const video of all('video')) video.setAttribute('aria-label', local(...clipFor(video).label));
  inline.forEach(paintPlay);
  for (const button of all('.speed, .cinema')) button.title = button.getAttribute('aria-label');
  for (const clip of clips) clip.title.textContent = local(...clip.label);
  translateArchitecture();
  underline(nav);
  queueScroll();
}

$('.lang').onclick = () => {
  // Keep the current article or showcase at the same viewport position as text reflows.
  const line = header.offsetHeight + 12;
  const centeredVideo = inline.find(video => {
    if (video.classList.contains('cover') || video.closest('[inert]')) return false;
    const rect = video.getBoundingClientRect();
    return rect.top <= innerHeight / 2 && rect.bottom > innerHeight / 2;
  });
  const anchor = centeredVideo || all('main > section, .overviewMedia, #featureGrid article, .study, .pub, footer')
    .filter(el => {
      const rect = el.getBoundingClientRect();
      return rect.top <= line && rect.bottom > line;
    }).at(-1);
  const top = anchor?.getBoundingClientRect().top;
  en = !en;
  translate();
  if (anchor) window.scrollBy({ top: anchor.getBoundingClientRect().top - top, behavior: 'instant' });
};
function refreshLayout() {
  underline(nav);
  if (viewer.open) zoom(scale);
  queueScroll();
}
window.addEventListener('resize', refreshLayout);
document.fonts.ready.then(refreshLayout);
translate();
