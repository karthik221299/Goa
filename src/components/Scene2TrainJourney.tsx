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
import { StorybookCharacterFigure, StorybookCharacterHead } from './StorybookCharacters';
import { GoaPostageStamp } from './WatercolorArt';

const TRAIN_SEGMENTS = [
  { p0: { x: 200, y: 55 }, c1: { x: 210, y: 170 }, c2: { x: 300, y: 210 }, p1: { x: 292, y: 340 } },
  { p0: { x: 292, y: 340 }, c1: { x: 282, y: 470 }, c2: { x: 108, y: 495 }, p1: { x: 112, y: 650 } },
  { p0: { x: 112, y: 650 }, c1: { x: 116, y: 800 }, c2: { x: 295, y: 825 }, p1: { x: 285, y: 980 } },
  { p0: { x: 285, y: 980 }, c1: { x: 274, y: 1120 }, c2: { x: 120, y: 1150 }, p1: { x: 145, y: 1275 } },
  { p0: { x: 145, y: 1275 }, c1: { x: 162, y: 1345 }, c2: { x: 196, y: 1370 }, p1: { x: 200, y: 1425 } },
];

export const Scene2TrainJourney: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const locoRef = useRef<SVGGElement>(null);
  const coach1Ref = useRef<SVGGElement>(null);
  const coach2Ref = useRef<SVGGElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const trainPath = useMemo(() => createMotionPath(TRAIN_SEGMENTS, 70), []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 65%', 'end 70%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.45,
  });

  const cloudDriftLeft = useTransform(scrollYProgress, [0, 1], [-18, 28]);
  const cloudDriftRight = useTransform(scrollYProgress, [0, 1], [22, -24]);
  const birdsY = useTransform(scrollYProgress, [0, 1], [15, -35]);
  const arrivalOpacity = useTransform(scrollYProgress, [0.74, 0.92], [0.25, 1]);

  const applyTrainTransform = (p: number) => {
    const clamped = Math.min(1, Math.max(0.06, p));
    const head = trainPath.sampleAtProgress(clamped);
    const c1 = trainPath.sampleAtProgress(Math.max(0.02, clamped - 0.048));
    const c2 = trainPath.sampleAtProgress(Math.max(0, clamped - 0.096));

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
          'linear-gradient(180deg, #FBF7F0 0%, #EDE7DB 18%, #DCE6DA 46%, #CEDEE2 74%, #E8EEF0 100%)',
      }}
    >
      {/* Chapter Editorial Header */}
      <div className="relative z-20 pt-14 pb-6 px-5 sm:px-8 max-w-2xl mx-auto text-center">
        <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#5E8C9A] font-medium">
          Chapter I · January 7 · Bangalore to Goa
        </p>
        <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#2A2420] leading-[1.04] mt-1.5">
          The Vande Bharat <span className="italic font-normal text-[#C46B4D]">Escape</span>
        </h2>
        <p className="font-script text-xl sm:text-2xl text-[#5C524B] mt-1.5">
          Scroll down to guide our train down the winding tracks through the Western Ghats into Goa.
        </p>
      </div>

      {/* Vertical Illustrated Storybook Railway Map */}
      <div className="relative max-w-[480px] sm:max-w-[540px] mx-auto px-2 sm:px-4">
        {/* Drifting Watercolor Clouds (Parallax) */}
        <motion.div
          style={{ x: prefersReducedMotion ? 0 : cloudDriftLeft }}
          aria-hidden="true"
          className="absolute top-12 left-2 z-10 pointer-events-none opacity-85"
        >
          <svg viewBox="0 0 120 44" className="w-24 sm:w-32 h-auto text-[#FFFDF8]">
            <ellipse cx="48" cy="26" rx="34" ry="11" fill="currentColor" />
            <ellipse cx="74" cy="20" rx="22" ry="11" fill="currentColor" />
          </svg>
        </motion.div>

        <motion.div
          style={{ x: prefersReducedMotion ? 0 : cloudDriftRight }}
          aria-hidden="true"
          className="absolute top-[42%] right-3 z-10 pointer-events-none opacity-80"
        >
          <svg viewBox="0 0 120 44" className="w-24 sm:w-32 h-auto text-[#FFFDF8]">
            <ellipse cx="52" cy="26" rx="36" ry="11" fill="currentColor" />
            <ellipse cx="80" cy="20" rx="24" ry="10" fill="currentColor" />
          </svg>
        </motion.div>

        <motion.div
          style={{ y: prefersReducedMotion ? 0 : birdsY }}
          aria-hidden="true"
          className="absolute top-[68%] left-6 z-10 pointer-events-none opacity-65"
        >
          <svg viewBox="0 0 70 30" className="w-16 h-auto text-[#5C524B]">
            <path d="M6 16 Q13 9 20 16 Q27 9 34 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M36 9 Q41 4 46 9 Q51 4 56 9" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </motion.div>

        {/* Main SVG Winding Track + Scenic Gouache Backdrop + Articulated Train */}
        <svg
          viewBox="0 0 400 1490"
          className="w-full h-auto block select-none"
          aria-label="Winding railway journey from Bangalore through Western Ghats to Goa"
        >
          {/* ZONE 1: Bangalore City & Departure (Top) */}
          <g opacity="0.92">
            {/* Soft Bengaluru skyline cottages & clocktower */}
            <rect x="26" y="42" width="38" height="46" fill="#E3D7C4" stroke="#2A2420" strokeOpacity="0.22" strokeWidth="1" />
            <rect x="68" y="28" width="28" height="60" fill="#D4C7B2" stroke="#2A2420" strokeOpacity="0.22" strokeWidth="1" />
            <circle cx="82" cy="42" r="5" fill="#FFFDF8" stroke="#C46B4D" strokeWidth="1" />
            <rect x="304" y="48" width="62" height="36" rx="2" fill="#EDE3D1" stroke="#2A2420" strokeOpacity="0.2" />
            {/* Station Signpost: Bengaluru */}
            <g transform="translate(244, 96)">
              <rect x="0" y="0" width="124" height="28" rx="3" fill="#F3DDA4" stroke="#2A2420" strokeWidth="1.3" />
              <line x1="62" y1="28" x2="62" y2="46" stroke="#5C524B" strokeWidth="2.5" />
              <text x="62" y="18" textAnchor="middle" fill="#2A2420" fontSize="10" fontWeight="700" letterSpacing="1.2" fontFamily="sans-serif">
                BLR · 06:15 AM
              </text>
            </g>
            {/* Fluffy Bengaluru park trees */}
            <circle cx="54" cy="148" r="20" fill="#7A8E78" opacity="0.55" />
            <circle cx="76" cy="156" r="15" fill="#8EA28C" opacity="0.65" />
          </g>

          {/* ZONE 2: Western Ghats Countryside & Dudhsagar Bridge (Middle) */}
          <g>
            {/* Layered sage hills */}
            <path d="M0 490 Q70 420 140 480 T290 470 L400 455 L400 570 L0 570 Z" fill="#7A8E78" opacity="0.22" />
            <path d="M0 780 Q95 720 190 775 T400 755 L400 865 L0 865 Z" fill="#7A8E78" opacity="0.26" />

            {/* Dudhsagar-inspired misty waterfall on left cliff */}
            <path d="M18 520 L66 520 L80 650 L10 650 Z" fill="#8E7E70" opacity="0.32" />
            <path d="M36 526 Q42 585 38 646" stroke="#FFFDF8" strokeWidth="9" strokeLinecap="round" opacity="0.82" />
            <path d="M48 530 Q52 590 49 646" stroke="#D6E5EA" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
            <ellipse cx="43" cy="648" rx="26" ry="7" fill="#FFFDF8" opacity="0.7" />

            {/* Countryside Signpost */}
            <g transform="translate(226, 495)">
              <rect x="0" y="0" width="142" height="30" rx="3" fill="#FFFDF8" stroke="#7A8E78" strokeWidth="1.4" />
              <line x1="28" y1="30" x2="28" y2="52" stroke="#5C524B" strokeWidth="2.5" />
              <text x="71" y="13" textAnchor="middle" fill="#7A8E78" fontSize="8.5" fontWeight="700" letterSpacing="1.3" fontFamily="sans-serif">
                WESTERN GHATS
              </text>
              <text x="71" y="24" textAnchor="middle" fill="#2A2420" fontSize="9.5" fontStyle="italic" fontFamily="serif">
                Chai &amp; tunnel cheers
              </text>
            </g>

            {/* Railway Signal & Crossing Sign */}
            <g transform="translate(328, 690)">
              <line x1="16" y1="6" x2="16" y2="48" stroke="#2A2420" strokeWidth="2.5" />
              <rect x="7" y="4" width="18" height="26" rx="5" fill="#2A2420" />
              <circle cx="16" cy="12" r="3.5" fill="#C46B4D" />
              <circle cx="16" cy="22" r="3.5" fill="#7A8E78" />
            </g>

            {/* Tropical Ghats Trees */}
            {[
              { x: 46, y: 340, r: 22 },
              { x: 342, y: 585, r: 24 },
              { x: 58, y: 855, r: 21 },
            ].map((tree, idx) => (
              <g key={idx} transform={`translate(${tree.x}, ${tree.y})`}>
                <line x1="0" y1="0" x2="0" y2="26" stroke="#7A6552" strokeWidth="3.5" />
                <circle cx="0" cy="-6" r={tree.r} fill="#7A8E78" opacity="0.58" />
                <circle cx="-10" cy="-2" r={tree.r * 0.68} fill="#8EA28C" opacity="0.65" />
              </g>
            ))}
          </g>

          {/* ZONE 3: Goa Coastal Palms & Terracotta Cottages (Bottom) */}
          <g>
            {/* Ocean Wash */}
            <path d="M0 1120 Q95 1095 200 1118 T400 1110 L400 1300 L0 1300 Z" fill="#5E8C9A" opacity="0.16" />

            {/* Coconut Palms */}
            {[
              { x: 52, y: 1020 },
              { x: 342, y: 1095 },
              { x: 64, y: 1290 },
              { x: 344, y: 1320 },
            ].map((palm, i) => (
              <g key={i} transform={`translate(${palm.x}, ${palm.y})`}>
                <path d="M0 58 Q6 28 -4 0" stroke="#7A6552" strokeWidth="4.5" fill="none" strokeLinecap="round" />
                <path d="M-4 0 Q-26 -8 -36 8 Q-16 8 -4 0 Z" fill="#7A8E78" />
                <path d="M-4 0 Q20 -10 30 6 Q10 8 -4 0 Z" fill="#8EA28C" />
                <path d="M-4 0 Q-16 -24 -28 -18 Q-12 -10 -4 0 Z" fill="#6F846D" />
              </g>
            ))}

            {/* Cute Goan Cottage */}
            <g transform="translate(278, 1170)">
              <rect x="6" y="18" width="54" height="34" fill="#F3DDA4" stroke="#2A2420" strokeWidth="1.2" />
              <path d="M0 20 L33 2 L66 20 Z" fill="#C46B4D" stroke="#2A2420" strokeWidth="1.2" />
              <rect x="25" y="30" width="14" height="22" rx="7" fill="#5E8C9A" />
            </g>

            {/* Goa Station Board */}
            <g transform="translate(20, 1210)">
              <rect x="0" y="0" width="118" height="32" rx="3" fill="#F3DDA4" stroke="#2A2420" strokeWidth="1.4" />
              <line x1="22" y1="32" x2="22" y2="52" stroke="#5C524B" strokeWidth="2.5" />
              <text x="59" y="14" textAnchor="middle" fill="#C46B4D" fontSize="8.5" fontWeight="700" letterSpacing="1.2" fontFamily="sans-serif">
                MADGAON · GOA
              </text>
              <text x="59" y="25" textAnchor="middle" fill="#2A2420" fontSize="9.5" fontStyle="italic" fontFamily="serif">
                Salt air ahead
              </text>
            </g>
          </g>

          {/* WINDING RAILWAY TRACKS */}
          <g>
            {/* Gravel ballast bed */}
            <path
              d={trainPath.svgPathD}
              fill="none"
              stroke="#DDD2C0"
              strokeWidth="28"
              strokeLinecap="round"
            />
            {/* Wooden sleepers / ties */}
            <path
              d={trainPath.svgPathD}
              fill="none"
              stroke="#7A6552"
              strokeWidth="20"
              strokeDasharray="4 10"
            />
            {/* Twin steel rails (outer dark rail stroke + inner light bed) */}
            <path
              d={trainPath.svgPathD}
              fill="none"
              stroke="#3B342F"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d={trainPath.svgPathD}
              fill="none"
              stroke="#EFE7D8"
              strokeWidth="7.5"
              strokeLinecap="round"
            />
            {/* Scroll progress glow thread down center of track */}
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
          </g>

          {/* Station Arrival Platform at End of Track */}
          <g transform="translate(80, 1412)">
            <rect x="0" y="14" width="240" height="46" rx="6" fill="#FFFDF8" stroke="#2A2420" strokeWidth="1.5" />
            <rect x="12" y="20" width="216" height="6" rx="2" fill="#5E8C9A" opacity="0.28" />
            <text x="120" y="45" textAnchor="middle" fill="#2A2420" fontSize="12" fontWeight="700" letterSpacing="2" fontFamily="serif">
              GOA STATION PLATFORM
            </text>
          </g>

          {/* ARTICULATED VANDE BHARAT EXPRESS (3 Curved Coaches Following Path) */}
          {/* Rear Coach C7 */}
          <g ref={coach2Ref} transform="translate(200, 60) rotate(90)">
            <rect x="-22" y="-12" width="44" height="24" rx="5" fill="#FFFDF8" stroke="#2A2420" strokeWidth="1.6" />
            <line x1="-18" y1="-8" x2="18" y2="-8" stroke="#5E8C9A" strokeWidth="2.4" />
            <line x1="-18" y1="8" x2="18" y2="8" stroke="#C46B4D" strokeWidth="2" />
            <rect x="-13" y="-4" width="10" height="8" rx="2" fill="#D6E5EA" stroke="#2A2420" strokeWidth="0.9" />
            <rect x="3" y="-4" width="10" height="8" rx="2" fill="#D6E5EA" stroke="#2A2420" strokeWidth="0.9" />
            {/* Tiny heads inside Coach C7 */}
            <circle cx="-8" cy="0" r="3" fill="#241D1A" />
            <circle cx="8" cy="0" r="3" fill="#211B18" />
          </g>

          {/* Middle Coach C6 */}
          <g ref={coach1Ref} transform="translate(200, 110) rotate(90)">
            <rect x="-22" y="-12" width="44" height="24" rx="5" fill="#FFFDF8" stroke="#2A2420" strokeWidth="1.6" />
            <line x1="-18" y1="-8" x2="18" y2="-8" stroke="#5E8C9A" strokeWidth="2.4" />
            <line x1="-18" y1="8" x2="18" y2="8" stroke="#C46B4D" strokeWidth="2" />
            <rect x="-13" y="-4" width="10" height="8" rx="2" fill="#D6E5EA" stroke="#2A2420" strokeWidth="0.9" />
            <rect x="3" y="-4" width="10" height="8" rx="2" fill="#D6E5EA" stroke="#2A2420" strokeWidth="0.9" />
            <circle cx="-8" cy="0" r="3" fill="#261F1C" />
            <circle cx="8" cy="0" r="3" fill="#251E1B" />
          </g>

          {/* Aerodynamic Vande Bharat Locomotive Nose */}
          <g ref={locoRef} transform="translate(200, 165) rotate(90)">
            <path
              d="M-22 -12 L10 -12 Q28 -10 31 0 Q28 10 10 12 L-22 12 Z"
              fill="#FFFDF8"
              stroke="#2A2420"
              strokeWidth="1.7"
            />
            <path d="M-19 -8 L12 -8" stroke="#5E8C9A" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M-19 8 L12 8" stroke="#C46B4D" strokeWidth="2" strokeLinecap="round" />
            {/* Nose cockpit windshield */}
            <path d="M12 -7 Q23 -5 24 0 Q23 5 12 7 Z" fill="#2A2420" opacity="0.88" />
            {/* Front twin warm headlights */}
            <circle cx="27" cy="-5" r="2.2" fill="#F3DDA4" />
            <circle cx="27" cy="5" r="2.2" fill="#F3DDA4" />
            <path d="M29 -7 L46 -13 L46 -1 L29 -3 Z" fill="#F3DDA4" opacity="0.28" />
            <path d="M29 3 L46 1 L46 13 L29 7 Z" fill="#F3DDA4" opacity="0.28" />
          </g>
        </svg>
      </div>

      {/* Arrival Finale: All Six Illustrated Characters Stepping Off with Luggage */}
      <motion.div
        style={{ opacity: prefersReducedMotion ? 1 : arrivalOpacity }}
        className="relative z-20 max-w-2xl mx-auto px-4 sm:px-8 pb-16 -mt-2"
      >
        <div className="postcard-surface p-5 sm:p-7 relative">
          <div className="flex items-start justify-between gap-2 mb-4">
            <div>
              <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-[#7A8E78] font-medium">
                Arrived Safely in Goa
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#2A2420] mt-0.5">
                Six Friends, Twelve Bags &amp; Coastal Air
              </h3>
            </div>
            <GoaPostageStamp label="ARRIVED · GOA" sub="PLATFORM 01" className="rotate-2 shrink-0" />
          </div>

          {/* All Six Consistent Storybook Sprites Getting Off the Train */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-y-4 gap-x-2 justify-items-center py-3 border-y border-[#2A2420]/10 bg-[#FBF7F0]/60">
            <StorybookCharacterFigure id="karthik" pose="luggage" />
            <StorybookCharacterFigure id="madhu" pose="waving" />
            <StorybookCharacterFigure id="bijesh" pose="luggage" />
            <StorybookCharacterFigure id="purvika" pose="camera" />
            <StorybookCharacterFigure id="chikki" pose="cheering" />
            <StorybookCharacterFigure id="anush" pose="waving" />
          </div>

          <div className="mt-4 flex items-center justify-center gap-3 flex-wrap">
            {(['karthik', 'madhu', 'bijesh', 'purvika', 'chikki', 'anush'] as const).map((id) => (
              <div key={id} className="opacity-90">
                <StorybookCharacterHead id={id} size={26} />
              </div>
            ))}
          </div>

          <p className="font-script text-xl sm:text-2xl text-center text-[#C46B4D] mt-3">
            &ldquo;Step onto the platform, breathe the salt air, and immediately lose someone’s sunglasses.&rdquo;
          </p>
        </div>
      </motion.div>
    </section>
  );
};
