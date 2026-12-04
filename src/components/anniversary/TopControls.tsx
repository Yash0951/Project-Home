import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CHAPTER_NAV_ITEMS } from '../../data/anniversary';

interface TopControlsProps {
  musicPlaying: boolean;
  onToggleMusic: () => void;
  isDarkZone?: boolean;
  onScrollToSection?: (id: string) => void;
}

export default function TopControls({
  musicPlaying,
  onToggleMusic,
  isDarkZone = false,
  onScrollToSection,
}: TopControlsProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeId, setActiveId] = useState<string>(CHAPTER_NAV_ITEMS[0].id);
  const pillRef = useRef<HTMLDivElement>(null);
  const lastActiveRef = useRef<string>(CHAPTER_NAV_ITEMS[0].id);

  useEffect(() => {
    let ticking = false;
    const updateActive = () => {
      ticking = false;
      const marker = window.scrollY + window.innerHeight * 0.35;
      let current = CHAPTER_NAV_ITEMS[0].id;
      for (const item of CHAPTER_NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= marker) {
          current = item.id;
        }
      }
      if (current !== lastActiveRef.current) {
        lastActiveRef.current = current;
        setActiveId(current);
      }
    };

    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateActive);
      }
    };

    updateActive();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close expanded pill when tapping outside on mobile
  useEffect(() => {
    const handleOutside = (e: PointerEvent) => {
      if (pillRef.current && !pillRef.current.contains(e.target as Node)) {
        setExpanded(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, []);

  const scrollToSection = (id: string) => {
    if (onScrollToSection) {
      onScrollToSection(id);
    } else {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    setExpanded(false);
  };

  return (
    <>
      {/* Top-center floating 4-dot pill */}
      <div
        ref={pillRef}
        className="fixed top-4 left-1/2 -translate-x-1/2 z-50"
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
      >
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className={`flex items-center rounded-full border backdrop-blur-md transition-colors duration-500 ${
            isDarkZone
              ? 'bg-[#1B1215]/85 border-[#D8A7B1]/30 shadow-lg shadow-black/40'
              : 'bg-[#FFFDFB]/90 border-[#D8A7B1]/60 shadow-sm shadow-[#9E475B]/10'
          }`}
        >
          {!expanded ? (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              aria-label="Open chapter navigation"
              className="flex items-center gap-2 px-4 py-2.5 focus:outline-none"
            >
              {CHAPTER_NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <span
                    key={item.id}
                    className={`block rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-2.5 h-2.5 bg-[#9E475B]'
                        : isDarkZone
                          ? 'w-1.5 h-1.5 bg-[#F4CBD4]/45'
                          : 'w-1.5 h-1.5 bg-[#7A3B4B]/35'
                    }`}
                  />
                );
              })}
            </button>
          ) : (
            <AnimatePresence>
              <motion.nav
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                aria-label="Story chapters"
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5"
              >
                {CHAPTER_NAV_ITEMS.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className={`px-2.5 sm:px-3 py-1 rounded-full font-[IBM_Plex_Mono] text-[11px] tracking-wider uppercase transition-colors ${
                        isActive
                          ? 'bg-[#9E475B] text-[#FFFDFB]'
                          : isDarkZone
                            ? 'text-[#F4CBD4]/80 hover:text-[#FFFDFB] hover:bg-white/10'
                            : 'text-[#4A353C] hover:text-[#9E475B] hover:bg-[#FBF2F3]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </motion.nav>
            </AnimatePresence>
          )}
        </motion.div>
      </div>

      {/* Top-right music play/pause control */}
      <motion.button
        type="button"
        onClick={onToggleMusic}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        aria-label={musicPlaying ? 'Pause background music' : 'Play background music'}
        className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-3.5 py-2 rounded-full border backdrop-blur-md transition-colors duration-500 ${
          isDarkZone
            ? 'bg-[#1B1215]/85 border-[#D8A7B1]/30 text-[#F4CBD4] shadow-lg shadow-black/40'
            : 'bg-[#FFFDFB]/90 border-[#D8A7B1]/60 text-[#2E1F24] shadow-sm shadow-[#9E475B]/10'
        }`}
      >
        <span className="flex items-center justify-center w-4 h-4">
          {musicPlaying ? (
            <span className="flex items-end gap-[2px] h-3">
              <motion.span
                className="w-[2px] bg-[#9E475B] rounded-full"
                animate={{ height: ['4px', '12px', '5px'] }}
                transition={{ duration: 0.7, repeat: Infinity }}
              />
              <motion.span
                className="w-[2px] bg-[#B85D70] rounded-full"
                animate={{ height: ['10px', '4px', '12px'] }}
                transition={{ duration: 0.55, repeat: Infinity }}
              />
              <motion.span
                className="w-[2px] bg-[#9E475B] rounded-full"
                animate={{ height: ['5px', '11px', '4px'] }}
                transition={{ duration: 0.8, repeat: Infinity }}
              />
            </span>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="w-3.5 h-3.5 text-[#9E475B]"
            >
              <polygon points="6 4 20 12 6 20 6 4" fill="currentColor" />
            </svg>
          )}
        </span>
        <span className="font-[IBM_Plex_Mono] text-[11px] tracking-wider uppercase hidden sm:inline">
          {musicPlaying ? 'Pause' : 'Play'}
        </span>
      </motion.button>
    </>
  );
}
