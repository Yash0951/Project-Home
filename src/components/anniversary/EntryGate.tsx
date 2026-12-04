import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ENTRY_GATE_LOCKED,
  ENTRY_GATE_PUBLIC,
  isPublicAnniversaryMode,
  isValidSpecialDate,
} from '../../data/anniversary';

interface EntryGateProps {
  onUnlock: () => void;
  onComplete: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface ShardSpec {
  id: number;
  clipPath: string;
  dx: number;
  dy: number;
  rotate: number;
  rotateX: number;
  rotateY: number;
  delay: number;
  duration: number;
  sheenAngle: number;
}

interface CrackLine {
  id: number;
  d: string;
  delay: number;
  width: number;
}

// 10 perimeter endpoints around [0, 100] x [0, 100] with corner indices mapped cleanly
const OUTER_RAYS: Point[] = [
  { x: 50, y: 0 },
  { x: 83, y: 0 },
  { x: 100, y: 27 },
  { x: 100, y: 69 },
  { x: 80, y: 100 },
  { x: 48, y: 100 },
  { x: 16, y: 100 },
  { x: 0, y: 72 },
  { x: 0, y: 30 },
  { x: 20, y: 0 },
];

// Corners inserted between ray i and ray (i + 1) % 10
const SECTOR_CORNERS: Record<number, Point> = {
  1: { x: 100, y: 0 },
  3: { x: 100, y: 100 },
  6: { x: 0, y: 100 },
  8: { x: 0, y: 0 },
};

const CENTER: Point = { x: 50, y: 50 };

function lerpPoint(a: Point, b: Point, t: number, kinkX = 0, kinkY = 0): Point {
  return {
    x: Number((a.x + (b.x - a.x) * t + kinkX).toFixed(2)),
    y: Number((a.y + (b.y - a.y) * t + kinkY).toFixed(2)),
  };
}

function toClipPolygon(pts: Point[]): string {
  return `polygon(${pts.map((p) => `${p.x}% ${p.y}%`).join(', ')})`;
}

function centroid(pts: Point[]): Point {
  const sum = pts.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 });
  return { x: sum.x / pts.length, y: sum.y / pts.length };
}

function buildShatterGeometry(): { shards: ShardSpec[]; cracks: CrackLine[] } {
  const innerRing: Point[] = [];
  const midRing: Point[] = [];

  for (let i = 0; i < OUTER_RAYS.length; i++) {
    const out = OUTER_RAYS[i];
    const kinkA = i % 2 === 0 ? 2.2 : -2.1;
    const kinkB = i % 3 === 0 ? -2.6 : 2.3;
    innerRing.push(lerpPoint(CENTER, out, 0.23 + (i % 3) * 0.025, kinkA, -kinkB * 0.7));
    midRing.push(lerpPoint(CENTER, out, 0.54 + ((i + 1) % 3) * 0.03, -kinkB, kinkA));
  }

  const shards: ShardSpec[] = [];
  const cracks: CrackLine[] = [];
  let shardId = 0;

  const makeShard = (pts: Point[], ringIndex: number, sectorIndex: number) => {
    const c = centroid(pts);
    const vx = c.x - CENTER.x;
    const vy = c.y - CENTER.y;
    const len = Math.max(1, Math.hypot(vx, vy));
    const nx = vx / len;
    const ny = vy / len;

    // Inner shards blast earlier & faster; outer shards follow smoothly with subtle gravity
    const speed = ringIndex === 0 ? 310 : ringIndex === 1 ? 370 : 420;
    const gravity = ringIndex === 0 ? 75 : ringIndex === 1 ? 110 : 140;
    const sign = (sectorIndex + ringIndex) % 2 === 0 ? 1 : -1;

    shards.push({
      id: shardId++,
      clipPath: toClipPolygon(pts),
      dx: Math.round(nx * speed + sign * 24),
      dy: Math.round(ny * speed + gravity),
      rotate: sign * (16 + ((sectorIndex * 7 + ringIndex * 11) % 28)),
      rotateX: (ringIndex % 2 === 0 ? 1 : -1) * (18 + (sectorIndex % 16)),
      rotateY: sign * (16 + (sectorIndex % 18)),
      delay: 0.24 + ringIndex * 0.065 + (sectorIndex % 3) * 0.025,
      duration: 1.35 + ringIndex * 0.12,
      sheenAngle: (sectorIndex * 36 + ringIndex * 45) % 360,
    });
  };

  // 30 interlocking glass shards: 10 inner wedges + 10 mid quads + 10 outer edge polygons
  for (let i = 0; i < 10; i++) {
    const next = (i + 1) % 10;
    makeShard([CENTER, innerRing[i], innerRing[next]], 0, i);
    makeShard([innerRing[i], midRing[i], midRing[next], innerRing[next]], 1, i);

    const outerPts: Point[] = [midRing[i], OUTER_RAYS[i]];
    if (SECTOR_CORNERS[i]) outerPts.push(SECTOR_CORNERS[i]);
    outerPts.push(OUTER_RAYS[next], midRing[next]);
    makeShard(outerPts, 2, i);
  }

  // 30 realistic crack lines:
  // 1-10: Primary jagged radial fractures from center to perimeter
  for (let i = 0; i < 10; i++) {
    const p1 = innerRing[i];
    const p2 = midRing[i];
    const p3 = OUTER_RAYS[i];
    cracks.push({
      id: i,
      d: `M ${CENTER.x} ${CENTER.y} L ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y}`,
      delay: (i % 4) * 0.018,
      width: 0.34,
    });
  }
  // 11-20: Inner concentric stress ring cracks
  for (let i = 0; i < 10; i++) {
    const next = (i + 1) % 10;
    const midKink = lerpPoint(innerRing[i], innerRing[next], 0.5, i % 2 ? 1.2 : -1.2, -1.1);
    cracks.push({
      id: 10 + i,
      d: `M ${innerRing[i].x} ${innerRing[i].y} L ${midKink.x} ${midKink.y} L ${innerRing[next].x} ${innerRing[next].y}`,
      delay: 0.08 + (i % 3) * 0.02,
      width: 0.28,
    });
  }
  // 21-30: Outer concentric + secondary branching hairline fractures
  for (let i = 0; i < 10; i++) {
    const next = (i + 1) % 10;
    const branchStart = midRing[i];
    const branchEnd =
      i % 2 === 0
        ? midRing[next]
        : lerpPoint(midRing[i], OUTER_RAYS[next], 0.72, -1.5, 1.8);
    cracks.push({
      id: 20 + i,
      d: `M ${branchStart.x} ${branchStart.y} L ${branchEnd.x} ${branchEnd.y}`,
      delay: 0.13 + (i % 4) * 0.02,
      width: 0.24,
    });
  }

  return { shards, cracks };
}

