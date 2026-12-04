import React, { useEffect, useMemo, useRef } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { createMotionPath } from '../utils/svgMotionPath';
import { StorybookCharacterFigure } from './StorybookCharacters';
import { GoaPostageStamp } from './WatercolorArt';

const TRAIN_SEGMENTS = [
  { p0: { x: 200, y: 50 }, c1: { x: 215, y: 145 }, c2: { x: 295, y: 185 }, p1: { x: 288, y: 300 } },
  { p0: { x: 288, y: 300 }, c1: { x: 278, y: 410 }, c2: { x: 112, y: 435 }, p1: { x: 116, y: 565 } },
  { p0: { x: 116, y: 565 }, c1: { x: 120, y: 690 }, c2: { x: 292, y: 715 }, p1: { x: 282, y: 845 } },
  { p0: { x: 282, y: 845 }, c1: { x: 272, y: 970 }, c2: { x: 132, y: 1005 }, p1: { x: 162, y: 1110 } },
  { p0: { x: 162, y: 1110 }, c1: { x: 178, y: 1165 }, c2: { x: 196, y: 1190 }, p1: { x: 200, y: 1235 } },
];

export const Scene2TrainJourney: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const locoRef = useRef<SVGGElement>(null);
  const coach1Ref = useRef<SVGGElement>(null);
  const coach2Ref = useRef<SVGGElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const trainPath = useMemo(() => createMotionPath(TRAIN_SEGMENTS, 65), []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 70%', 'end 70%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 24,
    mass: 0.45,
  });

  const cloudLeft = useTransform(scrollYProgress, [0, 1], [-14, 24]);
  const cloudRight = useTransform(scrollYProgress, [0, 1], [20, -20]);
  const arrivalOpacity = useTransform(scrollYProgress, [0.7, 0.9], [0.35, 1]);

  const applyTrainTransform = (p: number) => {
    const clamped = Math.min(1, Math.max(0.06, p));
    const head = trainPath.sampleAtProgress(clamped);
    const c1 = trainPath.sampleAtProgress(Math.max(0.02, clamped - 0.055));
    const c2 = trainPath.sampleAtProgress(Math.max(0, clamped - 0.11));

    if (locoRef.current) {
      locoRef.current.setAttribute(
        'transform',
        `translate(${head.x.toFixed(2)}, ${head.y.toFixed(2)}) rotate(${head.angle.toFixed(2)})`
      );
    }
    if (coach1Ref.current) {
      coach1Ref.current.setAttribute(
        'transform',
        `translate(${c1.x.toFixed(2)}, ${c1.y.toFixed(2)}) rotate(${c1.angle.toFixed(2)})`
      );
    }
    if (coach2Ref.current) {
      coach2Ref.current.setAttribute(
        'transform',
        `translate(${c2.x.toFixed(2)}, ${c2.y.toFixed(2)}) rotate(${c2.angle.toFixed(2)})`
      );
    }
  };

  useEffect(() => {
    applyTrainTransform(prefersReducedMotion ? 0.88 : 0.08);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion]);

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (!prefersReducedMotion) {
      applyTrainTransform(latest);
    }
  });

  return (
    <section
      id="scene-2"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#2A2420]/10"
      style={{
        background:
          'linear-gradient(180deg, #FBF7F0 0%, #EDE7DB 22%, #DCE6DA 52%, #CEDEE2 82%, #E8EEF0 100%)',
      }}
    >
      {/* Chapter Header — Short & Fun */}
      <div className="relative z-20 pt-14 pb-4 px-5 max-w-xl mx-auto text-center">
        <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#5E8C9A] font-medium">
          Chapter 01 · Vande Bharat Express
        </p>
        <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#2A2420] leading-[1.04] mt-1">
          JAN 7 — <span className="italic font-normal text-[#C46B4D]">THE ESCAPE</span>
        </h2>
        <p className="font-script text-2xl text-[#5C524B] mt-1">
          Six friends. Twelve bags. Zero chill.
        </p>
      </div>

      {/* Vertical Winding Railway Track Canvas */}
      <div className="relative max-w-[460px] sm:max-w-[520px] mx-auto px-2 sm:px-4">
        <motion.div
          style={{ x: prefersReducedMotion ? 0 : cloudLeft }}
          aria-hidden="true"
          className="absolute top-8 left-2 z-10 pointer-events-none opacity-85"
        >
          <svg viewBox="0 0 110 40" className="w-24 h-auto text-[#FFFDF8]">
            <ellipse cx="44" cy="24" rx="32" ry="10" fill="currentColor" />
            <ellipse cx="68" cy="18" rx="22" ry="10" fill="currentColor" />
          </svg>
        </motion.div>

        <motion.div
          style={{ x: prefersReducedMotion ? 0 : cloudRight }}
          aria-hidden="true"
          className="absolute top-[46%] right-2 z-10 pointer-events-none opacity-80"
        >
          <svg viewBox="0 0 110 40" className="w-24 h-auto text-[#FFFDF8]">
            <ellipse cx="46" cy="24" rx="34" ry="10" fill="currentColor" />
            <ellipse cx="72" cy="18" rx="22" ry="9" fill="currentColor" />
          </svg>
        </motion.div>

        <svg
          viewBox="0 0 400 1290"
          className="w-full h-auto block select-none"
          aria-label="Winding railway track from Bangalore through greenery to Goa coast"
        >
          {/* Bengaluru Departure Sign & Trees */}
          <g transform="translate(242, 74)">
            <rect x="0" y="0" width="126" height="28" rx="3" fill="#F3DDA4" stroke="#2A2420" strokeWidth="1.3" />
            <line x1="63" y1="28" x2="63" y2="45" stroke="#5C524B" strokeWidth="2.5" />
            <text x="63" y="18" textAnchor="middle" fill="#2A2420" fontSize="9.5" fontWeight="700" letterSpacing="1.1" fontFamily="sans-serif">
              BENGALURU → GOA
            </text>
          </g>
          <circle cx="58" cy="135" r="20" fill="#7A8E78" opacity="0.55" />
          <circle cx="80" cy="144" r="14" fill="#8EA28C" opacity="0.65" />

          {/* Green Countryside & Misty Waterfall */}
          <path d="M0 440 Q80 380 160 432 T340 420 L400 410 L400 520 L0 520 Z" fill="#7A8E78" opacity="0.22" />
          <path d="M22 475 L64 475 L76 585 L14 585 Z" fill="#8E7E70" opacity="0.3" />
          <path d="M38 480 Q44 532 40 582" stroke="#FFFDF8" strokeWidth="8" strokeLinecap="round" opacity="0.82" />
          <circle cx="342" cy="490" r="24" fill="#7A8E78" opacity="0.55" />
          <circle cx="58" cy="730" r="20" fill="#8EA28C" opacity="0.6" />

          {/* Coastal Goa Palms & Portuguese Cottage */}
          <path d="M0 935 Q100 912 200 934 T400 928 L400 1120 L0 1120 Z" fill="#5E8C9A" opacity="0.16" />
          {[
            { x: 54, y: 890 },
            { x: 344, y: 950 },
            { x: 64, y: 1115 },
            { x: 342, y: 1140 },
          ].map((palm, i) => (
            <g key={i} transform={`translate(${palm.x}, ${palm.y})`}>
              <path d="M0 54 Q6 24 -4 0" stroke="#7A6552" strokeWidth="4.2" fill="none" strokeLinecap="round" />
              <path d="M-4 0 Q-25 -8 -34 7 Q-15 7 -4 0 Z" fill="#7A8E78" />
              <path d="M-4 0 Q18 -9 28 6 Q9 7 -4 0 Z" fill="#8EA28C" />
            </g>
          ))}

          {/* Cute Portuguese Cottage near Goa Coast */}
          <g transform="translate(278, 990)">
            <rect x="6" y="18" width="54" height="32" fill="#F3DDA4" stroke="#2A2420" strokeWidth="1.2" />
            <path d="M0 20 L33 2 L66 20 Z" fill="#C46B4D" stroke="#2A2420" strokeWidth="1.2" />
            <rect x="14" y="28" width="10" height="14" rx="5" fill="#FFFDF8" stroke="#5E8C9A" strokeWidth="1.2" />
            <rect x="34" y="28" width="14" height="22" rx="7" fill="#5E8C9A" />
          </g>

          {/* Winding Railway Tracks */}
          <path d={trainPath.svgPathD} fill="none" stroke="#DDD2C0" strokeWidth="28" strokeLinecap="round" />
          <path d={trainPath.svgPathD} fill="none" stroke="#7A6552" strokeWidth="20" strokeDasharray="4 10" />
          <path d={trainPath.svgPathD} fill="none" stroke="#3B342F" strokeWidth="12" strokeLinecap="round" />
          <path d={trainPath.svgPathD} fill="none" stroke="#EFE7D8" strokeWidth="7.5" strokeLinecap="round" />
          {prefersReducedMotion ? (
            <path
              d={trainPath.svgPathD}
              fill="none"
              stroke="#C46B4D"
              strokeWidth="2.5"
              strokeLinecap="round"
              pathLength={0.9}
            />
          ) : (
            <motion.path
              d={trainPath.svgPathD}
              fill="none"
              stroke="#C46B4D"
              strokeWidth="2.5"
              strokeLinecap="round"
              style={{ pathLength: scrollYProgress }}
            />
          )}

          {/* Goa Station Platform */}
          <g transform="translate(88, 1222)">
            <rect x="0" y="10" width="224" height="42" rx="5" fill="#FFFDF8" stroke="#2A2420" strokeWidth="1.5" />
            <text x="112" y="36" textAnchor="middle" fill="#2A2420" fontSize="11.5" fontWeight="700" letterSpacing="1.8" fontFamily="serif">
              GOA STATION
            </text>
          </g>

          {/* Articulated Vande Bharat Train (Waving Heads Inside Windows) */}
          <g ref={coach2Ref} transform="translate(200, 55) rotate(90)">
            <rect x="-21" y="-12" width="42" height="24" rx="5" fill="#FFFDF8" stroke="#2A2420" strokeWidth="1.6" />
            <line x1="-17" y1="-8" x2="17" y2="-8" stroke="#5E8C9A" strokeWidth="2.4" />
            <line x1="-17" y1="8" x2="17" y2="8" stroke="#C46B4D" strokeWidth="2" />
            <circle cx="-7" cy="0" r="3.4" fill="#241D1A" />
            <circle cx="7" cy="0" r="3.4" fill="#221B18" />
          </g>

          <g ref={coach1Ref} transform="translate(200, 100) rotate(90)">
            <rect x="-21" y="-12" width="42" height="24" rx="5" fill="#FFFDF8" stroke="#2A2420" strokeWidth="1.6" />
            <line x1="-17" y1="-8" x2="17" y2="-8" stroke="#5E8C9A" strokeWidth="2.4" />
            <line x1="-17" y1="8" x2="17" y2="8" stroke="#C46B4D" strokeWidth="2" />
            <circle cx="-7" cy="0" r="3.4" fill="#29211E" />
            <circle cx="7" cy="0" r="3.4" fill="#261F1C" />
          </g>

          <g ref={locoRef} transform="translate(200, 150) rotate(90)">
            <path d="M-21 -12 L10 -12 Q27 -10 30 0 Q27 10 10 12 L-21 12 Z" fill="#FFFDF8" stroke="#2A2420" strokeWidth="1.7" />
            <path d="M-18 -8 L12 -8" stroke="#5E8C9A" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M-18 8 L12 8" stroke="#C46B4D" strokeWidth="2" strokeLinecap="round" />
            <path d="M12 -7 Q22 -5 23 0 Q22 5 12 7 Z" fill="#2A2420" opacity="0.88" />
            <circle cx="26" cy="-5" r="2" fill="#F3DDA4" />
            <circle cx="26" cy="5" r="2" fill="#F3DDA4" />
          </g>
        </svg>
      </div>

      {/* Stepping Off Train With Luggage */}
      <motion.div
        style={{ opacity: prefersReducedMotion ? 1 : arrivalOpacity }}
        className="relative z-20 max-w-2xl mx-auto px-4 sm:px-8 pb-12 -mt-2"
      >
        <div className="postcard-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#2A2420]">
              Stepping Off in Goa
            </h3>
            <GoaPostageStamp label="ARRIVED · GOA" sub="JAN 7" className="rotate-2 shrink-0" />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-y-3 gap-x-2 justify-items-center py-3 border-y border-[#2A2420]/10 bg-[#FBF7F0]/60">
            <StorybookCharacterFigure id="karthik" pose="luggage" />
            <StorybookCharacterFigure id="madhu" pose="waving" />
            <StorybookCharacterFigure id="bijesh" pose="luggage" />
            <StorybookCharacterFigure id="purvika" pose="camera" />
            <StorybookCharacterFigure id="chikki" pose="cheering" />
            <StorybookCharacterFigure id="anush" pose="luggage" />
          </div>
        </div>
      </motion.div>
    </section>
  );
};
