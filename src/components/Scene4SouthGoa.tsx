import React, { useEffect, useMemo, useRef } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { RoadStop } from '../types';
import { createMotionPath } from '../utils/svgMotionPath';
import { RoadtripMusicBar } from './RoadtripMusicBar';
import { StorybookCharacterFigure } from './StorybookCharacters';
import { GoaPostageStamp } from './WatercolorArt';

interface Scene4SouthGoaProps {
  stops: RoadStop[];
  onUpdateStop: (stopId: string, name: string, note: string) => void;
}

const SOUTH_ROAD_SEGMENTS = [
  { p0: { x: 200, y: 45 }, c1: { x: 185, y: 145 }, c2: { x: 102, y: 180 }, p1: { x: 112, y: 315 } },
  { p0: { x: 112, y: 315 }, c1: { x: 122, y: 450 }, c2: { x: 294, y: 465 }, p1: { x: 286, y: 615 } },
  { p0: { x: 286, y: 615 }, c1: { x: 278, y: 765 }, c2: { x: 106, y: 785 }, p1: { x: 118, y: 935 } },
  { p0: { x: 118, y: 935 }, c1: { x: 130, y: 1075 }, c2: { x: 288, y: 1095 }, p1: { x: 272, y: 1225 } },
  { p0: { x: 272, y: 1225 }, c1: { x: 258, y: 1325 }, c2: { x: 205, y: 1355 }, p1: { x: 200, y: 1410 } },
];

