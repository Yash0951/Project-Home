import { useCallback, useEffect, useRef, useState } from 'react';
import { ANNIVERSARY_AUDIO } from '../../data/anniversary';
import EntryGate from './EntryGate';
import TopControls from './TopControls';
import HeroSunset from './HeroSunset';
import StoryTimeline from './StoryTimeline';
import FilmstripReel from './FilmstripReel';
import FlashlightGame from './FlashlightGame';
import ShayariModal from './ShayariModal';
import ClosingLetter from './ClosingLetter';

interface AnniversaryPageProps {
  onNavigateClassic: () => void;
}

export default function AnniversaryPage({ onNavigateClassic }: AnniversaryPageProps) {
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);
  const wasMusicPlayingBeforeVoiceRef = useRef(false);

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

  return (
    <div
      className={`min-h-screen transition-colors duration-700 ${
        isDarkZone ? 'bg-[#030203]' : 'stationery-grid'
      }`}
    >
      <audio
        ref={bgAudioRef}
        src={ANNIVERSARY_AUDIO.backgroundMusicUrl}
        loop
        preload="auto"
      />

      {!gateDone && (
        <EntryGate
          onUnlock={handleUnlock}
          onComplete={() => setGateDone(true)}
        />
      )}

      {unlocked && (
        <TopControls
          musicPlaying={musicPlaying}
          onToggleMusic={handleToggleMusic}
          isDarkZone={isDarkZone}
        />
      )}

      <main>
        <HeroSunset />

        <div
          className={`transition-colors duration-700 ${
            isDarkZone ? 'bg-[#030203]' : 'stationery-grid'
          }`}
        >
          <StoryTimeline />
          <FilmstripReel />
        </div>

        <FlashlightGame
          onDarkZoneChange={setIsDarkZone}
          onOpenVoiceNote={handleOpenVoiceNote}
        />

        <div
          className={`transition-colors duration-700 ${
            isDarkZone ? 'bg-[#030203]' : 'stationery-grid'
          }`}
        >
          <ClosingLetter onNavigateClassic={onNavigateClassic} />
        </div>
      </main>

      <ShayariModal open={shayariOpen} onClose={handleCloseVoiceNote} />
    </div>
  );
}
