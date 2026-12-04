import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ANNIVERSARY_AUDIO, VOICE_SHAYARI } from '../../data/anniversary';

interface ShayariModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ShayariModal({ open, onClose }: ShayariModalProps) {
  // Freeze background page completely while Shayari modal is open (wheel, touch, & body position lock)
  useEffect(() => {
    if (!open) return;

    const scrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;

    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyLeft = body.style.left;
    const prevBodyRight = body.style.right;
    const prevBodyWidth = body.style.width;

    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';

    const preventScroll = (e: Event) => {
      e.preventDefault();
    };
    const preventScrollKeys = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
        e.preventDefault();
      }
    };

    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });
    window.addEventListener('keydown', preventScrollKeys, { passive: false });

    return () => {
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
      window.removeEventListener('keydown', preventScrollKeys);

      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.left = prevBodyLeft;
      body.style.right = prevBodyRight;
      body.style.width = prevBodyWidth;

      window.scrollTo({ top: scrollY, behavior: 'auto' });
    };
  }, [open]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioSrc, setAudioSrc] = useState(ANNIVERSARY_AUDIO.voiceNoteUrl);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [usingTimerFallback, setUsingTimerFallback] = useState(false);

  // Start playback automatically when modal opens; clean up on close
  useEffect(() => {
    if (!open) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setIsPlaying(false);
      setCurrentTime(0);
      setUsingTimerFallback(false);
      setAudioSrc(ANNIVERSARY_AUDIO.voiceNoteUrl);
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    audio
      .play()
      .then(() => {
        setIsPlaying(true);
      })
      .catch(() => {
        setIsPlaying(false);
      });
  }, [open]);

  // Fallback timer progression only if audio files cannot load
  useEffect(() => {
    if (!open || !usingTimerFallback || !isPlaying) return;
    const id = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev >= 48) {
          setIsPlaying(false);
          return 48;
        }
        return prev + 0.25;
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [open, usingTimerFallback, isPlaying]);

  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  // Determine active synced line based on audio.currentTime
  let activeIndex = 0;
  for (let i = 0; i < VOICE_SHAYARI.lines.length; i++) {
    if (currentTime >= VOICE_SHAYARI.lines[i].time) {
      activeIndex = i;
    }
  }

  const handleAudioError = () => {
    if (audioSrc === ANNIVERSARY_AUDIO.voiceNoteUrl) {
      setAudioSrc(ANNIVERSARY_AUDIO.voiceNoteFallbackUrl);
      setTimeout(() => {
        audioRef.current?.play().then(() => setIsPlaying(true)).catch(() => {});
      }, 60);
    } else {
      setUsingTimerFallback(true);
      setIsPlaying(true);
    }
  };

  const togglePlayPause = () => {
    if (usingTimerFallback) {
      setIsPlaying((prev) => !prev);
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          role="dialog"
          aria-modal="true"
          aria-label={VOICE_SHAYARI.title}
          className="fixed inset-0 z-[70] bg-[#180F13]/96 backdrop-blur-md flex items-center justify-center px-5 py-12 sm:p-10 overflow-hidden overscroll-none touch-none"
        >
          <audio
            ref={audioRef}
            src={audioSrc}
            preload="auto"
            onTimeUpdate={() => {
              if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
            }}
            onEnded={() => setIsPlaying(false)}
            onError={handleAudioError}
          />

          {/* Minimal top-right icon controls: Play/Pause to the left of Exit (X) */}
          <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-20 flex items-center gap-2.5">
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause shayari' : 'Play shayari'}
              className="w-9 h-9 rounded-full border border-[#D8A7B1]/35 bg-white/5 hover:bg-white/15 text-[#F4CBD4] flex items-center justify-center transition-colors"
            >
              {isPlaying ? (
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current translate-x-[1px]">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 rounded-full border border-[#D8A7B1]/35 bg-white/5 hover:bg-white/15 text-[#F4CBD4] flex items-center justify-center transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                className="w-4 h-4"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* All 10 shayari lines centered on full screen without scrolling */}
          <div className="max-w-3xl w-full mx-auto flex flex-col items-center justify-center text-center gap-2 sm:gap-3">
            {VOICE_SHAYARI.lines.map((line, idx) => {
              const isActive = idx === activeIndex;
              const isPast = idx < activeIndex;
              const coupletGap = idx > 0 && idx % 2 === 0 ? 'mt-2 sm:mt-3' : '';

              return (
                <motion.p
                  key={idx}
                  animate={{
                    opacity: isActive ? 1 : isPast ? 0.55 : 0.3,
                    scale: isActive ? 1.02 : 1,
                  }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  onClick={() => {
                    if (audioRef.current && !usingTimerFallback) {
                      audioRef.current.currentTime = line.time;
                    }
                    setCurrentTime(line.time);
                  }}
                  className={`cursor-pointer font-[Cormorant_Garamond] text-[19px] sm:text-2xl md:text-[28px] leading-[1.3] transition-colors ${coupletGap} ${
                    isActive ? 'text-[#FFFDFB] font-semibold' : 'text-[#F4CBD4]'
                  }`}
                >
                  {line.text}
                </motion.p>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
