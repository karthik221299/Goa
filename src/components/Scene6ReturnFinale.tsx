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

  const trainReturnX = useTransform(scrollYProgress, [0, 0.85], ['-22%', '6%']);
  const cardScale = useTransform(scrollYProgress, [0.1, 0.75], [0.97, 1]);

  return (
    <section
      id="scene-6"
      ref={containerRef}
      className="relative py-16 sm:py-24 px-4 sm:px-8 border-t border-[#2A2420]/10 overflow-hidden bg-gradient-to-b from-[#E8D5C4] via-[#FBF7F0] to-[#F3DDA4]/40"
    >
      <div className="max-w-2xl mx-auto space-y-10">
        {/* Chapter V Header */}
        <div className="text-center">
          <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#C46B4D] font-medium">
            Chapter V · January 10 · Homeward Bound
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#2A2420] leading-[1.04] mt-1.5">
            Packing Up &amp; <span className="italic font-normal">Returning Home</span>
          </h2>
          <p className="font-serif text-sm sm:text-base text-[#5C524B] mt-2">
            Sandy sandals stuffed into backpacks, keys returned at Dabolim, and the morning Vande Bharat back to Bangalore.
          </p>
        </div>

        {/* Scroll-Linked Homeward Railway Line */}
        <motion.div
          style={{ x: prefersReducedMotion ? 0 : trainReturnX }}
          aria-hidden="true"
          className="max-w-md mx-auto w-full"
        >
          <div className="border-y border-[#2A2420]/20 py-2.5 px-2 flex items-center justify-between text-[11px] font-sans uppercase tracking-[0.18em] text-[#5C524B]">
            <span>Dabolim Checkout</span>
            <span className="text-[#C46B4D] font-semibold">Vande Bharat · Goa to BLR</span>
          </div>
        </motion.div>

        {/* Closing Invitation Postcard with All Six Illustrated Characters */}
        <motion.div
          style={{ scale: prefersReducedMotion ? 1 : cardScale }}
          className="postcard-surface p-5 sm:p-8 text-center relative"
        >
          <div className="flex justify-end mb-2">
            <GoaPostageStamp label="HOME · JAN 10" sub="UNTIL NEXT TIME" className="rotate-2" />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-y-4 gap-x-2 justify-items-center py-3 border-y border-[#2A2420]/10 bg-[#FBF7F0]/65 mb-5">
            <StorybookCharacterFigure id="karthik" pose="luggage" />
            <StorybookCharacterFigure id="madhu" pose="waving" />
            <StorybookCharacterFigure id="bijesh" pose="luggage" />
            <StorybookCharacterFigure id="purvika" pose="camera" />
            <StorybookCharacterFigure id="chikki" pose="waving" />
            <StorybookCharacterFigure id="anush" pose="waving" />
          </div>

          <p className="font-script text-2xl sm:text-3xl text-[#C46B4D]">
            &ldquo;Until the next questionable decision.&rdquo;
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-sans uppercase tracking-[0.16em]">
            <button
              type="button"
              onClick={onReplay}
              className="min-h-[44px] inline-flex items-center gap-1.5 text-[#2A2420] hover:text-[#C46B4D] underline underline-offset-4 cursor-pointer px-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Read Again</span>
            </button>

            <span aria-hidden="true" className="text-[#2A2420]/25">·</span>

            <button
              type="button"
              onClick={onJumpToList}
              className="min-h-[44px] inline-flex items-center text-[#C46B4D] hover:text-[#2A2420] underline underline-offset-4 cursor-pointer px-1"
            >
              Our little Goa list
            </button>

            <span aria-hidden="true" className="text-[#2A2420]/25">·</span>

            <button
              type="button"
              onClick={onJumpToMemories}
              className="min-h-[44px] inline-flex items-center text-[#5E8C9A] hover:text-[#2A2420] underline underline-offset-4 cursor-pointer px-1"
            >
              Our little memories
            </button>

            <span aria-hidden="true" className="text-[#2A2420]/25">·</span>

            <button
              type="button"
              onClick={onOpenLedger}
              className="min-h-[44px] inline-flex items-center text-[#5C524B] hover:text-[#2A2420] underline underline-offset-4 cursor-pointer px-1"
            >
              Shared Expense Ledger
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
