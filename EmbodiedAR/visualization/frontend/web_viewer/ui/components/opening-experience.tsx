import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, AnimatePresence, motion, useSpring } from 'motion/react';
import { Dialog } from 'radix-ui';
import { ArrowRight } from 'lucide-react';
import { Button } from './ui/button';
import characters from '../assets/opening-characters.svg?raw';
import { OpeningBackground } from './opening-background';

const SESSION_KEY = 'embodiedar-opening-seen';
const CONTACT = { x: 482, y: 297 };
const SHOULDER = { x: 614, y: 275 };
const UPPER = Math.hypot(39, 54);
const FOREARM = Math.hypot(45, 13);
const degrees = (radians: number) => radians * 180 / Math.PI;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

// Fixed-length two-bone IK. The elbow always bends towards the lower side of
// the arm, and the target is clamped before solving to avoid a straight-arm flip.
function solveArm(x: number, y: number) {
  const dx = x - SHOULDER.x, dy = y - SHOULDER.y;
  const distance = clamp(Math.hypot(dx, dy), Math.abs(UPPER - FOREARM) + 2, UPPER + FOREARM - 1);
  const direction = Math.atan2(dy, dx);
  const bend = Math.acos(clamp((UPPER ** 2 + distance ** 2 - FOREARM ** 2) / (2 * UPPER * distance), -1, 1));
  const upperAngle = direction - bend;
  const elbow = { x: SHOULDER.x + UPPER * Math.cos(upperAngle), y: SHOULDER.y + UPPER * Math.sin(upperAngle) };
  const wrist = { x: SHOULDER.x + distance * Math.cos(direction), y: SHOULDER.y + distance * Math.sin(direction) };
  return { elbow, wrist, upperAngle: degrees(upperAngle), forearmAngle: degrees(Math.atan2(wrist.y - elbow.y, wrist.x - elbow.x)) };
}

function rememberOpening() {
  try { sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* The overlay still works without storage. */ }
}

export function OpeningExperience() {
  const [open, setOpen] = useState(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      rememberOpening();
      return false;
    }
    try { return sessionStorage.getItem(SESSION_KEY) !== '1'; } catch { return true; }
  });
  const finish = useCallback(() => { rememberOpening(); setOpen(false); }, []);
  if (!open) return null;
  return <OpeningStage onFinish={finish} />;
}

