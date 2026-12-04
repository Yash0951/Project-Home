import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ANNIVERSARY_AUDIO, VOICE_SHAYARI } from '../../data/anniversary';

interface ShayariModalProps {
  open: boolean;
  onClose: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function ShayariModal({ open, onClose }: ShayariModalProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lineRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const [audioSrc, setAudioSrc] = useState(ANNIVERSARY_AUDIO.voiceNoteUrl);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(45);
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
        if (prev >= 44) {
          setIsPlaying(false);
          return 44;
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

  useEffect(() => {
    if (!open) return;
    const activeEl = lineRefs.current[activeIndex];
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeIndex, open]);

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

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          role="dialog"
          aria-modal="true"
          aria-label={VOICE_SHAYARI.title}
          className="fixed inset-0 z-[70] bg-[#1D1216]/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8"
        >
          <audio
            ref={audioRef}
            src={audioSrc}
            preload="auto"
            onTimeUpdate={() => {
              if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
            }}
            onLoadedMetadata={() => {
              if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
                setDuration(audioRef.current.duration);
              }
            }}
            onEnded={() => setIsPlaying(false)}
            onError={handleAudioError}
          />

          {/* Top Bar */}
          <div className="max-w-3xl w-full mx-auto flex items-center justify-between gap-4 border-b border-[#D8A7B1]/20 pb-4">
            <div>
              <p className="font-[IBM_Plex_Mono] text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#D8A7B1]">
                VOICE NOTE · SIDE A
              </p>
              <h3 className="font-[Cormorant_Garamond] text-2xl sm:text-3xl font-semibold text-[#FFFDFB]">
                {VOICE_SHAYARI.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-sm border border-[#D8A7B1]/40 text-[#F4CBD4] hover:bg-white/10 font-[IBM_Plex_Mono] text-xs tracking-wider uppercase transition-colors"
            >
              Close
            </button>
          </div>

          {/* Synced Shayari Lines */}
          <div className="max-w-2xl w-full mx-auto flex-1 overflow-y-auto py-8 sm:py-12 px-2 space-y-5 sm:space-y-6">
            {VOICE_SHAYARI.lines.map((line, idx) => {
              const isActive = idx === activeIndex;
              const isPast = idx < activeIndex;
              return (
                <motion.p
                  key={idx}
                  ref={(el) => {
                    lineRefs.current[idx] = el;
                  }}
                  animate={{
                    opacity: isActive ? 1 : isPast ? 0.55 : 0.28,
                    x: isActive ? 6 : 0,
                  }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  onClick={() => {
                    if (audioRef.current && !usingTimerFallback) {
                      audioRef.current.currentTime = line.time;
                    }
                    setCurrentTime(line.time);
                  }}
                  className={`cursor-pointer font-[Cormorant_Garamond] text-2xl sm:text-3xl md:text-4xl leading-snug transition-colors ${
                    isActive ? 'text-[#FFFDFB] font-semibold' : 'text-[#F4CBD4]'
                  }`}
                >
                  {line.text}
                </motion.p>
              );
            })}
          </div>

          {/* Bottom Audio Controls */}
          <div className="max-w-2xl w-full mx-auto border-t border-[#D8A7B1]/20 pt-4">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={togglePlayPause}
                className="px-5 py-2 rounded-sm bg-[#9E475B] hover:bg-[#B85D70] text-[#FFFDFB] font-[IBM_Plex_Mono] text-xs tracking-widest uppercase transition-colors shrink-0"
              >
                {isPlaying ? 'Pause' : 'Play'}
              </button>

              <div className="flex-1">
                <div className="h-1.5 w-full bg-white/15 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#F4CBD4] transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <span className="font-[IBM_Plex_Mono] text-xs text-[#D8A7B1] shrink-0">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
            <p className="mt-2 font-[Caveat] text-base text-[#D8A7B1]/80 text-center">
              {VOICE_SHAYARI.subtitle}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
