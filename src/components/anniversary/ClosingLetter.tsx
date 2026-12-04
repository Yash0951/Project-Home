import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CLOSING_LETTER } from '../../data/anniversary';

gsap.registerPlugin(ScrollTrigger);

interface ClosingLetterProps {
  onNavigateClassic: () => void;
}

export default function ClosingLetter({ onNavigateClassic }: ClosingLetterProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current || !cardRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: cardRef.current,
            start: 'top 84%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="closing-letter"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-4 sm:px-6"
    >
      <div className="max-w-2xl mx-auto">
        <div
          ref={cardRef}
          className="relative ruled-paper p-8 sm:p-12 rounded-sm border border-[#D8A7B1]/75 shadow-lg shadow-[#9E475B]/8"
        >
          <div className="masking-tape absolute -top-2.5 left-8 w-20 h-5 -rotate-2" />
          <div className="masking-tape absolute -top-2.5 right-8 w-20 h-5 rotate-2" />

          <div className="flex items-center justify-between border-b border-dashed border-[#D8A7B1]/70 pb-4 mb-7">
            <span className="font-[IBM_Plex_Mono] text-[11px] tracking-[0.2em] uppercase text-[#9E475B]">
              CLOSING LETTER
            </span>
            <span className="font-[IBM_Plex_Mono] text-[11px] tracking-widest text-[#7A3B4B] border border-[#D8A7B1] px-2.5 py-0.5 rounded-[2px]">
              {CLOSING_LETTER.stamp}
            </span>
          </div>

          <h2 className="font-[Cormorant_Garamond] text-3xl sm:text-4xl font-semibold text-[#2E1F24] mb-6">
            {CLOSING_LETTER.salutation}
          </h2>

          <div className="space-y-5 font-[Inter] text-base sm:text-[17px] text-[#4A353C] leading-[1.8]">
            {CLOSING_LETTER.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-dashed border-[#D8A7B1]/70 flex flex-col items-end">
            <p className="font-[Caveat] text-2xl text-[#5C434B]">
              {CLOSING_LETTER.signature}
            </p>
            <p className="font-[Cormorant_Garamond] text-3xl font-semibold italic text-[#9E475B] mt-0.5">
              {CLOSING_LETTER.signedName}
            </p>
          </div>
        </div>

        <footer className="mt-14 text-center">
          <a
            href="/classic"
            onClick={(e) => {
              e.preventDefault();
              onNavigateClassic();
            }}
            className="inline-block font-[IBM_Plex_Mono] text-xs tracking-wider text-[#7A3B4B] hover:text-[#9E475B] underline underline-offset-4 decoration-[#D8A7B1] transition-colors"
          >
            {CLOSING_LETTER.classicLinkLabel}
          </a>
        </footer>
      </div>
    </section>
  );
}
