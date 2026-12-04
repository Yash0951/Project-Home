import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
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

    const speed = ringIndex === 0 ? 310 : ringIndex === 1 ? 375 : 430;
    const gravity = ringIndex === 0 ? 75 : ringIndex === 1 ? 115 : 145;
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

  for (let i = 0; i < 10; i++) {
    const next = (i + 1) % 10;
    makeShard([CENTER, innerRing[i], innerRing[next]], 0, i);
    makeShard([innerRing[i], midRing[i], midRing[next], innerRing[next]], 1, i);

    const outerPts: Point[] = [midRing[i], OUTER_RAYS[i]];
    if (SECTOR_CORNERS[i]) outerPts.push(SECTOR_CORNERS[i]);
    outerPts.push(OUTER_RAYS[next], midRing[next]);
    makeShard(outerPts, 2, i);
  }

  for (let i = 0; i < 10; i++) {
    const p1 = innerRing[i];
    const p2 = midRing[i];
    const p3 = OUTER_RAYS[i];
    cracks.push({
      id: i,
      d: `M ${CENTER.x} ${CENTER.y} L ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y}`,
      delay: (i % 4) * 0.016,
      width: 0.34,
    });
  }
  for (let i = 0; i < 10; i++) {
    const next = (i + 1) % 10;
    const midKink = lerpPoint(innerRing[i], innerRing[next], 0.5, i % 2 ? 1.2 : -1.2, -1.1);
    cracks.push({
      id: 10 + i,
      d: `M ${innerRing[i].x} ${innerRing[i].y} L ${midKink.x} ${midKink.y} L ${innerRing[next].x} ${innerRing[next].y}`,
      delay: 0.07 + (i % 3) * 0.018,
      width: 0.28,
    });
  }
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
      delay: 0.12 + (i % 4) * 0.018,
      width: 0.24,
    });
  }

  return { shards, cracks };
}

const { shards: GLASS_SHARDS, cracks: CRACK_LINES } = buildShatterGeometry();