export const Scene4SouthGoa: React.FC<Scene4SouthGoaProps> = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const suvRef = useRef<SVGGElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const roadPath = useMemo(() => createMotionPath(SOUTH_ROAD_SEGMENTS, 65), []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 70%', 'end 70%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 24,
    mass: 0.45,
  });

  const headlightOpacity = useTransform(scrollYProgress, [0.7, 0.88], [0, 0.72]);
  const cloudDrift = useTransform(scrollYProgress, [0, 1], [-12, 18]);

  const applySuvTransform = (p: number) => {
    const clamped = Math.min(0.98, Math.max(0.04, p));
    const pt = roadPath.sampleAtProgress(clamped);
    if (suvRef.current) {
      suvRef.current.setAttribute(
        'transform',
        `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) rotate(${pt.angle.toFixed(2)})`
      );
    }
  };

  useEffect(() => {
    applySuvTransform(prefersReducedMotion ? 0.56 : 0.05);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion]);

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (!prefersReducedMotion) {
      applySuvTransform(latest);
    }
  });

  return (
    <section
      id="scene-4"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#2A2420]/10"
      style={{
        background:
          'linear-gradient(180deg, #E2ECEF 0%, #FBF7F0 24%, #F6E6C6 54%, #DF9B78 78%, #2C364F 96%, #232B3B 100%)',
      }}
    >
      {/* Chapter Header — Short & Visual */}
      <div className="relative z-20 pt-14 pb-5 px-4 sm:px-8 max-w-2xl mx-auto text-center space-y-4">
        <div className="inline-block bg-[#FFFDF8]/88 px-5 py-3 border border-[#2A2420]/12 shadow-xs">
          <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#5E8C9A] font-medium">
            Chapter 02 · Self-Drive SUV · Karthik Driving
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#2A2420] leading-[1.04] mt-1">
            JAN 8 — <span className="italic font-normal text-[#C46B4D]">SOUTH GOA</span>
          </h2>
          <p className="font-script text-2xl text-[#5C524B] mt-1">
            &ldquo;Slow mornings. Long drives. Beach sunsets.&rdquo;
          </p>
        </div>

        {/* Six Friends Getting Ready */}
        <div className="postcard-surface p-4 max-w-xl mx-auto">
          <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#7A8E78] mb-2">
            Morning · Getting Ready &amp; Hopping In
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 justify-items-center">
            <StorybookCharacterFigure id="karthik" pose="waving" scale={0.92} />
            <StorybookCharacterFigure id="madhu" pose="beach" scale={0.92} />
            <StorybookCharacterFigure id="bijesh" pose="standing" scale={0.92} />
            <StorybookCharacterFigure id="purvika" pose="camera" scale={0.92} />
            <StorybookCharacterFigure id="chikki" pose="cheering" scale={0.92} />
            <StorybookCharacterFigure id="anush" pose="standing" scale={0.92} />
          </div>
        </div>

        <RoadtripMusicBar />
      </div>

      {/* Vertical Winding South Goa Coastal Road */}
      <div className="relative max-w-[460px] sm:max-w-[520px] mx-auto px-2 sm:px-4">
        <motion.div
          style={{ x: prefersReducedMotion ? 0 : cloudDrift }}
          aria-hidden="true"
          className="absolute top-6 right-4 z-10 pointer-events-none opacity-80"
        >
          <svg viewBox="0 0 110 40" className="w-24 h-auto text-[#FFFDF8]">
            <ellipse cx="44" cy="24" rx="30" ry="10" fill="currentColor" />
            <ellipse cx="68" cy="18" rx="22" ry="9" fill="currentColor" />
          </svg>
        </motion.div>

        <svg
          viewBox="0 0 400 1470"
          className="w-full h-auto block select-none"
          aria-label="Winding South Goa road with SUV driven by Karthik past Portuguese houses, cafes, food, beaches, and sunset"
        >
          {/* Beach & Waves */}
          <path d="M0 95 Q55 135 42 215 T0 310 Z" fill="#5E8C9A" opacity="0.28" />
          <path d="M0 115 Q42 150 30 215 T0 295" fill="none" stroke="#FFFDF8" strokeWidth="3" opacity="0.8" />
          <g transform="translate(46, 200)">
            <path d="M0 52 Q6 24 -5 0" stroke="#7A6552" strokeWidth="4.2" fill="none" strokeLinecap="round" />
            <path d="M-5 0 Q-26 -8 -35 8 Q-15 8 -5 0 Z" fill="#7A8E78" />
            <path d="M-5 0 Q18 -10 27 6 Q9 8 -5 0 Z" fill="#8EA28C" />
          </g>

          {/* Portuguese Houses with Colourful Windows */}
          <g transform="translate(22, 420)">
            <rect x="4" y="20" width="60" height="40" fill="#F3DDA4" stroke="#2A2420" strokeWidth="1.2" />
            <path d="M0 22 L34 3 L68 22 Z" fill="#C46B4D" stroke="#2A2420" strokeWidth="1.2" />
            <rect x="14" y="34" width="11" height="16" rx="5.5" fill="#5E8C9A" stroke="#FFFDF8" strokeWidth="1.4" />
            <rect x="38" y="32" width="14" height="28" rx="7" fill="#7A8E78" stroke="#FFFDF8" strokeWidth="1.4" />
          </g>

          {/* Cute Cafe & Food Vignette */}
          <g transform="translate(292, 395)">
            <rect x="8" y="24" width="66" height="40" fill="#FFFDF8" stroke="#2A2420" strokeWidth="1.2" />
            <path d="M2 24 L12 10 L70 10 L80 24 Z" fill="#C46B4D" stroke="#2A2420" strokeWidth="1.2" />
            <line x1="25" y1="10" x2="22" y2="24" stroke="#FFFDF8" strokeWidth="4" />
            <line x1="48" y1="10" x2="48" y2="24" stroke="#FFFDF8" strokeWidth="4" />
            <text x="41" y="48" textAnchor="middle" fill="#2A2420" fontSize="8" fontWeight="700" fontFamily="serif">
              CAFE
            </text>
          </g>

          {/* Coffee & Croissant / Goan Food Doodle */}
          <g transform="translate(36, 560)">
            <rect x="0" y="0" width="54" height="36" rx="4" fill="#FFFDF8" stroke="#C46B4D" strokeWidth="1.2" />
            <circle cx="18" cy="18" r="8" fill="#E9C87B" stroke="#2A2420" strokeWidth="1" />
            <rect x="31" y="13" width="13" height="12" rx="2" fill="#5E8C9A" stroke="#2A2420" strokeWidth="1" />
            <path d="M35 9 Q37 5 35 2" stroke="#C46B4D" strokeWidth="1.2" fill="none" />
          </g>

          {/* Afternoon Beach Cove */}
          <path d="M400 725 Q325 780 344 880 T400 985 Z" fill="#5E8C9A" opacity="0.32" />
          <g transform="translate(342, 835)">
            <path d="M0 10 Q16 20 32 10 L26 5 L6 5 Z" fill="#C46B4D" stroke="#2A2420" strokeWidth="1" />
            <line x1="16" y1="5" x2="16" y2="-9" stroke="#2A2420" strokeWidth="1.2" />
            <path d="M16 -9 L27 2 L16 2 Z" fill="#FFFDF8" />
          </g>

          {/* Sunset Horizon */}
          <circle cx="68" cy="1085" r="36" fill="#F3DDA4" opacity="0.86" />
          <circle cx="68" cy="1092" r="24" fill="#C46B4D" opacity="0.62" />
          <path d="M0 1110 Q72 1096 128 1126 L108 1175 L0 1175 Z" fill="#3B3531" opacity="0.42" />

          {/* Night Stars */}
          <circle cx="330" cy="1290" r="2" fill="#F3DDA4" opacity="0.85" />
          <circle cx="72" cy="1335" r="2.2" fill="#F3DDA4" opacity="0.85" />
          <circle cx="315" cy="1370" r="2" fill="#F3DDA4" opacity="0.85" />

          {/* Winding Road */}
          <path d={roadPath.svgPathD} fill="none" stroke="#E6D7BE" strokeWidth="44" strokeLinecap="round" />
          <path d={roadPath.svgPathD} fill="none" stroke="#4A423C" strokeWidth="34" strokeLinecap="round" />
          <path d={roadPath.svgPathD} fill="none" stroke="#F3DDA4" strokeWidth="2.4" strokeDasharray="10 10" opacity="0.85" />

          {/* SUV with Karthik Driving + All 5 Friends Inside */}
          <g ref={suvRef} transform="translate(200, 65) rotate(90)">
            <motion.g style={{ opacity: prefersReducedMotion ? 0.25 : headlightOpacity }}>
              <path d="M26 -10 L92 -28 L92 0 L26 -4 Z" fill="#F3DDA4" />
              <path d="M26 4 L92 0 L92 28 L26 10 Z" fill="#F3DDA4" />
            </motion.g>
            <ellipse cx="0" cy="2" rx="30" ry="18" fill="rgba(42,36,32,0.28)" />
            <rect x="-20" y="-17" width="11" height="4" rx="1.5" fill="#2A2420" />
            <rect x="-20" y="13" width="11" height="4" rx="1.5" fill="#2A2420" />
            <rect x="11" y="-17" width="11" height="4" rx="1.5" fill="#2A2420" />
            <rect x="11" y="13" width="11" height="4" rx="1.5" fill="#2A2420" />
            <rect x="-32" y="-7" width="5" height="14" rx="2" fill="#2A2420" />
            <rect x="-28" y="-15" width="56" height="30" rx="7" fill="#5E8C9A" stroke="#2A2420" strokeWidth="1.6" />
            <rect x="-20" y="-11" width="34" height="22" rx="4" fill="#FBF7F0" stroke="#2A2420" strokeWidth="1.2" />
            <path d="M14 -11 L22 -9 L22 9 L14 11 Z" fill="#D6E5EA" stroke="#2A2420" strokeWidth="1" />
            <circle cx="-13" cy="-7" r="3.4" fill="#241D1A" />
            <circle cx="-13" cy="0" r="3.4" fill="#251E1B" />
            <circle cx="-13" cy="7" r="3.4" fill="#221B18" />
            <circle cx="-3" cy="-5.5" r="3.5" fill="#261F1C" />
            <circle cx="-3" cy="5.5" r="3.5" fill="#29211E" />
            <circle cx="8" cy="5" r="3.8" fill="#241D1A" />
            <circle cx="11" cy="5" r="2.2" fill="none" stroke="#EAE3D5" strokeWidth="0.9" />
            <ellipse cx="-12" cy="-12" rx="14" ry="3.2" fill="#F3DDA4" stroke="#C46B4D" strokeWidth="1" />
            <circle cx="27.5" cy="-9" r="2.2" fill="#F3DDA4" />
            <circle cx="27.5" cy="9" r="2.2" fill="#F3DDA4" />
          </g>
        </svg>
      </div>

      {/* Beach Sunset Closer */}
      <div className="relative z-20 max-w-2xl mx-auto px-4 sm:px-8 pb-14 pt-2">
        <div className="postcard-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#2A2420]">
              Golden Hour by the Cove
            </h3>
            <GoaPostageStamp label="SOUTH GOA" sub="JAN 8" className="-rotate-2 shrink-0" />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 justify-items-center py-3 border-y border-[#2A2420]/10 bg-[#FBF7F0]/60">
            <StorybookCharacterFigure id="karthik" pose="beach" />
            <StorybookCharacterFigure id="madhu" pose="cheering" />
            <StorybookCharacterFigure id="bijesh" pose="beach" />
            <StorybookCharacterFigure id="purvika" pose="camera" />
            <StorybookCharacterFigure id="chikki" pose="waving" />
            <StorybookCharacterFigure id="anush" pose="clinking" />
          </div>
        </div>
      </div>
    </section>
  );
};