const { shards: GLASS_SHARDS, cracks: CRACK_LINES } = buildShatterGeometry();

export default function EntryGate({ onUnlock, onComplete }: EntryGateProps) {
  const [dateInput, setDateInput] = useState('');
  const [errorCount, setErrorCount] = useState(0);
  const [showError, setShowError] = useState(false);
  const [shattering, setShattering] = useState(false);
  const [isPublicMode, setIsPublicMode] = useState(() => isPublicAnniversaryMode());

  useEffect(() => {
    if (isPublicMode) return;
    const id = window.setInterval(() => {
      if (isPublicAnniversaryMode()) {
        setIsPublicMode(true);
      }
    }, 30_000);
    return () => window.clearInterval(id);
  }, [isPublicMode]);

  const gateCopy = isPublicMode ? ENTRY_GATE_PUBLIC : ENTRY_GATE_LOCKED;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (shattering) return;

    if (isValidSpecialDate(dateInput)) {
      setShowError(false);
      setShattering(true);
      onUnlock();
      window.setTimeout(() => {
        onComplete();
      }, 1950);
    } else {
      setShowError(true);
      setErrorCount((prev) => prev + 1);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 overflow-hidden perspective-1000 ${
        shattering ? 'pointer-events-none' : ''
      }`}
    >
      {/* Entry Gate card surface — stays briefly during initial crack propagation (0..260ms) then fractures away */}
      <motion.div
        animate={
          shattering
            ? { opacity: [1, 1, 0], scale: [1, 0.985, 1.03] }
            : { opacity: 1, scale: 1 }
        }
        transition={
          shattering
            ? { duration: 0.42, times: [0, 0.55, 1], ease: 'easeOut' }
            : { duration: 0.2 }
        }
        className="absolute inset-0 stationery-grid flex items-center justify-center p-4"
      >
        <motion.div
          key={errorCount}
          initial={errorCount > 0 ? { x: 0 } : { opacity: 0, y: 14 }}
          animate={
            errorCount > 0
              ? { x: [0, -10, 10, -8, 8, -4, 4, 0] }
              : { opacity: 1, y: 0 }
          }
          transition={
            errorCount > 0
              ? { duration: 0.42, ease: 'easeInOut' }
              : { duration: 0.55, ease: 'easeOut' }
          }
          className="relative w-full max-w-md ruled-paper rounded-sm border border-[#D8A7B1]/70 shadow-xl shadow-[#9E475B]/10 p-7 sm:p-10"
        >
          <div className="masking-tape absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 -rotate-1" />

          <p className="font-[IBM_Plex_Mono] text-[11px] tracking-[0.18em] uppercase text-[#7A3B4B] mb-3 text-center">
            {gateCopy.eyebrow}
          </p>

          <h1 className="font-[Cormorant_Garamond] text-3xl sm:text-4xl font-semibold text-[#2E1F24] text-center leading-tight mb-2">
            {gateCopy.prompt}
          </h1>

          <p className="font-[Caveat] text-lg text-[#5C434B] text-center mb-7">
            {gateCopy.hint}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                type={isPublicMode ? 'text' : 'password'}
                value={dateInput}
                onChange={(e) => {
                  setDateInput(e.target.value);
                  if (showError) setShowError(false);
                }}
                placeholder={gateCopy.placeholder}
                aria-label={gateCopy.prompt}
                autoFocus
                className="w-full px-4 py-3 bg-[#FBF2F3]/80 border border-[#D8A7B1] rounded-sm font-[IBM_Plex_Mono] text-sm sm:text-base text-center text-[#2E1F24] placeholder:text-[#7A3B4B]/40 focus:outline-none focus:border-[#9E475B] transition-colors"
              />
            </div>

            <AnimatePresence>
              {showError && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="font-[IBM_Plex_Mono] text-xs text-[#9E475B] text-center tracking-wide"
                >
                  {gateCopy.errorLabel}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              className="w-full py-3 px-5 bg-[#9E475B] hover:bg-[#7A3B4B] text-[#FFFDFB] font-[IBM_Plex_Mono] text-xs tracking-[0.16em] uppercase rounded-sm transition-colors shadow-sm"
            >
              {gateCopy.submitLabel}
            </motion.button>
          </form>

          <div className="mt-6 pt-4 border-t border-dashed border-[#D8A7B1]/60 flex items-center justify-between font-[IBM_Plex_Mono] text-[10px] tracking-widest text-[#7A3B4B]/70 uppercase">
            <span>Vol. 01</span>
            <span>{gateCopy.footerStamp}</span>
          </div>
        </motion.div>
      </motion.div>

      {/* Intense 30-Crack Realistic Glass Shatter Sequence */}
      {shattering && (
        <div className="absolute inset-0">
          {/* Dark depth layer behind shards so glass edges and fractures stand out sharply */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.78, 0.65, 0] }}
            transition={{ duration: 1.75, times: [0, 0.14, 0.36, 1], ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 bg-[#1B1014]"
          />

          {/* Impact shockwave flash */}
          <motion.div
            initial={{ opacity: 0.95, scale: 0.15 }}
            animate={{ opacity: 0, scale: 2.2 }}
            transition={{ duration: 0.58, ease: 'easeOut' }}
            className="absolute inset-0 z-30 bg-[radial-gradient(circle_at_center,rgba(255,253,251,0.95)_0%,rgba(244,203,212,0.55)_28%,transparent_66%)]"
          />

          {/* 30 Animated Glass Crack Lines (dark refraction shadow + white specular edge) */}
          <motion.svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            initial={{ opacity: 1 }}
            animate={{ opacity: [1, 1, 0] }}
            transition={{ duration: 0.92, times: [0, 0.45, 1], ease: 'easeOut' }}
            className="absolute inset-0 w-full h-full z-20 pointer-events-none"
          >
            {CRACK_LINES.map((crack) => (
              <g key={crack.id}>
                <motion.path
                  d={crack.d}
                  fill="none"
                  stroke="#2E1F24"
                  strokeWidth={crack.width * 1.45}
                  strokeOpacity={0.62}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.24, delay: crack.delay, ease: 'easeOut' }}
                />
                <motion.path
                  d={crack.d}
                  fill="none"
                  stroke="#FFFDFB"
                  strokeWidth={crack.width * 0.75}
                  strokeOpacity={0.96}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.24, delay: crack.delay, ease: 'easeOut' }}
                />
              </g>
            ))}
          </motion.svg>

          {/* 30 Interlocking Frosted Glass Shards */}
          {GLASS_SHARDS.map((shard) => (
            <motion.div
              key={shard.id}
              initial={{
                x: 0,
                y: 0,
                rotate: 0,
                rotateX: 0,
                rotateY: 0,
                scale: 1,
                opacity: 1,
              }}
              animate={{
                x: shard.dx,
                y: shard.dy,
                rotate: shard.rotate,
                rotateX: shard.rotateX,
                rotateY: shard.rotateY,
                scale: 0.78,
                opacity: [1, 0.95, 0],
              }}
              transition={{
                duration: shard.duration,
                delay: shard.delay,
                times: [0, 0.48, 1],
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                clipPath: shard.clipPath,
                willChange: 'transform, opacity',
              }}
              className="absolute inset-0 z-10"
            >
              <div
                className="w-full h-full stationery-grid"
                style={{
                  backgroundImage: `linear-gradient(${shard.sheenAngle}deg, rgba(255,253,251,0.92) 0%, rgba(244,203,212,0.62) 45%, rgba(158,71,91,0.34) 85%, rgba(46,31,36,0.18) 100%)`,
                  boxShadow:
                    'inset 0 0 0 1.5px rgba(255, 253, 251, 0.9), inset 0 0 18px rgba(46, 31, 36, 0.14)',
                }}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
