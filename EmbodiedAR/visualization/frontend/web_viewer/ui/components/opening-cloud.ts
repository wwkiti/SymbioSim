import poseUrl from '../assets/opening-pose.bin?url';

// Centre of the hand samples within 15 mm of the other hand.
const CONTACT = [.14, -.168, .162] as const;
// In this pose the line from the S53's head to the human's head is about
// 0.17 rad from +X. Look across it from +Y, with world Z always upright.
const PROFILE_ANGLE = .17;
const SIDE_X = Math.cos(PROFILE_ANGLE), SIDE_Y = Math.sin(PROFILE_ANGLE);
const FEET = [[.52, .235], [.672, -.087], [-.5, .019], [-.428, -.175]] as const;
const LIGHT = ['#285c9b', '#3b6ea5', '#467bbb', '#6b9bd2', '#293f58', '#49647f', '#6e859e', '#9fb6cc'];
const DARK = ['#4e80b8', '#5c8ec4', '#8bb7e3', '#b8d7f4', '#6e859e', '#92aac2', '#b7cce0', '#e5eff8'];

function smooth(start: number, end: number, time: number) {
  const u = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return u * u * (3 - 2 * u);
}

// Handshake at 8.03 s. 22,600 human and 28,400 S53 surface samples relative
// to [1.98, -.4, .9] m. Each little-endian word packs XYZ (10 bits at 430
// steps/m) and 2 bits of shading. The opening needs no mesh or playback API.
async function readCloud(signal: AbortSignal) {
  const response = await fetch(poseUrl, { signal });
  const data = new DataView(await response.arrayBuffer());
  if (data.byteLength !== 51000 * 4) throw new Error('开场点云数据不完整');
  const groups = Array.from({ length: 8 }, (): number[] => []);
  for (let i = 0; i < data.byteLength / 4; i++) {
    const word = data.getUint32(i * 4, true);
    const x = ((word & 1023) - 512) / 430;
    const y = (((word >>> 10) & 1023) - 512) / 430;
    const z = (((word >>> 20) & 1023) - 512) / 430;
    const noise = ((i * 65537 + 9973) % 10009) / 10009;
    const d = Math.hypot(x - CONTACT[0], y - CONTACT[1], z - CONTACT[2]);
    groups[(word >>> 30) + (i < 22600 ? 0 : 4)].push(x, y, z, d * .95 + noise * .23 - .045, noise);
  }
  return groups.map(values => new Float32Array(values));
}

