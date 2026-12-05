import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STORY_CHAPTERS, StoryChapter } from '../../data/anniversary';

gsap.registerPlugin(ScrollTrigger);

function FlipPolaroid({ chapter }: { chapter: StoryChapter }) {
  const [flipped, setFlipped] = useState(false);
  const flipCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!flipCardRef.current) return;
    gsap.set(flipCardRef.current, {
      rotation: chapter.tilt,
      rotationY: 0,
      transformPerspective: 1000,
      force3D: true,
    });
  }, [chapter.tilt]);

  const toggleFlip = () => {
    const next = !flipped;
    setFlipped(next);
    if (flipCardRef.current) {
      gsap.to(flipCardRef.current, {
        rotationY: next ? 180 : 0,
        duration: 0.72,
        ease: 'power3.inOut',
        transformPerspective: 1000,
        force3D: true,
      });
    }
  };

  return (
    <div
      className="perspective-1000 w-full max-w-[300px] sm:max-w-[320px] mx-auto cursor-pointer select-none"
      onClick={toggleFlip}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleFlip();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`${chapter.polaroidCaption}. ${flipped ? 'Tap to see photo' : 'Tap to flip for secret note'}`}
    >
      <div
        ref={flipCardRef}
        style={{ willChange: 'transform' }}
        className="relative preserve-3d w-full aspect-[4/5]"
      >
        {/* Front Face: Polaroid Photo */}
        <div
          className="backface-hidden absolute inset-0 bg-[#FFFDFB] p-3 pb-12 rounded-[2px] border border-[#D8A7B1]/60 shadow-md shadow-[#2E1F24]/10 flex flex-col"
          style={{ transform: 'rotateY(0deg)' }}
        >
          <div className="masking-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 -rotate-1 z-10" />

          <div className="relative flex-1 overflow-hidden bg-[#FBF2F3] rounded-[1px]">
            <img
              src={chapter.photoUrl}
              alt={chapter.polaroidCaption}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="pt-3 flex items-center justify-between gap-2">
            <p className="font-[Caveat] text-lg sm:text-xl text-[#2E1F24] leading-tight">
              {chapter.polaroidCaption}
            </p>
            <span className="font-[IBM_Plex_Mono] text-[10px] uppercase tracking-wider text-[#9E475B] shrink-0">
              Flip
            </span>
          </div>
        </div>

        {/* Back Face: Ruled Paper Secret Note */}
        <div
          className="backface-hidden absolute inset-0 ruled-paper p-6 rounded-[2px] border border-[#D8A7B1]/70 shadow-md shadow-[#2E1F24]/10 flex flex-col justify-between"
          style={{ transform: 'rotateY(180deg)' }}
        >
          <div className="masking-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 rotate-1 z-10" />

          <div>
            <p className="font-[IBM_Plex_Mono] text-[10px] tracking-[0.18em] uppercase text-[#9E475B] mb-3">
              {chapter.backNoteTitle}
            </p>
            <p className="font-[Caveat] text-xl sm:text-2xl text-[#2E1F24] leading-[1.45] whitespace-pre-line">
              {chapter.backNote}
            </p>
          </div>

          <div className="pt-3 border-t border-dashed border-[#D8A7B1]/60 flex items-center justify-between">
            <span className="font-[IBM_Plex_Mono] text-[10px] text-[#7A3B4B] uppercase tracking-wider">
              Secret Note
            </span>
            <span className="font-[IBM_Plex_Mono] text-[10px] text-[#9E475B] uppercase tracking-wider">
              Tap to flip back
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StoryTimeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const infiniteWrapRef = useRef<HTMLDivElement>(null);
  const infinityPathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: headerRef.current,
              start: 'top 86%',
              once: true,
            },
          }
        );
      }

      const articles = section.querySelectorAll<HTMLElement>('[data-chapter-row]');
      articles.forEach((article) => {
        gsap.fromTo(
          article,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.68,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: article,
              start: 'top 88%',
              fastScrollEnd: true,
              once: true,
            },
          }
        );

        const polaroidWrap = article.querySelector<HTMLElement>('[data-polaroid-parallax]');
        if (polaroidWrap) {
          gsap.fromTo(
            polaroidWrap,
            { y: 16, force3D: true },
            {
              y: -16,
              ease: 'none',
              force3D: true,
              scrollTrigger: {
                trigger: article,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.4,
              },
            }
          );
        }
      });

      // Infinite timeline tail + hand-drawn SVG infinity loop reveal after Chapter 4
      if (infiniteWrapRef.current) {
        gsap.fromTo(
          infiniteWrapRef.current,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: infiniteWrapRef.current,
              start: 'top 90%',
              once: true,
            },
          }
        );
      }

      if (infinityPathRef.current) {
        const path = infinityPathRef.current;
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 1.35,
          ease: 'power2.inOut',
          scrollTrigger: {
            trigger: infiniteWrapRef.current,
            start: 'top 88%',
            once: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="story-chapters"
      ref={sectionRef}
      className="relative pt-8 sm:pt-12 pb-12 sm:pb-16 px-4 sm:px-6"
    >
      <div className="max-w-4xl mx-auto">
        <div ref={headerRef} className="text-center mb-12 sm:mb-16">
          <p className="font-[IBM_Plex_Mono] text-[11px] tracking-[0.22em] uppercase text-[#9E475B] mb-3">
            DIARY TIMELINE · CHAPTERS I — ∞
          </p>
          <h2 className="font-[Cormorant_Garamond] text-4xl sm:text-5xl font-semibold text-[#2E1F24] mb-4">
            4 Chapters Lead to Infinite
          </h2>
          <p className="font-[Inter] text-base sm:text-lg text-[#5C434B] max-w-xl mx-auto">
            Har tasveer ke peeche ek chhoti si baat chhupi hai — kisi bhi Polaroid par tap karke uska pichhla panna padho.
          </p>
        </div>

        {/* Vertical Dashed Diary Timeline */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-1/2 top-0 bottom-0 -translate-x-1/2 border-l-2 border-dashed border-[#D8A7B1]/80"
          />
          <div
            aria-hidden="true"
            className="md:hidden absolute left-4 top-0 bottom-0 border-l-2 border-dashed border-[#D8A7B1]/80"
          />

          <div className="space-y-16 sm:space-y-24">
            {STORY_CHAPTERS.map((chapter, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <article key={chapter.id} data-chapter-row className="relative">
                  <div
                    aria-hidden="true"
                    className="absolute left-4 md:left-1/2 top-6 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#9E475B] ring-4 ring-[#FBF2F3] z-10"
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center pl-10 md:pl-0">
                    <div className={isEven ? 'md:pr-8' : 'md:order-2 md:pl-8'}>
                      <div className="relative ruled-paper p-6 sm:p-8 rounded-sm border border-[#D8A7B1]/70 shadow-sm shadow-[#9E475B]/5">
                        <div className="masking-tape absolute -top-2.5 left-6 w-16 h-4 -rotate-2" />

                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="font-[IBM_Plex_Mono] text-[11px] tracking-[0.16em] uppercase text-[#9E475B]">
                            {chapter.chapterLabel}
                          </span>
                          <span className="font-[IBM_Plex_Mono] text-[11px] tracking-wider text-[#7A3B4B]">
                            {chapter.date}
                          </span>
                        </div>

                        <h3 className="font-[Cormorant_Garamond] text-2xl sm:text-3xl font-semibold text-[#2E1F24] leading-snug mb-3">
                          {chapter.title}
                        </h3>

                        <p className="font-[Inter] text-base sm:text-[17px] text-[#4A353C] leading-relaxed mb-5 whitespace-pre-line">
                          {chapter.story}
                        </p>

                        <div className="pt-3 border-t border-dashed border-[#D8A7B1]/60">
                          <p className="font-[Caveat] text-lg text-[#7A3B4B]">
                            {chapter.turnCue}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div
                      data-polaroid-parallax
                      className={isEven ? 'md:pl-8' : 'md:order-1 md:pr-8'}
                    >
                      <FlipPolaroid chapter={chapter} />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Infinite Continuation Line Extension after Chapter 4 */}
          <div className="relative h-14 sm:h-16" aria-hidden="true">
            <div className="hidden md:block absolute left-1/2 top-0 bottom-0 -translate-x-1/2 border-l-2 border-dashed border-[#D8A7B1]/80" />
            <div
              className="md:hidden absolute left-4 top-0 bottom-0 border-l-2 border-dashed border-[#D8A7B1]/80"
              style={{
                maskImage: 'linear-gradient(to bottom, black 25%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, black 25%, transparent 100%)',
              }}
            />
          </div>
        </div>

        {/* Infinite Chapter Node (∞) */}
        <div
          ref={infiniteWrapRef}
          className="relative flex flex-col items-center text-center pt-1 pb-2"
        >
          <div className="relative bg-[#FFFDFB] border border-[#D8A7B1]/80 rounded-full px-6 py-3 shadow-sm shadow-[#9E475B]/10 flex items-center justify-center">
            <svg
              viewBox="0 0 96 40"
              className="w-16 sm:w-20 h-8 overflow-visible"
              aria-hidden="true"
            >
              <path
                ref={infinityPathRef}
                d="M 48 20 C 38 6, 14 6, 14 20 C 14 34, 38 34, 48 20 C 58 6, 82 6, 82 20 C 82 34, 58 34, 48 20 Z"
                fill="none"
                stroke="#9E475B"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Trailing dotted tail fading outward into infinity */}
          <div
            aria-hidden="true"
            className="mt-3 flex flex-col items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#9E475B]/75" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#9E475B]/45" />
            <span className="w-1 h-1 rounded-full bg-[#9E475B]/25" />
          </div>

          <p className="mt-3 font-[IBM_Plex_Mono] text-[11px] tracking-[0.22em] uppercase text-[#9E475B]">
            CHAPTER ∞ · STILL BEING WRITTEN
          </p>
          <p className="mt-1 font-[Caveat] text-xl text-[#5C434B]">
            Aur baaki ki poori zindagi abhi likhni baaki hai...
          </p>
        </div>
      </div>
    </section>
  );
}