export default function EntryGate({ onUnlock, onComplete }: EntryGateProps) {
  const [dateInput, setDateInput] = useState('');
  const [showError, setShowError] = useState(false);
  const [shattering, setShattering] = useState(false);
  const [isPublicMode, setIsPublicMode] = useState(() => isPublicAnniversaryMode());

  const cardRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const shatterRootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const shardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (isPublicMode) return;
    const id = window.setInterval(() => {
      if (isPublicAnniversaryMode()) {
        setIsPublicMode(true);
      }
    }, 30_000);
    return () => window.clearInterval(id);
  }, [isPublicMode]);

  // Smooth GSAP entrance for the Entry Gate card
  useEffect(() => {
    if (!cardRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 18, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: 'power3.out' }
      );
    });
    return () => ctx.revert();
  }, []);

  // Unified GSAP timeline for the 30-crack-line + 30-shard Glass Shatter sequence
  useEffect(() => {
    if (!shattering) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          onComplete();
        },
      });

      // Micro-jolt & dissolve the underlying gate card right as cracks finish propagating
      if (surfaceRef.current) {
        tl.to(
          surfaceRef.current,
          { scale: 0.985, duration: 0.14, ease: 'power2.out' },
          0
        ).to(
          surfaceRef.current,
          { scale: 1.03, opacity: 0, duration: 0.28, ease: 'power2.inOut' },
          0.18
        );
      }

      // Depth backdrop behind shards
      if (backdropRef.current) {
        tl.fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 0.78, duration: 0.22, ease: 'power2.out' },
          0
        ).to(
          backdropRef.current,
          { opacity: 0, duration: 1.35, ease: 'power3.out' },
          0.35
        );
      }

      // Impact shockwave flash
      if (flashRef.current) {
        tl.fromTo(
          flashRef.current,
          { opacity: 0.95, scale: 0.15, force3D: true },
          { opacity: 0, scale: 2.25, duration: 0.6, ease: 'power3.out', force3D: true },
          0
        );
      }

      // Animate all 30 SVG crack lines via strokeDashoffset
      if (svgRef.current) {
        const paths = svgRef.current.querySelectorAll('path');
        paths.forEach((p) => {
          const len = p.getTotalLength();
          const crackDelay = Number(p.getAttribute('data-delay') || 0);
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
          tl.to(
            p,
            { strokeDashoffset: 0, duration: 0.24, ease: 'power2.out' },
            crackDelay
          );
        });
        tl.to(
          svgRef.current,
          { opacity: 0, duration: 0.5, ease: 'power2.out' },
          0.42
        );
      }

      // Blast all 30 interlocking glass shards in 3D
      shardRefs.current.forEach((el, idx) => {
        const spec = GLASS_SHARDS[idx];
        if (!el || !spec) return;
        tl.fromTo(
          el,
          {
            x: 0,
            y: 0,
            rotation: 0,
            rotationX: 0,
            rotationY: 0,
            scale: 1,
            opacity: 1,
            transformPerspective: 1000,
            force3D: true,
          },
          {
            x: spec.dx,
            y: spec.dy,
            rotation: spec.rotate,
            rotationX: spec.rotateX,
            rotationY: spec.rotateY,
            scale: 0.78,
            opacity: 0,
            duration: spec.duration,
            ease: 'power4.out',
            force3D: true,
          },
          spec.delay
        );
      });
    }, shatterRootRef);

    return () => ctx.revert();
  }, [shattering, onComplete]);

  const gateCopy = isPublicMode ? ENTRY_GATE_PUBLIC : ENTRY_GATE_LOCKED;

  const triggerShake = () => {
    if (!cardRef.current) return;
    gsap.fromTo(
      cardRef.current,
      { x: -10 },
      {
        x: 0,
        duration: 0.45,
        ease: 'elastic.out(1.2, 0.3)',
        clearProps: 'x',
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (shattering) return;

    if (isValidSpecialDate(dateInput)) {
      setShowError(false);
      setShattering(true);
      onUnlock();
    } else {
      setShowError(true);
      triggerShake();
    }
  };

  return (
    <div
      ref={shatterRootRef}
      className={`fixed inset-0 z-50 overflow-hidden perspective-1000 ${
        shattering ? 'pointer-events-none' : ''
      }`}
    >
      {/* Entry Gate surface */}
      <div
        ref={surfaceRef}
        className="absolute inset-0 stationery-grid flex items-center justify-center p-4"
      >
        <div
          ref={cardRef}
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

            {showError && (
              <p className="font-[IBM_Plex_Mono] text-xs text-[#9E475B] text-center tracking-wide">
                {gateCopy.errorLabel}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 px-5 bg-[#9E475B] hover:bg-[#7A3B4B] active:scale-[0.985] text-[#FFFDFB] font-[IBM_Plex_Mono] text-xs tracking-[0.16em] uppercase rounded-sm transition-all shadow-sm"
            >
              {gateCopy.submitLabel}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-dashed border-[#D8A7B1]/60 flex items-center justify-between font-[IBM_Plex_Mono] text-[10px] tracking-widest text-[#7A3B4B]/70 uppercase">
            <span>Vol. 01</span>
            <span>{gateCopy.footerStamp}</span>
          </div>
        </div>
      </div>

      {/* Intense 30-Crack GSAP Glass Shatter Sequence */}
      {shattering && (
        <div className="absolute inset-0">
          <div ref={backdropRef} className="absolute inset-0 bg-[#1B1014]" />

          <div
            ref={flashRef}
            className="absolute inset-0 z-30 bg-[radial-gradient(circle_at_center,rgba(255,253,251,0.95)_0%,rgba(244,203,212,0.55)_28%,transparent_66%)]"
          />

          <svg
            ref={svgRef}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full z-20 pointer-events-none"
          >
            {CRACK_LINES.map((crack) => (
              <g key={crack.id}>
                <path
                  d={crack.d}
                  data-delay={crack.delay}
                  fill="none"
                  stroke="#2E1F24"
                  strokeWidth={crack.width * 1.45}
                  strokeOpacity={0.62}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={crack.d}
                  data-delay={crack.delay}
                  fill="none"
                  stroke="#FFFDFB"
                  strokeWidth={crack.width * 0.75}
                  strokeOpacity={0.96}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ))}
          </svg>

          {GLASS_SHARDS.map((shard, idx) => (
            <div
              key={shard.id}
              ref={(el) => {
                shardRefs.current[idx] = el;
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
