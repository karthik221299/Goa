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
import {
  BeachShackBeerVignette,
  DiscoAndMusicDoodle,
  FairyLightsBunting,
  StorybookCharacterFigure,
  StorybookCharacterHead,
} from './StorybookCharacters';
import { GoaPostageStamp } from './WatercolorArt';

const NORTH_ROAD_SEGMENTS = [
  { p0: { x: 200, y: 45 }, c1: { x: 215, y: 150 }, c2: { x: 300, y: 185 }, p1: { x: 288, y: 315 } },
  { p0: { x: 288, y: 315 }, c1: { x: 274, y: 445 }, c2: { x: 106, y: 470 }, p1: { x: 116, y: 615 } },
  { p0: { x: 116, y: 615 }, c1: { x: 126, y: 760 }, c2: { x: 294, y: 785 }, p1: { x: 282, y: 935 } },
  { p0: { x: 282, y: 935 }, c1: { x: 270, y: 1075 }, c2: { x: 112, y: 1095 }, p1: { x: 132, y: 1225 } },
  { p0: { x: 132, y: 1225 }, c1: { x: 148, y: 1325 }, c2: { x: 196, y: 1355 }, p1: { x: 200, y: 1410 } },
];

export const Scene5NorthGoa: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const scooty1Ref = useRef<SVGGElement>(null);
  const scooty2Ref = useRef<SVGGElement>(null);
  const scooty3Ref = useRef<SVGGElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const roadPath = useMemo(() => createMotionPath(NORTH_ROAD_SEGMENTS, 65), []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 70%', 'end 70%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 24,
    mass: 0.45,
  });

  const headlightOpacity = useTransform(scrollYProgress, [0.58, 0.8], [0, 0.68]);

  const applyScootersTransform = (p: number) => {
    const lead = Math.min(0.99, Math.max(0.15, p));
    const s1 = roadPath.sampleAtProgress(lead);
    const s2 = roadPath.sampleAtProgress(Math.max(0.08, lead - 0.072));
    const s3 = roadPath.sampleAtProgress(Math.max(0.01, lead - 0.144));

    if (scooty1Ref.current) {
      scooty1Ref.current.setAttribute(
        'transform',
        `translate(${s1.x.toFixed(2)}, ${s1.y.toFixed(2)}) rotate(${s1.angle.toFixed(2)})`
      );
    }
    if (scooty2Ref.current) {
      scooty2Ref.current.setAttribute(
        'transform',
        `translate(${s2.x.toFixed(2)}, ${s2.y.toFixed(2)}) rotate(${s2.angle.toFixed(2)})`
      );
    }
    if (scooty3Ref.current) {
      scooty3Ref.current.setAttribute(
        'transform',
        `translate(${s3.x.toFixed(2)}, ${s3.y.toFixed(2)}) rotate(${s3.angle.toFixed(2)})`
      );
    }
  };

  useEffect(() => {
    applyScootersTransform(prefersReducedMotion ? 0.64 : 0.16);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion]);

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (!prefersReducedMotion) {
      applyScootersTransform(latest);
    }
  });

  const scootyPairs = [
    { label: 'Karthik & Madhu', ids: ['karthik', 'madhu'] as const, color: '#C46B4D' },
    { label: 'Bijesh & Chikki', ids: ['bijesh', 'chikki'] as const, color: '#5E8C9A' },
    { label: 'Purvika & Anush', ids: ['purvika', 'anush'] as const, color: '#7A8E78' },
  ];

  return (
    <section
      id="scene-5"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#2A2420]/10"
      style={{
        background:
          'linear-gradient(180deg, #FBF7F0 0%, #EFE9DC 24%, #F3DDA4 50%, #DF9B78 72%, #2B344B 90%, #232B3B 100%)',
      }}
    >
      {/* Chapter Header — Short & Fun */}
      <div className="relative z-20 pt-14 pb-5 px-4 sm:px-8 max-w-2xl mx-auto text-center space-y-4">
        <div className="inline-block bg-[#FFFDF8]/88 px-5 py-3 border border-[#2A2420]/12 shadow-xs">
          <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#C46B4D] font-medium">
            Chapter 03 · Cab North · Rent 3 Scooters · Cab Back
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#2A2420] leading-[1.04] mt-1">
            JAN 9 — <span className="italic font-normal text-[#5E8C9A]">NORTH GOA</span>
          </h2>
          <p className="font-script text-2xl text-[#5C524B] mt-1">
            &ldquo;More beaches. More chaos. Less responsibility.&rdquo;
          </p>
        </div>

        {/* 3 Scooter Pairs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-xl mx-auto">
          {scootyPairs.map((pair) => (
            <div
              key={pair.label}
              className="postcard-surface px-3 py-2 flex items-center justify-center gap-2.5"
            >
              <div className="flex items-center -space-x-1 shrink-0">
                <StorybookCharacterHead id={pair.ids[0]} size={26} />
                <StorybookCharacterHead id={pair.ids[1]} size={26} />
              </div>
              <div className="text-left">
                <span className="block w-5 h-1 rounded-full mb-0.5" style={{ backgroundColor: pair.color }} />
                <span className="font-display text-sm font-semibold text-[#2A2420] whitespace-nowrap">
                  {pair.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Vertical Winding Scooter Road */}
      <div className="relative max-w-[460px] sm:max-w-[520px] mx-auto px-2 sm:px-4">
        <svg
          viewBox="0 0 400 1470"
          className="w-full h-auto block select-none"
          aria-label="Scroll-driven scooter journey through North Goa beaches, shacks, sunset and fairy-lit nightlife"
        >
          {/* Party Bunting Flags */}
          <path d="M24 88 Q200 132 376 88" fill="none" stroke="#5C524B" strokeWidth="1.2" />
          {[60, 108, 156, 204, 252, 300, 344].map((fx, i) => {
            const colors = ['#C46B4D', '#F3DDA4', '#5E8C9A', '#7A8E78'];
            const fy = i === 3 ? 110 : i === 2 || i === 4 ? 107 : 100;
            return (
              <polygon
                key={fx}
                points={`${fx - 7},${fy} ${fx + 7},${fy} ${fx},${fy + 14}`}
                fill={colors[i % colors.length]}
                stroke="#2A2420"
                strokeOpacity="0.3"
                strokeWidth="0.8"
              />
            );
          })}

          {/* Cab -> Scooty Sign */}
          <g transform="translate(22, 175)">
            <rect x="0" y="0" width="132" height="28" rx="3" fill="#FFFDF8" stroke="#C46B4D" strokeWidth="1.3" />
            <line x1="28" y1="28" x2="28" y2="48" stroke="#5C524B" strokeWidth="2.5" />
            <text x="66" y="18" textAnchor="middle" fill="#2A2420" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
              CAB → SCOOTIES!
            </text>
          </g>

          {/* Beach Shack & Beer Bottles */}
          <g transform="translate(274, 380)">
            <rect x="6" y="22" width="76" height="42" fill="#FFFDF8" stroke="#2A2420" strokeWidth="1.2" />
            <path d="M0 24 L12 6 L76 6 L88 24 Z" fill="#5E8C9A" stroke="#2A2420" strokeWidth="1.2" />
            <line x1="28" y1="6" x2="24" y2="24" stroke="#F3DDA4" strokeWidth="5" />
            <line x1="56" y1="6" x2="60" y2="24" stroke="#C46B4D" strokeWidth="5" />
            <text x="44" y="40" textAnchor="middle" fill="#2A2420" fontSize="8" fontWeight="700" fontFamily="serif">
              SHACK
            </text>
            <rect x="8" y="52" width="24" height="3" fill="#8C6245" />
            <rect x="12" y="40" width="4" height="12" rx="1" fill="#7A8E78" stroke="#2A2420" strokeWidth="0.8" />
            <rect x="20" y="41" width="4" height="11" rx="1" fill="#A67246" stroke="#2A2420" strokeWidth="0.8" />
          </g>

          {/* Palms & Leaning Surfboard */}
          <g transform="translate(36, 520)">
            <path d="M18 64 Q22 28 10 0" stroke="#7A6552" strokeWidth="4.2" fill="none" strokeLinecap="round" />
            <path d="M10 0 Q-14 -8 -24 8 Q-4 8 10 0 Z" fill="#7A8E78" />
            <path d="M10 0 Q34 -10 44 6 Q24 8 10 0 Z" fill="#8EA28C" />
            <ellipse cx="32" cy="52" rx="5" ry="14" transform="rotate(14 32 52)" fill="#F3DDA4" stroke="#C46B4D" strokeWidth="1.1" />
          </g>

          {/* Warm Sunset Waves */}
          <circle cx="332" cy="790" r="35" fill="#F3DDA4" opacity="0.84" />
          <circle cx="332" cy="796" r="23" fill="#C46B4D" opacity="0.62" />
          <path d="M262 818 Q330 806 400 818 L400 885 L262 885 Z" fill="#5E8C9A" opacity="0.38" />

          {/* Night Palms + Warm Fairy Lights Strung Across Road */}
          <g transform="translate(36, 995)">
            <path d="M10 88 Q14 46 6 10" stroke="#5C4D40" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M6 10 Q-16 2 -26 16 Q-8 16 6 10 Z" fill="#5B705A" />
            <path d="M6 10 Q28 0 38 14 Q20 16 6 10 Z" fill="#6F846D" />
          </g>
          <g transform="translate(352, 995)">
            <path d="M10 88 Q6 46 14 10" stroke="#5C4D40" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M14 10 Q-10 2 -18 16 Q0 16 14 10 Z" fill="#5B705A" />
            <path d="M14 10 Q34 0 42 14 Q26 16 14 10 Z" fill="#6F846D" />
          </g>
          <path d="M42 1007 Q200 1058 364 1007" fill="none" stroke="#F3DDA4" strokeOpacity="0.65" strokeWidth="1.2" />
          {[74, 118, 162, 206, 250, 294, 334].map((lx, idx) => (
            <g key={lx}>
              <circle cx={lx} cy={idx === 3 ? 1032 : idx === 2 || idx === 4 ? 1029 : 1022} r="7" fill="#F3DDA4" opacity="0.3" />
              <circle cx={lx} cy={idx === 3 ? 1032 : idx === 2 || idx === 4 ? 1029 : 1022} r="3.2" fill={idx % 2 === 0 ? '#F3DDA4' : '#E59A7C'} />
            </g>
          ))}

          {/* Floating Music Notes */}
          <g fill="#F3DDA4" opacity="0.9">
            <path d="M292 1175 V1159 L305 1156 V1172" fill="none" stroke="#F3DDA4" strokeWidth="2" strokeLinecap="round" />
            <circle cx="289" cy="1175" r="3" />
            <circle cx="302" cy="1172" r="3" />
          </g>

          {/* Winding Road */}
          <path d={roadPath.svgPathD} fill="none" stroke="#E6D7BE" strokeWidth="44" strokeLinecap="round" />
          <path d={roadPath.svgPathD} fill="none" stroke="#463E38" strokeWidth="34" strokeLinecap="round" />
          <path d={roadPath.svgPathD} fill="none" stroke="#F3DDA4" strokeWidth="2.2" strokeDasharray="9 10" opacity="0.8" />

          {/* Night Cab Return Sign */}
          <g transform="translate(105, 1390)">
            <rect x="0" y="0" width="190" height="36" rx="4" fill="#FFFDF8" stroke="#F3DDA4" strokeWidth="1.5" />
            <text x="95" y="22" textAnchor="middle" fill="#2A2420" fontSize="10" fontWeight="700" letterSpacing="1.2" fontFamily="sans-serif">
              CAB BACK AT NIGHT → DABOLIM
            </text>
          </g>

          {/* 3 Scooters Animated Along Curves */}
          <g ref={scooty3Ref} transform="translate(200, 55) rotate(90)">
            <motion.path style={{ opacity: prefersReducedMotion ? 0.25 : headlightOpacity }} d="M15 -5 L52 -16 L52 16 L15 5 Z" fill="#F3DDA4" />
            <rect x="-14" y="-6" width="28" height="12" rx="6" fill="#7A8E78" stroke="#2A2420" strokeWidth="1.4" />
            <line x1="10" y1="-9" x2="10" y2="9" stroke="#2A2420" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="-6" cy="0" r="4.5" fill="#221B18" stroke="#FFFDF8" strokeWidth="0.9" />
            <circle cx="4" cy="0" r="4.8" fill="#241D1A" stroke="#CEE4F0" strokeWidth="0.9" />
          </g>

          <g ref={scooty2Ref} transform="translate(200, 100) rotate(90)">
            <motion.path style={{ opacity: prefersReducedMotion ? 0.25 : headlightOpacity }} d="M15 -5 L52 -16 L52 16 L15 5 Z" fill="#F3DDA4" />
            <rect x="-14" y="-6" width="28" height="12" rx="6" fill="#5E8C9A" stroke="#2A2420" strokeWidth="1.4" />
            <line x1="10" y1="-9" x2="10" y2="9" stroke="#2A2420" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="-6" cy="0" r="4.5" fill="#251E1B" stroke="#FFFDF8" strokeWidth="0.9" />
            <circle cx="4" cy="0" r="4.8" fill="#261F1C" stroke="#B89572" strokeWidth="0.9" />
          </g>

          <g ref={scooty1Ref} transform="translate(200, 148) rotate(90)">
            <motion.path style={{ opacity: prefersReducedMotion ? 0.25 : headlightOpacity }} d="M15 -5 L52 -16 L52 16 L15 5 Z" fill="#F3DDA4" />
            <rect x="-14" y="-6" width="28" height="12" rx="6" fill="#C46B4D" stroke="#2A2420" strokeWidth="1.4" />
            <line x1="10" y1="-9" x2="10" y2="9" stroke="#2A2420" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="-6" cy="0" r="4.5" fill="#29211E" stroke="#F4CFD8" strokeWidth="0.9" />
            <circle cx="4" cy="0" r="4.8" fill="#241D1A" stroke="#F7EFE1" strokeWidth="0.9" />
          </g>
        </svg>
      </div>

      {/* Beach Shack & Fairy Lights Nightlife Celebration */}
      <div className="relative z-20 max-w-2xl mx-auto px-4 sm:px-8 pb-14 pt-2">
        <div className="bg-[#232B3B] text-[#FBF7F0] p-5 sm:p-6 shadow-[0_20px_48px_rgba(42,36,32,0.22)] border border-[#F3DDA4]/35 relative overflow-hidden">
          <div className="-mx-5 -mt-4 mb-2">
            <FairyLightsBunting />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#FBF7F0]/15 pb-3 mb-4">
            <div>
              <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-[#F3DDA4]">
                Shack Night · Drinks &amp; Dancing
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#FBF7F0]">
                Fairy Lights &amp; Clinking Glasses
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <DiscoAndMusicDoodle />
              <BeachShackBeerVignette className="w-20 shrink-0" />
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-y-3 gap-x-2 justify-items-center py-3 bg-[#FBF7F0]/95 text-[#2A2420] px-2">
            <StorybookCharacterFigure id="karthik" pose="clinking" />
            <StorybookCharacterFigure id="madhu" pose="dancing" />
            <StorybookCharacterFigure id="bijesh" pose="sitting" />
            <StorybookCharacterFigure id="purvika" pose="camera" />
            <StorybookCharacterFigure id="chikki" pose="dancing" />
            <StorybookCharacterFigure id="anush" pose="clinking" />
          </div>

          <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="font-script text-xl text-[#F3DDA4] text-center sm:text-left">
              &ldquo;Sitting together at the shack, then a sleepy cab back to Dabolim.&rdquo;
            </p>
            <GoaPostageStamp label="NORTH GOA" sub="JAN 9" className="rotate-2 shrink-0" />
          </div>
        </div>
      </div>
    </section>
  );
};
