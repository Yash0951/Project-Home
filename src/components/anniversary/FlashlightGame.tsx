import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FLASHLIGHT_GAME } from '../../data/anniversary';

gsap.registerPlugin(ScrollTrigger);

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
  const veilRef = useRef<HTMLDivElement>(null);
  const torchRef = useRef<HTMLDivElement>(null);
  const confettiWrapRef = useRef<HTMLDivElement>(null);

  const yesQuickXRef = useRef<gsap.QuickToFunc | null>(null);
  const yesQuickYRef = useRef<gsap.QuickToFunc | null>(null);
  const yesCurrentPosRef = useRef<{ x: number; y: number }>({ x: 180, y: 80 });
  const yesPosReadyRef = useRef(false);
  const lastDodgeTimeRef = useRef<number>(0);
  const lastDarkZoneRef = useRef<boolean>(false);
  const hasMovedTorchRef = useRef<boolean>(false);
  const torchTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const torchCurrentRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [dodgeCount, setDodgeCount] = useState(0);
  const [noToast, setNoToast] = useState<string | null>(null);
  const [noToastIdx, setNoToastIdx] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);

  const setDarkZoneSafe = useCallback(
    (nextDark: boolean) => {
      if (nextDark !== lastDarkZoneRef.current) {
        lastDarkZoneRef.current = nextDark;
        onDarkZoneChange(nextDark);
      }
    },
    [onDarkZoneChange]
  );

  // GSAP ScrollTrigger darkness veil:
  // Ends at 'bottom 45%' so Closing Letter (even on shorter mobile viewports) is 100% bright at bottom!
  useEffect(() => {
    const section = sectionRef.current;
    const veil = veilRef.current;
    const torch = torchRef.current;
    if (!section || !veil) return;

    if (unlocked) {
      gsap.to([veil, torch].filter(Boolean), {
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
      });
      setDarkZoneSafe(false);
      return;
    }

    const targets = [veil, torch].filter(Boolean);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          end: 'bottom 45%',
          scrub: 0.55,
          invalidateOnRefresh: true,
          onUpdate: () => {
            const currentOpacity = Number(gsap.getProperty(veil, 'opacity'));
            setDarkZoneSafe(currentOpacity > 0.45);
          },
          onLeave: () => setDarkZoneSafe(false),
          onLeaveBack: () => setDarkZoneSafe(false),
        },
      });

      tl.fromTo(targets, { opacity: 0 }, { opacity: 1, duration: 2.8, ease: 'none' }, 0)
        .to(targets, { opacity: 1, duration: 4.2, ease: 'none' }, 2.8)
        .to(targets, { opacity: 0, duration: 3.0, ease: 'none' }, 7.0);
    }, sectionRef);

    return () => ctx.revert();
  }, [unlocked, setDarkZoneSafe]);

  // Smooth GSAP ticker lerp for torch --torch-x / --torch-y CSS vars + quickTo for Yes button
  useEffect(() => {
    if (yesBtnRef.current) {
      yesQuickXRef.current = gsap.quickTo(yesBtnRef.current, 'left', {
        duration: 0.42,
        ease: 'back.out(1.65)',
      });
      yesQuickYRef.current = gsap.quickTo(yesBtnRef.current, 'top', {
        duration: 0.42,
        ease: 'back.out(1.65)',
      });
    }

    const syncLayout = () => {
      if (sectionRef.current && torchRef.current && !hasMovedTorchRef.current) {
        const w = sectionRef.current.offsetWidth;
        const h = sectionRef.current.offsetHeight;
        const cx = w / 2;
        const cy = h * 0.44;
        torchTargetRef.current = { x: cx, y: cy };
        torchCurrentRef.current = { x: cx, y: cy };
        torchRef.current.style.setProperty('--torch-x', `${cx}px`);
        torchRef.current.style.setProperty('--torch-y', `${cy}px`);
      }
      if (arenaRef.current && yesBtnRef.current && !yesPosReadyRef.current) {
        const aw = arenaRef.current.clientWidth;
        const ah = arenaRef.current.clientHeight;
        const initX = Math.min(aw - 104, Math.max(16, aw / 2 + 16));
        const initY = Math.max(16, ah / 2 - 20);
        yesCurrentPosRef.current = { x: initX, y: initY };
        gsap.set(yesBtnRef.current, { left: initX, top: initY });
        yesPosReadyRef.current = true;
      }
    };
    syncLayout();
    window.addEventListener('resize', syncLayout);

    const updateTorchVars = () => {
      const torch = torchRef.current;
      if (!torch) return;
      const dx = torchTargetRef.current.x - torchCurrentRef.current.x;
      const dy = torchTargetRef.current.y - torchCurrentRef.current.y;
      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        torchCurrentRef.current.x += dx * 0.28;
        torchCurrentRef.current.y += dy * 0.28;
        torch.style.setProperty('--torch-x', `${torchCurrentRef.current.x.toFixed(1)}px`);
        torch.style.setProperty('--torch-y', `${torchCurrentRef.current.y.toFixed(1)}px`);
      }
    };
    gsap.ticker.add(updateTorchVars);

    return () => {
      window.removeEventListener('resize', syncLayout);
      gsap.ticker.remove(updateTorchVars);
    };
  }, []);

  // Animate GSAP confetti when unlocked
  useEffect(() => {
    if (!unlocked || confetti.length === 0 || !confettiWrapRef.current) return;
    const pieces = confettiWrapRef.current.querySelectorAll<HTMLElement>('[data-confetti]');
    const ctx = gsap.context(() => {
      pieces.forEach((el, idx) => {
        const spec = confetti[idx];
        if (!spec) return;
        const tl = gsap.timeline();
        tl.fromTo(
          el,
          { x: 0, y: 0, rotation: 0, opacity: 1, force3D: true },
          {
            x: spec.x,
            y: spec.y,
            rotation: spec.rotate * 0.5,
            duration: 0.65,
            ease: 'power3.out',
            force3D: true,
          }
        ).to(el, {
          y: spec.y + 230,
          rotation: spec.rotate,
          opacity: 0,
          duration: 1.15,
          ease: 'power2.in',
          force3D: true,
        });
      });
    }, confettiWrapRef);
    return () => ctx.revert();
  }, [unlocked, confetti]);

  const updateTorchFromClient = useCallback((clientX: number, clientY: number) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    hasMovedTorchRef.current = true;
    torchTargetRef.current = {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }, []);

  const moveYesSafely = useCallback(() => {
    const arena = arenaRef.current;
    const btn = yesBtnRef.current;
    if (!arena || !btn) return;

    const arenaWidth = arena.clientWidth;
    const arenaHeight = arena.clientHeight;
    const btnW = btn.offsetWidth || 88;
    const btnH = btn.offsetHeight || 40;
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
      const farFromPrev =
        Math.hypot(candX - yesCurrentPosRef.current.x, candY - yesCurrentPosRef.current.y) > 70;
      if (farFromNo && farFromPrev) {
        nextX = candX;
        nextY = candY;
        break;
      }
    }

    yesCurrentPosRef.current = { x: nextX, y: nextY };
    if (yesQuickXRef.current && yesQuickYRef.current) {
      yesQuickXRef.current(nextX);
      yesQuickYRef.current(nextY);
    } else {
      gsap.set(btn, { left: nextX, top: nextY });
    }
  }, []);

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

  const finalDodgeMessage =
    !unlocked && dodgeCount >= 10 && dodgeCount <= 12
      ? FLASHLIGHT_GAME.finalThreeDodgeMessages[dodgeCount]
      : null;

  return (
    <section
      id="flashlight-game"
      ref={sectionRef}
      onPointerMove={(e) => updateTorchFromClient(e.clientX, e.clientY)}
      onPointerDown={(e) => updateTorchFromClient(e.clientX, e.clientY)}
      onTouchMove={(e) => {
        const t = e.touches[0];
        if (t) updateTorchFromClient(t.clientX, t.clientY);
      }}
      className="relative min-h-[95vh] py-20 sm:py-28 px-4 sm:px-6 flex items-center justify-center overflow-hidden"
    >
      {/* Full-viewport Pitch-Black Darkness Veil scrubbed smoothly via GSAP ScrollTrigger */}
      <div
        ref={veilRef}
        aria-hidden="true"
        style={{ opacity: 0, willChange: 'opacity' }}
        className="fixed inset-0 z-[15] bg-[#030203] pointer-events-none"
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
              <div
                ref={arenaRef}
                className="relative h-48 sm:h-52 w-full rounded-sm border border-dashed border-[#D8A7B1]/70 bg-[#FBF2F3]/50 touch-none"
              >
                <button
                  type="button"
                  onClick={handleNoClick}
                  style={{ left: 'calc(50% - 104px)', top: 'calc(50% - 20px)' }}
                  className="absolute w-[88px] h-[40px] rounded-sm bg-[#FFFDFB] border border-[#D8A7B1] text-[#4A353C] font-[IBM_Plex_Mono] text-xs tracking-widest uppercase hover:border-[#9E475B] transition-colors flex items-center justify-center"
                >
                  {FLASHLIGHT_GAME.noButtonText}
                </button>

                {/* Plain Yes button (NO glow hint), dodges 12 times with GSAP quickTo */}
                <button
                  ref={yesBtnRef}
                  type="button"
                  onPointerEnter={handleYesPointerEnter}
                  onPointerDown={handleYesPointerDown}
                  onClick={handleYesClick}
                  className="absolute w-[88px] h-[40px] rounded-sm bg-[#9E475B] text-[#FFFDFB] font-[IBM_Plex_Mono] text-xs tracking-widest uppercase transition-colors hover:bg-[#7A3B4B] flex items-center justify-center"
                >
                  {FLASHLIGHT_GAME.yesButtonText}
                </button>
              </div>

              <div className="min-h-[44px] mt-4 flex items-center justify-center text-center">
                {finalDodgeMessage ? (
                  <p className="font-[Caveat] text-xl text-[#9E475B]">{finalDodgeMessage}</p>
                ) : noToast ? (
                  <p className="font-[Caveat] text-xl text-[#7A3B4B]">{noToast}</p>
                ) : null}
              </div>
            </>
          ) : (
            <div className="relative py-6 flex flex-col items-center justify-center">
              <div
                ref={confettiWrapRef}
                className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible"
              >
                {confetti.map((piece) => (
                  <span
                    key={piece.id}
                    data-confetti
                    style={{
                      width: piece.size,
                      height: piece.size * 0.65,
                      backgroundColor: piece.color,
                    }}
                    className="absolute rounded-[1px]"
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={onOpenVoiceNote}
                className="group relative w-full max-w-xs bg-[#2E1F24] text-[#FFFDFB] p-4 rounded-sm border border-[#7A3B4B] shadow-lg transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <div className="flex items-center justify-between border-b border-white/15 pb-2 mb-3">
                  <span className="font-[IBM_Plex_Mono] text-[10px] tracking-[0.2em] text-[#F4CBD4]">
                    SIDE A · SHAYARI
                  </span>
                  <span className="font-[IBM_Plex_Mono] text-[10px] text-[#D8A7B1]">
                    90 MIN
                  </span>
                </div>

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
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Circular Torchlight Mask Overlay (~160px radius) */}
      {!unlocked && (
        <div
          ref={torchRef}
          aria-hidden="true"
          className="absolute inset-0 z-30 pointer-events-none"
          style={{
            opacity: 0,
            willChange: 'opacity',
            background:
              'radial-gradient(circle 160px at var(--torch-x, 50%) var(--torch-y, 44%), rgba(255, 248, 240, 0.04) 0%, rgba(3, 2, 3, 0.35) 58%, rgba(3, 2, 3, 0.992) 92%, #030203 100%)',
          }}
        />
      )}
    </section>
  );
}
