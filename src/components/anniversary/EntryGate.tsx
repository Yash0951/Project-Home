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

interface ShardSpec {
  id: number;
  clipPath: string;
  dx: number;
  dy: number;
  rotate: number;
  rotateX: number;
  rotateY: number;
  delay: number;
  sheenAngle: number;
}

// 16 interlocking shards radiating from center so the glass fracture & fly-away is crisp and unmistakable
const GLASS_SHARDS: ShardSpec[] = [
  { id: 0, clipPath: 'polygon(0% 0%, 28% 0%, 34% 28%, 0% 24%)', dx: -260, dy: -260, rotate: -34, rotateX: 22, rotateY: -18, delay: 0.08, sheenAngle: 125 },
  { id: 1, clipPath: 'polygon(28% 0%, 54% 0%, 49% 25%, 34% 28%)', dx: -70, dy: -310, rotate: -16, rotateX: 28, rotateY: 10, delay: 0.06, sheenAngle: 145 },
  { id: 2, clipPath: 'polygon(54% 0%, 78% 0%, 67% 29%, 49% 25%)', dx: 95, dy: -300, rotate: 20, rotateX: -24, rotateY: 14, delay: 0.07, sheenAngle: 40 },
  { id: 3, clipPath: 'polygon(78% 0%, 100% 0%, 100% 28%, 67% 29%)', dx: 280, dy: -240, rotate: 36, rotateX: 18, rotateY: 22, delay: 0.09, sheenAngle: 55 },
  { id: 4, clipPath: 'polygon(0% 24%, 34% 28%, 27% 54%, 0% 56%)', dx: -320, dy: -30, rotate: -38, rotateX: -14, rotateY: -26, delay: 0.05, sheenAngle: 110 },
  { id: 5, clipPath: 'polygon(34% 28%, 49% 25%, 51% 50%, 27% 54%)', dx: -160, dy: -110, rotate: -22, rotateX: 30, rotateY: -20, delay: 0.03, sheenAngle: 135 },
  { id: 6, clipPath: 'polygon(49% 25%, 67% 29%, 72% 52%, 51% 50%)', dx: 155, dy: -120, rotate: 24, rotateX: -26, rotateY: 22, delay: 0.03, sheenAngle: 35 },
  { id: 7, clipPath: 'polygon(67% 29%, 100% 28%, 100% 57%, 72% 52%)', dx: 330, dy: 25, rotate: 38, rotateX: 16, rotateY: 28, delay: 0.06, sheenAngle: 65 },
  { id: 8, clipPath: 'polygon(0% 56%, 27% 54%, 32% 78%, 0% 82%)', dx: -300, dy: 140, rotate: -32, rotateX: -22, rotateY: -18, delay: 0.07, sheenAngle: 155 },
  { id: 9, clipPath: 'polygon(27% 54%, 51% 50%, 48% 76%, 32% 78%)', dx: -135, dy: 165, rotate: 19, rotateX: 25, rotateY: -15, delay: 0.04, sheenAngle: 140 },
  { id: 10, clipPath: 'polygon(51% 50%, 72% 52%, 69% 77%, 48% 76%)', dx: 140, dy: 170, rotate: -21, rotateX: -25, rotateY: 18, delay: 0.04, sheenAngle: 45 },
  { id: 11, clipPath: 'polygon(72% 52%, 100% 57%, 100% 83%, 69% 77%)', dx: 310, dy: 150, rotate: 34, rotateX: 20, rotateY: 24, delay: 0.08, sheenAngle: 75 },
  { id: 12, clipPath: 'polygon(0% 82%, 32% 78%, 25% 100%, 0% 100%)', dx: -240, dy: 290, rotate: -28, rotateX: -20, rotateY: -14, delay: 0.09, sheenAngle: 160 },
  { id: 13, clipPath: 'polygon(32% 78%, 48% 76%, 53% 100%, 25% 100%)', dx: -65, dy: 320, rotate: 17, rotateX: -26, rotateY: 12, delay: 0.07, sheenAngle: 130 },
  { id: 14, clipPath: 'polygon(48% 76%, 69% 77%, 77% 100%, 53% 100%)', dx: 85, dy: 320, rotate: -19, rotateX: 24, rotateY: -12, delay: 0.07, sheenAngle: 50 },
  { id: 15, clipPath: 'polygon(69% 77%, 100% 83%, 100% 100%, 77% 100%)', dx: 260, dy: 290, rotate: 31, rotateX: -20, rotateY: 20, delay: 0.1, sheenAngle: 30 },
];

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
      }, 1150);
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
      {/* Pre-shatter solid gate surface (also cracks & recedes on shatter) */}
      {!shattering && (
        <div className="absolute inset-0 stationery-grid flex items-center justify-center p-4">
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
            {/* Masking tape piece at top */}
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
        </div>
      )}

      {/* Dramatic Glass Shatter Sequence */}
      {shattering && (
        <div className="absolute inset-0">
          {/* Contrast backdrop that briefly deepens so shards pop clearly, then fades smoothly */}
          <motion.div
            initial={{ opacity: 0.72 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 bg-[#2E1F24]"
          />

          {/* Radial impact flash */}
          <motion.div
            initial={{ opacity: 0.85, scale: 0.3 }}
            animate={{ opacity: 0, scale: 1.9 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,253,251,0.95)_0%,rgba(244,203,212,0.5)_35%,transparent_70%)]"
          />

          {/* Crisp SVG fracture web that appears briefly right as the glass cracks */}
          <motion.svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            initial={{ opacity: 0.95 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.48, delay: 0.08, ease: 'easeOut' }}
            className="absolute inset-0 w-full h-full z-20 pointer-events-none"
          >
            <g stroke="#FFFDFB" strokeWidth="0.35" strokeOpacity="0.95" fill="none">
              <path d="M50 50 L28 0 M50 50 L54 0 M50 50 L78 0 M50 50 L100 28 M50 50 L100 57 M50 50 L100 83 M50 50 L77 100 M50 50 L53 100 M50 50 L25 100 M50 50 L0 82 M50 50 L0 56 M50 50 L0 24" />
              <path d="M34 28 L49 25 L67 29 L72 52 L69 77 L48 76 L32 78 L27 54 Z" stroke="#9E475B" strokeOpacity="0.65" />
            </g>
          </motion.svg>

          {/* 16 Flying Frosted Blush Glass Shards */}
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
                scale: 0.82,
                opacity: 0,
              }}
              transition={{
                duration: 0.95,
                delay: shard.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                clipPath: shard.clipPath,
                willChange: 'transform, opacity',
                filter: 'drop-shadow(0 10px 18px rgba(46, 31, 36, 0.28))',
              }}
              className="absolute inset-0 z-10"
            >
              <div
                className="w-full h-full stationery-grid"
                style={{
                  backgroundImage: `linear-gradient(${shard.sheenAngle}deg, rgba(255,253,251,0.88) 0%, rgba(244,203,212,0.58) 46%, rgba(158,71,91,0.34) 100%)`,
                  boxShadow: 'inset 0 0 0 1.5px rgba(255, 253, 251, 0.85)',
                }}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
