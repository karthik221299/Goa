import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { StorybookCharacterFigure } from './StorybookCharacters';
import { GoaPostageStamp } from './WatercolorArt';

interface Scene6ReturnFinaleProps {
  onReplay: () => void;
  onJumpToList: () => void;
  onJumpToMemories: () => void;
  onOpenLedger: () => void;
}

export const Scene6ReturnFinale: React.FC<Scene6ReturnFinaleProps> = ({
  onReplay,
  onJumpToList,
  onJumpToMemories,
  onOpenLedger,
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
            &ldquo;Four days later. Same people. More expenses.&rdquo;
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

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-y-3 gap-x-2 justify-items-center py-3 border-y border-[#2A2420]/10 bg-[#FBF7F0]/65 mb-5">
            <StorybookCharacterFigure id="karthik" pose="luggage" />
            <StorybookCharacterFigure id="madhu" pose="waving" />
            <StorybookCharacterFigure id="bijesh" pose="luggage" />
            <StorybookCharacterFigure id="purvika" pose="camera" />
            <StorybookCharacterFigure id="chikki" pose="waving" />
            <StorybookCharacterFigure id="anush" pose="luggage" />
          </div>

          <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#2A2420] leading-snug">
            WE CAME. WE SAW. WE SPENT. WE SURVIVED.
          </h3>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-sans uppercase tracking-[0.16em]">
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
              onClick={onJumpToList}
              className="min-h-[44px] inline-flex items-center text-[#C46B4D] hover:text-[#2A2420] underline underline-offset-4 cursor-pointer px-1"
            >
              Our Little Goa List
            </button>

            <span aria-hidden="true" className="text-[#2A2420]/25">·</span>

            <button
              type="button"
              onClick={onJumpToMemories}
              className="min-h-[44px] inline-flex items-center text-[#5E8C9A] hover:text-[#2A2420] underline underline-offset-4 cursor-pointer px-1"
            >
              Our Little Memories
            </button>

            <span aria-hidden="true" className="text-[#2A2420]/25">·</span>

            <button
              type="button"
              onClick={onOpenLedger}
              className="min-h-[44px] inline-flex items-center text-[#5C524B] hover:text-[#2A2420] underline underline-offset-4 cursor-pointer px-1"
            >
              Expense Ledger
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
