import { readFile } from 'node:fs/promises';
import path from 'node:path';

export async function mockRuntime(page, state = {}) {
  const calls = [];
  const motion = { loaded: false, playing: false, filename: '', position_seconds: 0, duration_seconds: 2, speed: 1, fps: 30, robot_frame_count: 61, frame_index: 0, vr_status: 'idle' };
  const playback = { mode: 'live', loaded: false, playing: false, duration_seconds: 12, position_seconds: 0, speed: 1 };
  const recording = { active: false, state: 'idle', saving: [] };
  await page.route('https://cdn.jsdelivr.net/npm/three@0.180.0/**', async route => {
    const name = new URL(route.request().url()).pathname.split('three@0.180.0/')[1];
    await route.fulfill({ contentType: 'text/javascript', body: await readFile(path.resolve('node_modules/three', name), 'utf8'), headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  await page.route('https://sparkjs.dev/**', route => route.fulfill({ contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: `import { Group, Box3, Vector3 } from 'three'; export class SparkRenderer extends Group {} export class SplatMesh extends Group { initialized = Promise.resolve(); dispose(){} getBoundingBox(){return new Box3(new Vector3(-2,-2,0),new Vector3(2,2,2))} }` }));
  await page.route('**/state', route => route.fulfill({ json: { system_status: 'DISCONNECTED', components: {}, timestamp: Date.now() / 1000, human: null, robot: null, robot_motion: motion, ...state } }));
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url()).pathname;
    const post = route.request().method() === 'POST';
    const payload = post ? route.request().postDataJSON() : {};
    if (post) calls.push({ url, payload });
    if (url === '/api/s53-motions') return route.fulfill({ json: { ok: true, filenames: ['motion.json', 'second.json'] } });
    if (url === '/api/scenes') return route.fulfill({ json: { ok: true, filenames: [] } });
    if (url === '/api/recordings') return route.fulfill({ json: { ok: true, recordings: [{ filename: 'sample.json.gz', duration_seconds: 12, human_frame_count: 120, robot_frame_count: 120 }] } });
    if (url === '/api/robot-motion/load') Object.assign(motion, { loaded: true, playing: false, filename: payload.filename, position_seconds: 0, vr_status: 'prepared' });
    if (url === '/api/robot-motion/unload') Object.assign(motion, { loaded: false, playing: false, filename: '', position_seconds: 0, vr_status: 'idle' });
    if (url.startsWith('/api/inference/') && state.inference) {
      if (url.endsWith('/vr')) state.inference.vr_enabled = payload.vr_enabled;
      else if (url.endsWith('/stop')) Object.assign(state.inference, { enabled: false, active: false, status: 'disabled' });
      else {
        Object.assign(motion, { loaded: false, playing: false, filename: '' });
        Object.assign(state.inference, { action: payload.action, status: 'running', enabled: true, active: true, predictions: 14, fps: 10, latency_ms: 37.2 });
      }
      return route.fulfill({ json: { ok: true, inference: state.inference, robot_motion: motion } });
    }
    if (url === '/api/robot-motion/play') Object.assign(motion, { playing: true, vr_status: 'sending' });
    if (url === '/api/robot-motion/pause') Object.assign(motion, { playing: false, vr_status: 'paused' });
    if (url === '/api/robot-motion/stop') Object.assign(motion, { playing: false, position_seconds: 0, vr_status: 'stopped' });
    if (url === '/api/robot-motion/seek') motion.position_seconds = payload.time;
    // Like the S53 manager, select the latest frame whose timestamp is <= the seek time.
    motion.frame_index = Math.round(motion.position_seconds * motion.fps);
    if (motion.frame_index / motion.fps > motion.position_seconds) motion.frame_index--;
    if (url === '/api/robot-motion/speed') motion.speed = payload.speed;
    if (url === '/api/playback/load') Object.assign(playback, { mode: 'playback', loaded: true, filename: payload.filename });
    if (url === '/api/playback/play') playback.playing = true;
    if (url === '/api/playback/pause') playback.playing = false;
    if (url === '/api/playback/stop') Object.assign(playback, { playing: false, position_seconds: 0 });
    if (url === '/api/playback/exit') Object.assign(playback, { mode: 'live', loaded: false, playing: false });
    if (url === '/api/playback/seek') playback.position_seconds = payload.time;
    if (url === '/api/playback/speed') playback.speed = payload.speed;
    if (url === '/api/recording/start') Object.assign(recording, { active: true, state: 'recording' });
    if (url === '/api/recording/stop') Object.assign(recording, { active: false, state: 'idle' });
    await route.fulfill({ json: { ok: true, robot_motion: motion, recording, playback } });
  });
  return calls;
}