export async function createOpeningCloud(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法绘制开场点云');
  const groups = await readCloud(signal);

  return (time: number) => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(2, Math.max(1.25, devicePixelRatio), 1680 / Math.max(w, h));
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const dark = document.documentElement.classList.contains('dark');
    const tones = dark ? DARK : LIGHT;

    // Pull back from the hands, then hold the side profile until the iris
    // opens. A long lens keeps both silhouettes at a similar scale.
    const pull = smooth(.04, 1.78, time);
    const distance = 1.1 + 3.9 * pull;
    const cx = CONTACT[0] * (1 - pull) + .025 * pull;
    const cy = CONTACT[1] * (1 - pull);
    const cz = CONTACT[2] * (1 - pull) - .04 * pull;
    const focal = Math.min(h * 2.32, w * 2.85);
    function project(x: number, y: number, z: number) {
      x -= cx; y -= cy; z -= cz;
      const depth = distance + SIDE_Y * x - SIDE_X * y;
      const k = focal / depth;
      return [w / 2 - k * (SIDE_X * x + SIDE_Y * y), h / 2 - k * z, depth];
    }
    const [gx, gy] = project(...CONTACT);
    const sky = ctx.createRadialGradient(w / 2, h * .39, 1, w / 2, h * .39, Math.hypot(w, h) * .62);
    sky.addColorStop(0, dark ? '#253a50' : '#fcfdff');
    sky.addColorStop(.5, dark ? '#16202c' : '#f0f5fa');
    sky.addColorStop(1, dark ? '#0d1520' : '#dce6f1');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    if (time > .75) {
      const visibility = smooth(.75, 1.75, time);
      ctx.fillStyle = dark ? '#9bc0e6' : '#6e859e';
      for (let i = -30; i <= 30; i++) {
        for (let j = -30; j <= 30; j++) {
          const [x, y, depth] = project(.085 * i, .085 * j, -.9);
          if (depth < .24 || y > h || y < 0 || x < 0 || x > w) continue;
          ctx.globalAlpha = visibility * Math.max(0, 1 - (i * i + j * j) / 920) * .4;
          const size = i % 5 === 0 && j % 5 === 0 ? 1.7 : 1;
          ctx.fillRect(x, y, size, size);
        }
      }
      ctx.globalAlpha = visibility;
      for (const [fx, fy] of FEET) {
        const [x, y, depth] = project(fx, fy, -.898);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1, .15);
        const r = focal * .25 / depth;
        const shade = ctx.createRadialGradient(0, 0, 1, 0, 0, r);
        shade.addColorStop(0, dark ? '#07111b80' : '#274e7833');
        shade.addColorStop(1, 'transparent');
        ctx.fillStyle = shade;
        ctx.fillRect(-r, -r, 2 * r, 2 * r);
        ctx.restore();
      }
    }

    // Keep the per-point loop allocation-free while each sample settles.
    const strength = .75 * smooth(0, .22, time) + .23;
    const radius = Math.max(.64, Math.min(w / 820, h / 475));
    for (let g = 0; g < groups.length; g++) {
      const p = groups[g];
      ctx.fillStyle = tones[g];
      ctx.globalAlpha = (g % 4 === 0 ? .83 : .72) * strength;
      for (let j = 0; j < p.length; j += 5) {
        const age = time - p[j + 3];
        if (age <= 0) continue;
        const noise = p[j + 4], drift = age > .4 ? 0 : (1 - age / .4) ** 3;
        const dx = p[j] - cx + drift * (noise - .5) * .29;
        const dy = p[j + 1] - cy;
        const dz = p[j + 2] - cz + drift * (noise * 13 % 1 - .5) * .17;
        const depth = distance + SIDE_Y * dx - SIDE_X * dy;
        if (depth <= .09) continue;
        const k = focal / depth;
        const x = w / 2 - k * (SIDE_X * dx + SIDE_Y * dy), y = h / 2 - k * dz;
        if (x < 0 || x > w || y < 0 || y > h) continue;
        const size = Math.min(3.6, Math.max(.95 * radius, k * .0062)) * (.6 + noise * .73) * (1 - drift * .73);
        ctx.fillRect(x, y, size, size);
      }
    }
    ctx.globalAlpha = 1;

    if (time < 2.6) {
      const glow = 1 - smooth(.15, 1.28, time) + .6 * Math.exp(-(((time - 2.03) / .2) ** 2));
      const r = (9 + 48 * glow) * Math.min(1, w / 640);
      const aura = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
      aura.addColorStop(0, '#fff');
      aura.addColorStop(.15, '#b4d4f4c2');
      aura.addColorStop(1, '#6b9bd200');
      ctx.fillStyle = aura;
      ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
      for (const delay of [0, .17, 1.89]) {
        const u = (time - delay) / .75;
        if (u < 0 || u > 1) continue;
        ctx.strokeStyle = `rgba(${dark ? '139,183,227' : '59,110,165'},${.54 * (1 - u) ** 2})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(gx, gy, (1 - (1 - u) ** 3) * Math.min(h, w) * .29 + 2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    if (time > 2.31) {
      const progress = smooth(2.31, 3.12, time);
      const r = progress * Math.hypot(w, h) * .89;
      const iris = ctx.createRadialGradient(gx, gy, Math.max(0, r - 130), gx, gy, r + 4);
      iris.addColorStop(0, `rgba(0,0,0,${Math.min(progress * 8, 1)})`);
      iris.addColorStop(1, 'transparent');
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = iris;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }
  };
}
