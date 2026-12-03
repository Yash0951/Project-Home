import { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { FLASHLIGHT_GAME } from '../../data/anniversary';

interface FlashlightGameProps {
  onDarkZoneChange: (isDark: boolean) => void;
  onOpenVoiceNote: () => void;
}

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  rotate: number;
  color: string;
  size: number;
}

const CONFETTI_COLORS = ['#9E475B', '#F4CBD4', '#D8A7B1', '#B85D70', '#FFFDFB'];

export default function FlashlightGame({
  onDarkZoneChange,
  onOpenVoiceNote,
}: FlashlightGameProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const arenaRef = useRef<HTMLDivElement>(null);
  const yesBtnRef = useRef<HTMLButtonElement>(null);
  const lastDodgeTimeRef = useRef<number>(0);

  const [torchPos, setTorchPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hasMovedTorch, setHasMovedTorch] = useState(false);

  const [dodgeCount, setDodgeCount] = useState(0);
  const [yesPos, setYesPos] = useState<{ x: number; y: number }>({ x: 180, y: 80 });
  const [yesPosReady, setYesPosReady] = useState(false);
  const [noToast, setNoToast] = useState<string | null>(null);
  const [noToastIdx, setNoToastIdx] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);

  // Scroll-linked smooth fade in/out for pitch-black darkness (zero sudden jumps)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 75,
    damping: 22,
    restDelta: 0.001,
  });

  // Fades smoothly in as the game approaches viewport center, and smoothly out toward Closing Letter
  const darknessOpacity = useTransform(smoothScroll, [0.06, 0.3, 0.72, 0.94], [0, 1, 1, 0]);

  useMotionValueEvent(darknessOpacity, 'change', (latest) => {
    onDarkZoneChange(!unlocked && latest > 0.45);
  });

  useEffect(() => {
    if (unlocked) {
      onDarkZoneChange(false);
    }
  }, [unlocked, onDarkZoneChange]);

  // Initialize torch near the center-top of the section and center Yes button cleanly
  useEffect(() => {
    const syncLayout = () => {
      if (sectionRef.current && !hasMovedTorch) {
        const w = sectionRef.current.offsetWidth;
        const h = sectionRef.current.offsetHeight;
        setTorchPos({ x: w / 2, y: h * 0.44 });
      }
      if (arenaRef.current && !yesPosReady) {
        const aw = arenaRef.current.clientWidth;
        const ah = arenaRef.current.clientHeight;
        setYesPos({
          x: Math.min(aw - 104, Math.max(16, aw / 2 + 16)),
          y: Math.max(16, ah / 2 - 20),
        });
        setYesPosReady(true);
      }
    };
    syncLayout();
    window.addEventListener('resize', syncLayout);
    return () => window.removeEventListener('resize', syncLayout);
  }, [hasMovedTorch, yesPosReady]);

  const updateTorchFromClient = useCallback((clientX: number, clientY: number) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    setHasMovedTorch(true);
    setTorchPos({
      x: clientX - rect.left,
      y: clientY - rect.top,
    });
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    updateTorchFromClient(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    updateTorchFromClient(e.clientX, e.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    const t = e.touches[0];
    if (t) updateTorchFromClient(t.clientX, t.clientY);
  };

  const moveYesSafely = useCallback(() => {
    const arena = arenaRef.current;
    const btn = yesBtnRef.current;
    if (!arena) return;

    const arenaWidth = arena.clientWidth;
    const arenaHeight = arena.clientHeight;
    const btnW = btn ? btn.offsetWidth : 88;
    const btnH = btn ? btn.offsetHeight : 42;
    const pad = 16;

    const maxX = Math.max(pad, arenaWidth - btnW - pad);
    const maxY = Math.max(pad, arenaHeight - btnH - pad);
    const noCenterX = arenaWidth / 2 - 60;
    const noCenterY = arenaHeight / 2;

    let nextX = pad + Math.random() * (maxX - pad);
    let nextY = pad + Math.random() * (maxY - pad);

    for (let attempt = 0; attempt < 10; attempt++) {
      const candX = pad + Math.random() * (maxX - pad);
      const candY = pad + Math.random() * (maxY - pad);
      const farFromNo = Math.hypot(candX + btnW / 2 - noCenterX, candY + btnH / 2 - noCenterY) > 95;
      const farFromPrev = Math.hypot(candX - yesPos.x, candY - yesPos.y) > 70;
      if (farFromNo && farFromPrev) {
        nextX = candX;
        nextY = candY;
        break;
      }
    }

    setYesPos({ x: nextX, y: nextY });
  }, [yesPos]);

  const triggerDodge = useCallback(() => {
    const now = performance.now();
    if (now - lastDodgeTimeRef.current < 160) return;
    if (dodgeCount >= FLASHLIGHT_GAME.maxDodges || unlocked) return;

    lastDodgeTimeRef.current = now;
    setDodgeCount((prev) => prev + 1);
    moveYesSafely();
  }, [dodgeCount, unlocked, moveYesSafely]);

  const handleYesPointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && dodgeCount < FLASHLIGHT_GAME.maxDodges) {
      triggerDodge();
    }
  };

  const handleYesPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' && dodgeCount < FLASHLIGHT_GAME.maxDodges) {
      e.preventDefault();
      e.stopPropagation();
      triggerDodge();
    }
  };

  const handleYesClick = () => {
    if (dodgeCount < FLASHLIGHT_GAME.maxDodges) {
      triggerDodge();
      return;
    }

    if (unlocked) return;
    setUnlocked(true);
    setNoToast(null);

    const pieces: ConfettiPiece[] = Array.from({ length: 36 }).map((_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 340,
      y: -90 - Math.random() * 210,
      rotate: (Math.random() - 0.5) * 540,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      size: 6 + Math.floor(Math.random() * 6),
    }));
    setConfetti(pieces);
  };

  const handleNoClick = () => {
    const msg = FLASHLIGHT_GAME.noToasts[noToastIdx % FLASHLIGHT_GAME.noToasts.length];
    setNoToast(msg);
    setNoToastIdx((prev) => prev + 1);
  };

  // Funny Hinglish hint ONLY on the final 3 dodges (tries 10, 11, 12)
  const finalDodgeMessage =
    !unlocked && dodgeCount >= 10 && dodgeCount <= 12
      ? FLASHLIGHT_GAME.finalThreeDodgeMessages[dodgeCount]
      : null;

  return (
    <section
      id="flashlight-game"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onTouchMove={handleTouchMove}
      className="relative min-h-[95vh] py-20 sm:py-28 px-4 sm:px-6 flex items-center justify-center overflow-hidden"
    >
      {/* Full-viewport GPU-composited Pitch-Black Darkness Veil driven smoothly by scroll */}
      <motion.div
        aria-hidden="true"
        style={{
          opacity: unlocked ? 0 : darknessOpacity,
          willChange: 'opacity',
        }}
        className="fixed inset-0 z-[15] bg-[#030203] pointer-events-none transition-opacity duration-700"
      />

      {/* Main Interactive Card Container */}
      <div className="relative z-20 w-full max-w-lg mx-auto">
        <div className="relative ruled-paper rounded-sm border border-[#D8A7B1]/75 shadow-2xl p-6 sm:p-10 overflow-hidden">
          <div className="masking-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-24 h-5 -rotate-1" />

          <p className="font-[IBM_Plex_Mono] text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#9E475B] text-center mb-3">
            {unlocked ? FLASHLIGHT_GAME.unlockedBadge : FLASHLIGHT_GAME.eyebrow}
          </p>

          <h2 className="font-[Cormorant_Garamond] text-4xl sm:text-5xl font-semibold text-[#2E1F24] text-center mb-2">
            {FLASHLIGHT_GAME.question}
          </h2>

          <p className="font-[Caveat] text-xl text-[#5C434B] text-center mb-6">
            {unlocked ? FLASHLIGHT_GAME.unlockedMessage : FLASHLIGHT_GAME.subNote}
          </p>

          {!unlocked ? (
            <>
              {/* Playfield Arena for No (default) + Dodging Yes (NO glow hint) */}
              <div
                ref={arenaRef}
                className="relative h-48 sm:h-52 w-full rounded-sm border border-dashed border-[#D8A7B1]/70 bg-[#FBF2F3]/50 touch-none"
              >
                {/* Default No button */}
                <button
                  type="button"
                  onClick={handleNoClick}
                  style={{ left: 'calc(50% - 104px)', top: 'calc(50% - 20px)' }}
                  className="absolute w-[88px] h-[40px] rounded-sm bg-[#FFFDFB] border border-[#D8A7B1] text-[#4A353C] font-[IBM_Plex_Mono] text-xs tracking-widest uppercase hover:border-[#9E475B] transition-colors flex items-center justify-center"
                >
                  {FLASHLIGHT_GAME.noButtonText}
                </button>

                {/* Yes button: plain styling, zero glow hint, dodges 12 times */}
                <motion.button
                  ref={yesBtnRef}
                  type="button"
                  onPointerEnter={handleYesPointerEnter}
                  onPointerDown={handleYesPointerDown}
                  onClick={handleYesClick}
                  initial={false}
                  animate={{ left: yesPos.x, top: yesPos.y }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  className="absolute w-[88px] h-[40px] rounded-sm bg-[#9E475B] text-[#FFFDFB] font-[IBM_Plex_Mono] text-xs tracking-widest uppercase transition-colors hover:bg-[#7A3B4B] flex items-center justify-center"
                >
                  {FLASHLIGHT_GAME.yesButtonText}
                </motion.button>
              </div>

              {/* Message slot: No toast OR final 3 dodges message */}
              <div className="min-h-[44px] mt-4 flex items-center justify-center text-center">
                <AnimatePresence mode="wait">
                  {finalDodgeMessage ? (
                    <motion.p
                      key={`dodge-${dodgeCount}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="font-[Caveat] text-xl text-[#9E475B]"
                    >
                      {finalDodgeMessage}
                    </motion.p>
                  ) : noToast ? (
                    <motion.p
                      key={noToast}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="font-[Caveat] text-xl text-[#7A3B4B]"
                    >
                      {noToast}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </div>
            </>
          ) : (
            /* Unlocked State: Confetti + Cassette / Voice Note Button */
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="relative py-6 flex flex-col items-center justify-center"
            >
              {/* Confetti burst */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
                {confetti.map((piece) => (
                  <motion.span
                    key={piece.id}
                    initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                    animate={{
                      x: piece.x,
                      y: [0, piece.y, piece.y + 220],
                      rotate: piece.rotate,
                      opacity: [1, 1, 0],
                    }}
                    transition={{ duration: 1.8, ease: 'easeOut' }}
                    style={{
                      width: piece.size,
                      height: piece.size * 0.65,
                      backgroundColor: piece.color,
                    }}
                    className="absolute rounded-[1px]"
                  />
                ))}
              </div>

              {/* Tactile Cassette Voice Note Button */}
              <motion.button
                type="button"
                onClick={onOpenVoiceNote}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="group relative w-full max-w-xs bg-[#2E1F24] text-[#FFFDFB] p-4 rounded-sm border border-[#7A3B4B] shadow-lg transition-transform"
              >
                <div className="flex items-center justify-between border-b border-white/15 pb-2 mb-3">
                  <span className="font-[IBM_Plex_Mono] text-[10px] tracking-[0.2em] text-[#F4CBD4]">
                    SIDE A · SHAYARI
                  </span>
                  <span className="font-[IBM_Plex_Mono] text-[10px] text-[#D8A7B1]">
                    90 MIN
                  </span>
                </div>

                {/* Cassette reels */}
                <div className="flex items-center justify-center gap-6 py-2 bg-[#FFFDFB]/10 rounded-[2px] mb-3">
                  <span className="w-6 h-6 rounded-full border-2 border-dashed border-[#F4CBD4]/70" />
                  <span className="w-10 h-3 rounded-sm bg-[#030203]/60 border border-white/10" />
                  <span className="w-6 h-6 rounded-full border-2 border-dashed border-[#F4CBD4]/70" />
                </div>

                <div className="flex items-center justify-center gap-2 font-[IBM_Plex_Mono] text-xs tracking-[0.18em] uppercase text-[#FFFDFB]">
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-[#F4CBD4]">
                    <polygon points="6 4 20 12 6 20 6 4" />
                  </svg>
                  <span>{FLASHLIGHT_GAME.playVoiceNoteLabel}</span>
                </div>
              </motion.button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Pure Pitch-Black Flashlight Mask Overlay (~160px torch radius) fading smoothly with scroll */}
      {!unlocked && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 z-30 pointer-events-none"
          style={{
            opacity: darknessOpacity,
            willChange: 'opacity',
            background: `radial-gradient(circle 160px at ${torchPos.x}px ${torchPos.y}px, rgba(255, 248, 240, 0.04) 0%, rgba(3, 2, 3, 0.35) 58%, rgba(3, 2, 3, 0.992) 92%, #030203 100%)`,
          }}
        />
      )}
    </section>
  );
}