function OpeningStage({ onFinish }: { onFinish: () => void }) {
  const [node, setElement] = useState<HTMLElement | null>(null);
  const start = useRef<() => void>(() => {});
  const skip = useRef<() => void>(() => {});
  const [phase, setPhase] = useState('waiting');
  const wristX = useSpring(530, { stiffness: 240, damping: 29, mass: 0.7 });
  const wristY = useSpring(316, { stiffness: 240, damping: 29, mass: 0.7 });
  const backgroundX = useSpring(0, { stiffness: 45, damping: 22 });
  const backgroundY = useSpring(0, { stiffness: 45, damping: 22 });

  useEffect(() => {
    // Radix mounts its portal after the first render. Wait for the actual
    // content node before binding the SVG controller.
    if (!node) return;
    const element = node;
    const svg = element.querySelector('.opening-art > svg') as SVGSVGElement;
    const part = (id: string) => svg.querySelector<SVGGElement>(`#intro-${id}`)!;
    const upper = part('human-upper-arm'), forearm = part('human-forearm'), hand = part('human-hand');
    const robotArm = part('robot-reaching-arm');
    const grip = part('grip'), robotHand = part('robot-hand');
    const contactRing = svg.querySelector<SVGCircleElement>('#intro-contact-ring')!;
    const robot = part('robot'), human = part('human');
    const backdrop = element.querySelector<HTMLElement>('.opening-backdrop')!;
    const copy = element.querySelectorAll<HTMLElement>('.opening-copy');
    let mode: 'waiting' | 'greeting' | 'leaving' | 'closed' = 'waiting';
    let disposed = false;
    let engaged = false;
    let nearContact = false;
    let pointer: number | null = null;
    let dwell: ReturnType<typeof setTimeout> | undefined;
    let shake = 0;
    let robotRelease = 0;
    const animations: { stop: () => void }[] = [];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    function clearDwell() { clearTimeout(dwell); dwell = undefined; }
    function close() {
      if (disposed || mode === 'closed') return;
      mode = 'closed';
      clearDwell();
      onFinish();
    }
    function drawArm() {
      const pose = solveArm(wristX.get(), wristY.get() + shake);
      upper.setAttribute('transform', `rotate(${pose.upperAngle - degrees(Math.atan2(54, -39))} 614 275)`);
      forearm.setAttribute('transform', `translate(${pose.elbow.x - 575} ${pose.elbow.y - 329}) rotate(${pose.forearmAngle - degrees(Math.atan2(-13, -45))} 575 329)`);
      // Keep the palm facing its partner; rotating it with the elbow would
      // make the handshake target shift as the arm straightens.
      hand.setAttribute('transform', `translate(${pose.wrist.x - 530} ${pose.wrist.y - 316})`);
      robotArm.setAttribute('transform', `translate(0 ${shake}) rotate(${-8 * robotRelease} 363 273)`);
      grip.setAttribute('transform', `translate(0 ${shake})`);
      const distance = Math.hypot(pose.wrist.x - 24 - CONTACT.x, pose.wrist.y - 6 - CONTACT.y);
      if (mode !== 'waiting' || !engaged) return;
      if (nearContact && distance < 14) {
        if (!dwell) dwell = setTimeout(() => { dwell = undefined; void greet(); }, 200);
      } else clearDwell();
    }
    async function tween(target: number | number[], initial: number, duration: number, update: (value: number) => void) {
      const animation = animate(initial, target, { duration, ease: 'easeInOut', onUpdate: update });
      animations.push(animation);
      await animation;
    }
    async function greet() {
      if (mode !== 'waiting' || disposed) return;
      mode = 'greeting';
      clearDwell();
      setPhase('greeting');
      wristX.set(CONTACT.x + 24);
      wristY.set(CONTACT.y + 6);
      // Settle into contact, then give a small shared response before releasing.
      await tween(1, 0, 0.25, () => {});
      if (disposed || mode !== 'greeting') return;
      const drawGrip = (amount: number) => {
        grip.style.opacity = String(amount);
        hand.style.opacity = robotHand.style.opacity = String(1 - amount);
      };
      await tween(1, 0, 0.12, drawGrip);
      if (disposed || mode !== 'greeting') return;
      const ripple = animate(0, 1, { duration: 0.55, ease: 'easeOut', onUpdate: progress => {
        contactRing.setAttribute('r', String(14 + progress * 58));
        contactRing.style.opacity = String(Math.sin(progress * Math.PI) * 0.38);
      } });
      animations.push(ripple);
      await tween([0, 3, -2, 0], 0, 0.4, value => { shake = value; drawArm(); });
      if (disposed || mode !== 'greeting') return;
      await tween(0, 1, 0.12, drawGrip);
      if (disposed || mode !== 'greeting') return;
      wristX.set(548); wristY.set(330);
      await tween(1, 0, 0.3, value => { robotRelease = value; drawArm(); });
      if (disposed || mode !== 'greeting') return;
      mode = 'leaving';
      setPhase('leaving');
      // Translate in SVG units derived from viewport width so both characters
      // leave the actual screen on wide and narrow devices alike.
      const scale = svg.getScreenCTM()?.a || 1;
      const travel = window.innerWidth / scale * 0.65;
      await tween(1, 0, 0.95, progress => {
        robot.setAttribute('transform', `translate(${-travel * progress} 0)`);
        human.setAttribute('transform', `translate(${travel * progress} 0)`);
        const opacity = String(1 - clamp((progress - 0.15) / 0.7, 0, 1));
        robot.style.opacity = human.style.opacity = opacity;
        backdrop.style.opacity = String(1 - clamp((progress - 0.2) / 0.65, 0, 1));
        copy.forEach(node => { node.style.opacity = String(1 - clamp(progress * 3, 0, 1)); });
      });
      close();
    }
    function skipOpening() {
      if (mode === 'closed') return;
      mode = 'closed';
      clearDwell();
      animations.forEach(animation => animation.stop());
      const fade = animate(element, { opacity: 0 }, { duration: reduced.matches ? 0 : 0.15 });
      animations.push(fade);
      void fade.then(() => { if (!disposed) onFinish(); });
    }
    function coordinates(event: PointerEvent) {
      const matrix = svg.getScreenCTM();
      if (!matrix) return null;
      return new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    }
    function move(event: PointerEvent) {
      if (mode !== 'waiting' || (event.pointerType !== 'mouse' && pointer !== event.pointerId)) return;
      if (event.pointerType === 'mouse') {
        backgroundX.set(clamp((event.clientX / window.innerWidth - 0.5) * 12, -6, 6));
        backgroundY.set(clamp((event.clientY / window.innerHeight - 0.5) * 8, -4, 4));
      }
      if ((event.target as Element).closest('button')) { clearDwell(); engaged = false; return; }
      const point = coordinates(event);
      if (!point) return;
      engaged = true;
      nearContact = Math.hypot(point.x - CONTACT.x, point.y - CONTACT.y) < 32;
      if (!nearContact) clearDwell();
      wristX.set(clamp(point.x + 24, 494, 592));
      wristY.set(clamp(point.y + 6, 290, 383));
    }
    function down(event: PointerEvent) {
      if (mode !== 'waiting' || event.pointerType === 'mouse') return;
      const point = coordinates(event);
      if (!point) return;
      const pose = solveArm(wristX.get(), wristY.get());
      const scale = svg.getScreenCTM()?.a || 1;
      if (Math.hypot(point.x - (pose.wrist.x - 24), point.y - (pose.wrist.y - 6)) * scale > 38) return;
      pointer = event.pointerId;
      element.setPointerCapture(event.pointerId);
      move(event);
    }
    function release() { pointer = null; engaged = false; nearContact = false; clearDwell(); }
    function cancelOnBlur() { release(); backgroundX.set(0); backgroundY.set(0); }
    function leave(event: PointerEvent) { if (event.pointerType === 'mouse') cancelOnBlur(); }
    function changePreference() { if (reduced.matches) skipOpening(); }
    start.current = () => { void greet(); };
    skip.current = skipOpening;
    const unsubX = wristX.on('change', drawArm), unsubY = wristY.on('change', drawArm);
    drawArm();
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerdown', down);
    element.addEventListener('pointerup', release);
    element.addEventListener('pointercancel', release);
    element.addEventListener('lostpointercapture', release);
    element.addEventListener('pointerleave', leave);
    window.addEventListener('blur', cancelOnBlur);
    reduced.addEventListener('change', changePreference);
    return () => {
      disposed = true;
      clearDwell();
      animations.forEach(animation => animation.stop());
      unsubX(); unsubY(); wristX.stop(); wristY.stop();
      backgroundX.stop(); backgroundY.stop();
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerdown', down);
      element.removeEventListener('pointerup', release);
      element.removeEventListener('pointercancel', release);
      element.removeEventListener('lostpointercapture', release);
      element.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', cancelOnBlur);
      reduced.removeEventListener('change', changePreference);
    };
  }, [node, onFinish, wristX, wristY, backgroundX, backgroundY]);

  return <Dialog.Root open>
    <Dialog.Portal>
      <Dialog.Content asChild onEscapeKeyDown={event => { event.preventDefault(); skip.current(); }} onPointerDownOutside={event => event.preventDefault()} onCloseAutoFocus={event => event.preventDefault()}>
        <section ref={setElement} className="opening-experience" data-phase={phase}>
          <OpeningBackground x={backgroundX} y={backgroundY} active={phase === 'waiting'} />
          <div className="opening-title opening-copy">
            <Dialog.Title asChild><motion.h2 aria-label="EmbodiedAR" animate={{ letterSpacing: phase === 'waiting' ? '.26em' : '.36em' }} transition={{ duration: 0.45 }}>
              {Array.from('EmbodiedAR').map((letter, index) => <motion.span key={index} aria-hidden="true" className="opening-letter" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: index * 0.1, ease: 'easeOut' }}>{letter}</motion.span>)}
            </motion.h2></Dialog.Title>
            <motion.p initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.25 }}>人与机器人，在此相遇</motion.p>
          </div>
          <div className="opening-art" dangerouslySetInnerHTML={{ __html: characters }} />
          <div className="opening-instructions opening-copy">
            <Dialog.Description asChild><div className="opening-description" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p key={phase === 'waiting' ? 'waiting' : 'success'} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
                  {phase === 'waiting' ? <motion.span animate={{ opacity: [0.72, 1, 0.72] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}><span className="opening-mouse-hint">移动鼠标，与机器人握手</span><span className="opening-touch-hint">拖动人的手，与机器人握手</span></motion.span> : '握手成功，欢迎来到EmbodiedAR'}
                </motion.p>
              </AnimatePresence>
            </div></Dialog.Description>
            <Button variant="ghost" size="sm" disabled={phase !== 'waiting'} onClick={() => start.current()}>握手进入<ArrowRight aria-hidden="true" /></Button>
          </div>
          <Button className="opening-skip" variant="ghost" size="sm" onClick={() => skip.current()} autoFocus>跳过<span className="opening-escape">Esc</span></Button>
        </section>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
