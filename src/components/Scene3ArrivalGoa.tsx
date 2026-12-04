import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { FRIENDS } from '../data/tripData';
import { GoaCabIllustration } from './IllustratedVehicles';
import {
  BeachShackBeerVignette,
  FairyLightsBunting,
  StorybookCharacterFigure,
} from './StorybookCharacters';

export const Scene3ArrivalGoa: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 85%', 'end 65%'],
  });

  const cabX = useTransform(scrollYProgress, [0, 0.55], ['42%', '0%']);

  return (
    <section
      id="scene-3"
      ref={containerRef}
      className="relative py-12 sm:py-16 px-4 sm:px-8 overflow-hidden bg-gradient-to-b from-[#E8EEF0] via-[#FBF7F0] to-[#EFE5D5]"
    >
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Cab to Dabolim */}
        <div className="text-center space-y-4">
          <p className="font-script text-2xl text-[#5C524B]">
            Into a Goa cab &rarr; straight to our apartment in Dabolim.
          </p>
          <motion.div style={{ x: prefersReducedMotion ? 0 : cabX }}>
            <GoaCabIllustration friends={FRIENDS} />
          </motion.div>
        </div>

        {/* Short Chill-Night Illustration */}
        <div className="bg-[#2C364F] text-[#FBF7F0] p-5 sm:p-6 shadow-[0_18px_40px_rgba(42,36,32,0.16)] border border-[#F3DDA4]/30 overflow-hidden">
          <div className="-mx-5 -mt-4 mb-2">
            <FairyLightsBunting />
          </div>

          <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-[#FBF7F0]/15">
            <div>
              <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#F3DDA4]">
                Dabolim · Night 01
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#FBF7F0]">
                Chill Night on the Balcony
              </h3>
            </div>
            <BeachShackBeerVignette className="w-20 shrink-0" />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-y-3 gap-x-2 justify-items-center py-3 bg-[#FBF7F0]/95 text-[#2A2420] px-2">
            <StorybookCharacterFigure id="karthik" pose="clinking" />
            <StorybookCharacterFigure id="madhu" pose="sitting" />
            <StorybookCharacterFigure id="bijesh" pose="clinking" />
            <StorybookCharacterFigure id="purvika" pose="camera" />
            <StorybookCharacterFigure id="chikki" pose="sitting" />
            <StorybookCharacterFigure id="anush" pose="clinking" />
          </div>
        </div>
      </div>
    </section>
  );
};
