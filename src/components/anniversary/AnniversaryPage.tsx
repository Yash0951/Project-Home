import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ANNIVERSARY_AUDIO } from '../../data/anniversary';
import EntryGate from './EntryGate';
import TopControls from './TopControls';
import HeroSunset from './HeroSunset';
import StoryTimeline from './StoryTimeline';
import FilmstripReel from './FilmstripReel';
import FlashlightGame from './FlashlightGame';
import ShayariModal from './ShayariModal';
import ClosingLetter from './ClosingLetter';

gsap.registerPlugin(ScrollTrigger);

interface AnniversaryPageProps {
  onNavigateClassic: () => void;
}

export default function AnniversaryPage({ onNavigateClassic }: AnniversaryPageProps) {
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);
  const wasMusicPlayingBeforeVoiceRef = useRef(false);
  const lenisRef = useRef<Lenis | null>(null);

  const [unlocked, setUnlocked] = useState(false);
  const [gateDone, setGateDone] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [isDarkZone, setIsDarkZone] = useState(false);
  const [shayariOpen, setShayariOpen] = useState(false);

  // Apply Blush Stationery body styling while on "/"
  useEffect(() => {
    document.body.classList.add('anniversary-mode');
    document.body.classList.remove('comfort-mode');
    return () => {
      document.body.classList.remove('anniversary-mode');
    };
  }, []);

  // Initialize Lenis smooth scroll with calm, damped inertia so fast wheel flicks stay steady
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.045,
      wheelMultiplier: 0.45,
      touchMultiplier: 0.75,
      syncTouch: true,
      syncTouchLerp: 0.05,
      touchInertiaExponent: 1.3,
      smoothWheel: true,
      virtualScroll: (data) => {
        // Softly compress sudden rapid wheel/trackpad spikes so fast scrolling moves steadily
        const absY = Math.abs(data.deltaY);
        if (absY > 120) {
          const damped = 120 + (absY - 120) * 0.2;
          data.deltaY = Math.sign(data.deltaY) * Math.min(damped, 175);
        }
        return true;
      },
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    // Keep scrolling paused while the Entry Gate is still locked
    if (!unlocked) {
      lenis.stop();
    }

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      lenisRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pause Lenis while Entry Gate is locked or Shayari modal is open; refresh ScrollTrigger on unlock
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    if (!unlocked || shayariOpen) {
      lenis.stop();
    } else {
      lenis.start();
      window.setTimeout(() => ScrollTrigger.refresh(), 80);
    }
  }, [unlocked, shayariOpen]);

  const clearFade = useCallback(() => {
    if (fadeIntervalRef.current !== null) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearFade();
  }, [clearFade]);

  const fadeAudioTo = useCallback(
    (targetVolume: number, durationMs: number, pauseAtEnd = false) => {
      const audio = bgAudioRef.current;
      if (!audio) return;
      clearFade();

      const startVol = audio.volume;
      const steps = 16;
      const stepTime = Math.max(16, durationMs / steps);
      let step = 0;

      fadeIntervalRef.current = window.setInterval(() => {
        step += 1;
        const t = step / steps;
        audio.volume = Math.max(0, Math.min(1, startVol + (targetVolume - startVol) * t));
        if (step >= steps) {
          clearFade();
          if (pauseAtEnd) {
            audio.pause();
          }
        }
      }, stepTime);
    },
    [clearFade]
  );

  // Called directly inside the Entry Gate form submit gesture
  const handleUnlock = useCallback(() => {
    setUnlocked(true);
    const audio = bgAudioRef.current;
    if (audio) {
      audio.volume = 0.45;
      audio
        .play()
        .then(() => {
          setMusicPlaying(true);
        })
        .catch(() => {
          setMusicPlaying(false);
        });
    }
  }, []);

  const handleToggleMusic = useCallback(() => {
    const audio = bgAudioRef.current;
    if (!audio) return;

    if (musicPlaying) {
      clearFade();
      audio.pause();
      setMusicPlaying(false);
    } else {
      audio.volume = 0.45;
      audio
        .play()
        .then(() => setMusicPlaying(true))
        .catch(() => setMusicPlaying(false));
    }
  }, [musicPlaying, clearFade]);

  const handleOpenVoiceNote = useCallback(() => {
    wasMusicPlayingBeforeVoiceRef.current = musicPlaying;
    if (musicPlaying) {
      fadeAudioTo(0, 650, true);
      setMusicPlaying(false);
    }
    setShayariOpen(true);
  }, [musicPlaying, fadeAudioTo]);

  const handleCloseVoiceNote = useCallback(() => {
    setShayariOpen(false);
    if (wasMusicPlayingBeforeVoiceRef.current && bgAudioRef.current) {
      const audio = bgAudioRef.current;
      audio.volume = 0;
      audio
        .play()
        .then(() => {
          setMusicPlaying(true);
          fadeAudioTo(0.45, 850, false);
        })
        .catch(() => {});
    }
  }, [fadeAudioTo]);

  const handleScrollToSection = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.35 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="relative min-h-screen">
      {/* Fixed GPU-composited Blush Stationery base background */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 stationery-grid pointer-events-none"
      />

      <audio
        ref={bgAudioRef}
        src={ANNIVERSARY_AUDIO.backgroundMusicUrl}
        loop
        preload="auto"
      />

      {!gateDone && (
        <EntryGate
          onUnlock={handleUnlock}
          onComplete={() => {
            setGateDone(true);
            ScrollTrigger.refresh();
          }}
        />
      )}

      {unlocked && (
        <TopControls
          musicPlaying={musicPlaying}
          onToggleMusic={handleToggleMusic}
          isDarkZone={isDarkZone}
          onScrollToSection={handleScrollToSection}
        />
      )}

      <main className="relative z-10">
        <HeroSunset />

        <StoryTimeline />
        <FilmstripReel />

        <FlashlightGame
          onDarkZoneChange={setIsDarkZone}
          onOpenVoiceNote={handleOpenVoiceNote}
        />

        <ClosingLetter onNavigateClassic={onNavigateClassic} />
      </main>

      <ShayariModal open={shayariOpen} onClose={handleCloseVoiceNote} />
    </div>
  );
}
