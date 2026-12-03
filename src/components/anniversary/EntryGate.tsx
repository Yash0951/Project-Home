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
  delay: number;
}

// 12 interlocking triangular/polygonal shards covering the full viewport (0%..100%)
const GLASS_SHARDS: ShardSpec[] = [
  { id: 0, clipPath: 'polygon(0% 0%, 34% 0%, 22% 38%, 0% 28%)', dx: -180, dy: -220, rotate: -26, delay: 0.04 },
  { id: 1, clipPath: 'polygon(34% 0%, 68% 0%, 52% 32%, 22% 38%)', dx: -40, dy: -260, rotate: 18, delay: 0.02 },
  { id: 2, clipPath: 'polygon(68% 0%, 100% 0%, 100% 34%, 52% 32%)', dx: 210, dy: -210, rotate: 30, delay: 0.05 },
  { id: 3, clipPath: 'polygon(0% 28%, 22% 38%, 30% 66%, 0% 68%)', dx: -250, dy: -20, rotate: -34, delay: 0.03 },
  { id: 4, clipPath: 'polygon(22% 38%, 52% 32%, 48% 58%, 30% 66%)', dx: -110, dy: -80, rotate: -19, delay: 0.0 },
  { id: 5, clipPath: 'polygon(52% 32%, 100% 34%, 76% 62%, 48% 58%)', dx: 150, dy: -50, rotate: 24, delay: 0.01 },
  { id: 6, clipPath: 'polygon(100% 34%, 100% 72%, 76% 62%)', dx: 260, dy: 40, rotate: 35, delay: 0.06 },
  { id: 7, clipPath: 'polygon(0% 68%, 30% 66%, 24% 100%, 0% 100%)', dx: -210, dy: 220, rotate: -28, delay: 0.05 },
  { id: 8, clipPath: 'polygon(30% 66%, 48% 58%, 56% 100%, 24% 100%)', dx: -60, dy: 250, rotate: 21, delay: 0.02 },
  { id: 9, clipPath: 'polygon(48% 58%, 76% 62%, 80% 100%, 56% 100%)', dx: 90, dy: 260, rotate: -22, delay: 0.03 },
  { id: 10, clipPath: 'polygon(76% 62%, 100% 72%, 100% 100%, 80% 100%)', dx: 230, dy: 230, rotate: 32, delay: 0.06 },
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
      }, 950);
    } else {
      setShowError(true);
      setErrorCount((prev) => prev + 1);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 overflow-hidden ${
        shattering ? 'pointer-events-none' : ''
      }`}
    >
      {/* Pre-shatter solid gate surface */}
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

      {/* Glass Shatter shards layer */}
      {shattering && (
        <div className="absolute inset-0">
          {/* Brief fracture flash */}
          <motion.div
            initial={{ opacity: 0.45 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 bg-[#FFFDFB]"
          />

          {GLASS_SHARDS.map((shard) => (
            <motion.div
              key={shard.id}
              initial={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
              animate={{
                x: shard.dx,
                y: shard.dy,
                rotate: shard.rotate,
                scale: 0.86,
                opacity: 0,
              }}
              transition={{
                duration: 0.82,
                delay: shard.delay,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ clipPath: shard.clipPath }}
              className="absolute inset-0 stationery-grid border border-[#D8A7B1]/50 shadow-2xl"
            >
              {/* Subtle glass sheen + fracture tint */}
              <div
                className="w-full h-full"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(255,253,251,0.55) 0%, rgba(244,203,212,0.28) 50%, rgba(158,71,91,0.12) 100%)',
                }}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
