import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { GoaPostageStamp } from './WatercolorArt';

interface Scene6ReturnFinaleProps {
  onReplay: () => void;
  onJumpToMoodboard: () => void;
  onJumpToMoodPoll: () => void;
  onJumpToMemories: () => void;
}

export const Scene6ReturnFinale: React.FC<Scene6ReturnFinaleProps> = ({
  onReplay,
  onJumpToMoodboard,
  onJumpToMoodPoll,
  onJumpToMemories,
}) => {
  const containerRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 85%', 'end 75%'],
  });

  const trainReturnX = useTransform(scrollYProgress, [0, 0.85], ['-18%', '8%']);

  return (
    <section
      id="scene-6"
      ref={containerRef}
      className="relative py-14 sm:py-20 px-4 sm:px-8 border-t border-[#2A2420]/10 overflow-hidden bg-gradient-to-b from-[#E8D5C4] via-[#FBF7F0] to-[#F3DDA4]/40"
    >
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Chapter Header — Short & Memorable */}
        <div className="text-center">
          <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#C46B4D] font-medium">
            Chapter 04 · Packing Bags &amp; Train Home
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#2A2420] leading-[1.04] mt-1">
            JAN 10 — <span className="italic font-normal">BACK TO REALITY</span>
          </h2>
          <p className="font-script text-2xl text-[#5C524B] mt-1">
            &ldquo;Four days later. Same people. Better stories.&rdquo;
          </p>
        </div>

        {/* Return Track Strip */}
        <motion.div
          style={{ x: prefersReducedMotion ? 0 : trainReturnX }}
          aria-hidden="true"
          className="max-w-md mx-auto w-full"
        >
          <div className="border-y border-[#2A2420]/20 py-2 px-2 flex items-center justify-between text-[11px] font-sans uppercase tracking-[0.16em] text-[#5C524B]">
            <span>Check-out Dabolim</span>
            <span className="text-[#C46B4D] font-semibold">Vande Bharat &rarr; BLR</span>
          </div>
        </motion.div>

        {/* Closing Postcard */}
        <div className="postcard-surface p-5 sm:p-8 text-center relative">
          <div className="flex justify-end mb-2">
            <GoaPostageStamp label="HOME · JAN 10" sub="UNTIL NEXT TIME" className="rotate-2" />
          </div>

          {/* Packed Suitcases & Souvenir Ticket Vignette */}
          <div className="py-4 mb-4 border-y border-[#2A2420]/10 bg-[#FBF7F0]/65 flex flex-col items-center justify-center gap-2">
            <svg
              aria-hidden="true"
              viewBox="0 0 220 74"
              className="w-52 h-auto text-[#2A2420]"
            >
              <line x1="16" y1="64" x2="204" y2="64" stroke="#2A2420" strokeOpacity="0.2" strokeWidth="1.5" />
              <rect x="44" y="26" width="44" height="36" rx="4" fill="#C46B4D" stroke="#2A2420" strokeWidth="1.4" />
              <path d="M58 26 V20 H74 V26" fill="none" stroke="#2A2420" strokeWidth="1.6" />
              <line x1="56" y1="26" x2="56" y2="62" stroke="#F3DDA4" strokeWidth="2.4" />
              <line x1="76" y1="26" x2="76" y2="62" stroke="#F3DDA4" strokeWidth="2.4" />
              <rect x="96" y="34" width="38" height="28" rx="6" fill="#5E8C9A" stroke="#2A2420" strokeWidth="1.4" />
              <path d="M107 34 V28 H123 V34" fill="none" stroke="#2A2420" strokeWidth="1.4" />
              <rect x="104" y="42" width="22" height="10" rx="2" fill="#FBF7F0" stroke="#2A2420" strokeWidth="1" />
              <rect x="142" y="32" width="28" height="30" rx="2" transform="rotate(-6 156 47)" fill="#FFFDF8" stroke="#2A2420" strokeWidth="1.2" />
              <rect x="146" y="36" width="20" height="14" transform="rotate(-6 156 43)" fill="#F3DDA4" />
              <circle cx="182" cy="54" r="6" fill="#E59A7C" stroke="#2A2420" strokeWidth="1.1" />
            </svg>
            <p className="font-serif italic text-xs text-[#5C524B]">
              Sandy flip-flops, full camera rolls &amp; one sleepy train ride home
            </p>
          </div>

          <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#2A2420] leading-snug">
            WE CAME. WE SAW. WE LAUGHED. WE SURVIVED.
          </h3>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-sans uppercase tracking-[0.15em]">
            <button
              type="button"
              onClick={onReplay}
              className="min-h-[44px] inline-flex items-center gap-1.5 text-[#2A2420] hover:text-[#C46B4D] underline underline-offset-4 cursor-pointer px-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay Story</span>
            </button>

            <span aria-hidden="true" className="text-[#2A2420]/25">·</span>

            <button
              type="button"
              onClick={onJumpToMoodboard}
              className="min-h-[44px] inline-flex items-center text-[#7A8E78] hover:text-[#2A2420] underline underline-offset-4 cursor-pointer px-1"
            >
              Moodboard
            </button>

            <span aria-hidden="true" className="text-[#2A2420]/25">·</span>

            <button
              type="button"
              onClick={onJumpToMoodPoll}
              className="min-h-[44px] inline-flex items-center text-[#C46B4D] hover:text-[#2A2420] underline underline-offset-4 cursor-pointer px-1"
            >
              Mood Poll
            </button>

            <span aria-hidden="true" className="text-[#2A2420]/25">·</span>

            <button
              type="button"
              onClick={onJumpToMemories}
              className="min-h-[44px] inline-flex items-center text-[#5E8C9A] hover:text-[#2A2420] underline underline-offset-4 cursor-pointer px-1"
            >
              Our Memories
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
