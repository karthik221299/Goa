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
    offset: ['start 80%', 'end 60%'],
  });

  const cabX = useTransform(scrollYProgress, [0, 0.55], ['48%', '0%']);
  const balconyScale = useTransform(scrollYProgress, [0.35, 0.85], [0.96, 1]);

  return (
    <section
      id="scene-3"
      ref={containerRef}
      className="relative py-16 sm:py-20 px-4 sm:px-8 border-t border-[#2A2420]/10 overflow-hidden bg-gradient-to-b from-[#E8EEF0] via-[#FBF7F0] to-[#EAE0D0]"
    >
      <div className="max-w-2xl mx-auto space-y-10">
        {/* Chapter II Header */}
        <div className="text-center">
          <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#5E8C9A] font-medium">
            Chapter II · January 7 Afternoon &amp; Night
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#2A2420] leading-[1.04] mt-1.5">
            Cab Ride to <span className="italic font-normal text-[#C46B4D]">Dabolim</span>
          </h2>
          <p className="font-script text-xl sm:text-2xl text-[#5C524B] mt-1">
            Six backpacks jammed into the boot, windows rolled down, and a slow first evening.
          </p>
        </div>

        {/* Gliding Vintage Goa Cab with All 6 Illustrated Faces */}
        <div className="relative py-2">
          <motion.div
            style={{ x: prefersReducedMotion ? 0 : cabX }}
            className="w-full"
          >
            <GoaCabIllustration friends={FRIENDS} />
          </motion.div>
          <div className="h-1 w-full bg-[#2A2420]/18 rounded-full -mt-1" />
        </div>

        {/* Dabolim Apartment Balcony Night Vignette */}
        <motion.div
          style={{ scale: prefersReducedMotion ? 1 : balconyScale }}
          className="bg-[#2C364F] text-[#FBF7F0] p-5 sm:p-7 shadow-[0_20px_48px_rgba(42,36,32,0.18)] border border-[#F3DDA4]/30 relative overflow-hidden"
        >
          {/* Warm Fairy Lights Strung Across Balcony */}
          <div className="-mx-5 -mt-4 mb-2">
            <FairyLightsBunting />
          </div>

          <div className="flex items-start justify-between gap-4 border-b border-[#FBF7F0]/15 pb-3 mb-5">
            <div>
              <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-[#F3DDA4]">
                First Night · Dabolim Apartment
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#FBF7F0] mt-0.5">
                Balcony Lanterns &amp; Cold Drinks
              </h3>
            </div>
            <BeachShackBeerVignette className="w-20 sm:w-24 shrink-0" />
          </div>

          {/* All Six Illustrated Characters Unwinding & Clinking Drinks */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-y-4 gap-x-2 justify-items-center py-3 bg-[#FBF7F0]/95 text-[#2A2420] px-2 border border-[#F3DDA4]/40">
            <StorybookCharacterFigure id="karthik" pose="clinking" />
            <StorybookCharacterFigure id="madhu" pose="waving" />
            <StorybookCharacterFigure id="bijesh" pose="clinking" />
            <StorybookCharacterFigure id="purvika" pose="camera" />
            <StorybookCharacterFigure id="chikki" pose="dancing" />
            <StorybookCharacterFigure id="anush" pose="clinking" />
          </div>

          <p className="font-script text-xl sm:text-2xl text-center text-[#F3DDA4] mt-5">
            &ldquo;Bags dropped, balcony chairs pulled together, and two quiet beers before tomorrow’s drive.&rdquo;
          </p>
        </motion.div>
      </div>
    </section>
  );
};
