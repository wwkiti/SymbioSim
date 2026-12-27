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
  const active = $('[aria-current], [aria-pressed="true"]', group);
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
  all('.overview > *, .title, .note, #featureGrid article, .architectureFig, .study, .pub, .institutions')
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

const views = [
 {key:'Architecture',label:['总体架构','System overview'],
  description:['真实场景进入仿真，虚拟机器人的行为通过 AR 回到真实空间。平台同步记录人机动作和任务事件，用于回放与评测。','Real spaces enter simulation and virtual robot actions return to physical spaces through AR. The platform synchronizes motion and task events for replay and evaluation.']},
 {key:'Interaction-Loop',label:['实时人机交互闭环','Real-time interaction'],
  description:['在一次实验中，平台捕捉并同步真人动作，机器人策略据此生成动作。参与者通过 AR 看到执行结果并作出响应，机器人再根据新的动作调整行为。','Within a trial, tracked human motion informs the robot’s next action. The participant sees the result in AR and responds, providing new input to the policy.']},
 {key:'Learning-Loop',label:['反馈驱动的策略优化闭环','Policy improvement'],
  description:['在多轮实验之间，研究人员将人机动作、任务结果与参与者反馈结合起来评测策略，用这些数据改进策略，再通过下一轮实验验证效果。','Between trials, researchers combine motion records, task outcomes, and participant feedback to evaluate and improve the policy. A new trial tests the updated policy.']}
];

const archTabs = $('#archTabs'), viewerTabs = $('#viewerTabs');
const archImage = $('#archImage'), caption = $('#archInfo');
const canvas = $('#canvas'), large = $('#largeFig');
let view = 0, scale = 1, figure = null;

views.forEach((item, i) => {
  for (const tabs of [archTabs, viewerTabs]) {
    const button = document.createElement('button');
    button.onclick = () => selectView(i);
    tabs.append(button);
  }
  const img = new Image(2880, 1476);
  img.fetchPriority = 'low';
  archImage.append(img);
});

function selectView(index) {
  view = index;
  const item = views[view];
  for (const tabs of [archTabs, viewerTabs]) {
    mark(tabs, tabs.children[view]);
    tabs.classList.toggle('learning', view === 2);
    underline(tabs);
  }
  [...archImage.children].forEach((img, i) => {
    img.classList.toggle('selected', i === view);
    img.setAttribute('aria-hidden', i !== view);
  });
  archImage.setAttribute('aria-label', local('放大查看', 'Enlarge ') + local(...item.label));
  caption.textContent = local(...item.description);
  if (!motion.matches && caption.animate) {
    caption.animate([{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }],
      { duration: 320, easing: 'ease-out' });
  }
  if (viewer.open) updateFigure();
}

function updateFigure() {
  const source = figure ? $('img', figure) : archImage.children[view];
  const title = figure ? $('.badge', figure).textContent : local('系统架构大图', 'Architecture diagram');
  viewerTabs.hidden = !!figure;
  $('#imageTitle').hidden = !figure;
  $('#imageTitle').textContent = title;
  viewer.setAttribute('aria-label', title);
  large.style.aspectRatio = source.getAttribute('width') + ' / ' + source.getAttribute('height');
  if (large.src !== source.src) large.src = source.src;
  large.alt = source.alt;
}

// Anchor zoom at the pointer, or at the center for keyboard and button input.
function zoom(to, x = canvas.clientWidth / 2, y = canvas.clientHeight / 2) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const rect = large.getBoundingClientRect(), box = canvas.getBoundingClientRect();
  const fx = (box.left + x - rect.left) / rect.width;
  const fy = (box.top + y - rect.top) / rect.height;
  const source = figure ? $('img', figure) : archImage.children[view];
  const ratio = source.getAttribute('width') / source.getAttribute('height');
  scale = Math.min(5, Math.max(1, to));
  large.style.width = Math.min(w, h * ratio) * scale + 'px';
  canvas.scrollLeft = fx * large.clientWidth - x;
  canvas.scrollTop = fy * large.clientHeight - y;
  canvas.classList.toggle('zoomed', scale > 1);
  $('#zoomLevel').value = Math.round(scale * 100) + '%';
  $('#less').disabled = scale <= 1;
  $('#more').disabled = scale >= 5;
}

function showFigure(button) {
  figure = button;
  updateFigure();
  openDialog(viewer);
  underline(viewerTabs);
  if (!button && canvas.clientWidth < 760) {
    // Start small screens on the first readable column of the architecture.
    zoom(Math.min(3, 930 / canvas.clientWidth));
    canvas.scrollTo(0, 0);
  } else {
    zoom(1);
  }
}

for (const button of all('.imageView')) button.onclick = () => showFigure(button);
$('#expand').onclick = archImage.onclick = () => showFigure(null);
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
  const content = document.createElement(citation ? 'pre' : 'p');
  content.textContent = citation || local(
    '首个开源版本 v0.1 正在准备中。代码仓库尚未公开，发布后这里将提供源码、部署说明和示例数据。',
    'The v0.1 repository is not public yet. Source code, setup instructions, and sample data will be linked here at release.'
  );
  body.replaceChildren(content);
  copy.hidden = !citation;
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
$('#github').onclick = () => showNotice('SymbioSim · GitHub');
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

// Capture only translatable leaves once. No media or control is replaced on locale changes.
const words = all('[data-en]').map(el => [el.firstChild, el.textContent, el.dataset.en]);
const labels = all('[data-aria]').map(el => [el, el.getAttribute('aria-label'), el.dataset.aria]);
const alts = all('[data-alt]').map(el => [el, el.alt, el.dataset.alt]);
const description = $('meta[name="description"]');
const originalDescription = description.content;
function translate() {
  document.documentElement.lang = en ? 'en' : 'zh-CN';
  for (const [text, zh, english] of words) text.data = local(zh, english);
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
  views.forEach((item, i) => {
    const label = local(...item.label);
    for (const tabs of [archTabs, viewerTabs]) tabs.children[i].textContent = label;
    const img = archImage.children[i];
    img.alt = label + ' · ' + local(...item.description);
    img.src = 'assets/architecture/SymbioSim-' + item.key + local('-CN.png', '-EN.png');
  });
  selectView(view);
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
  [nav, archTabs, viewerTabs].forEach(underline);
  if (viewer.open) zoom(scale);
  queueScroll();
}
window.addEventListener('resize', refreshLayout);
document.fonts.ready.then(refreshLayout);
translate();
