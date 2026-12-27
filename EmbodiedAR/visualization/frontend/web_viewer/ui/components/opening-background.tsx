import { motion, type MotionValue } from 'motion/react';

// Small fixed constellations stay near the edges; links move with their nodes.
// No particle simulation, canvas or extra 3D renderer runs behind the opening.
const clusters = [
  [[95, 240], [166, 204], [224, 263], [190, 328]],
  [[1215, 225], [1290, 270], [1350, 231], [1322, 341]],
  [[92, 563], [160, 604], [205, 556]],
  [[1224, 588], [1294, 540], [1352, 605]],
];

export function OpeningBackground({ x, y, active }: { x: MotionValue<number>; y: MotionValue<number>; active: boolean }) {
  return <div className="opening-backdrop" aria-hidden="true">
    <motion.div className="opening-atmosphere" style={{ x, y }}>
      <motion.div className="opening-halo opening-halo-left"
        animate={{ scale: active ? [1, 1.05, 1] : 1, opacity: active ? [0.65, 0.9, 0.65] : 0.7 }}
        transition={{ duration: active ? 9 : 0.4, repeat: active ? Infinity : 0, ease: 'easeInOut' }} />
      <motion.div className="opening-halo opening-halo-right"
        animate={{ scale: active ? [1.04, 1, 1.04] : 1, opacity: active ? [0.8, 0.55, 0.8] : 0.65 }}
        transition={{ duration: active ? 11 : 0.4, repeat: active ? Infinity : 0, ease: 'easeInOut' }} />
      <svg className="opening-grid" viewBox="0 0 1440 1000" preserveAspectRatio="none" fill="none">
        <g>
          {Array.from({ length: 25 }, (_, i) => {
            const bottomX = -1080 + i * 150;
            return <path key={i} d={`M${720 + (bottomX - 720) * 0.09} 460L${bottomX} 1100`} />;
          })}
          {Array.from({ length: 13 }, (_, i) => {
            const row = 460 + 640 * ((i + 1) / 13) ** 2;
            return <path key={i} d={`M-40 ${row}H1480`} />;
          })}
        </g>
      </svg>
      <svg className="opening-particles" viewBox="0 0 1440 1000" preserveAspectRatio="none" fill="none">
        {clusters.map((points, index) => <motion.g key={index} className={`opening-cluster opening-cluster-${index}`}
          animate={{ x: active ? [0, index % 2 ? -7 : 7, 0] : 0, y: active ? [0, index % 2 ? 9 : -9, 0] : 0 }}
          transition={{ duration: active ? 8 + index * 1.5 : 0.4, repeat: active ? Infinity : 0, ease: 'easeInOut' }}>
          <path d={points.map(([px, py], i) => `${i ? 'L' : 'M'}${px} ${py}`).join(' ')} />
          {points.map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={i === 1 ? 3 : 2} />)}
        </motion.g>)}
      </svg>
    </motion.div>
  </div>;
}
