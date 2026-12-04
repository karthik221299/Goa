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
  { p0: { x: 200, y: 45 }, c1: { x: 215, y: 165 }, c2: { x: 306, y: 205 }, p1: { x: 292, y: 345 } },
  { p0: { x: 292, y: 345 }, c1: { x: 278, y: 485 }, c2: { x: 102, y: 515 }, p1: { x: 112, y: 675 } },
  { p0: { x: 112, y: 675 }, c1: { x: 122, y: 830 }, c2: { x: 298, y: 855 }, p1: { x: 286, y: 1015 } },
  { p0: { x: 286, y: 1015 }, c1: { x: 274, y: 1170 }, c2: { x: 106, y: 1190 }, p1: { x: 126, y: 1345 } },
  { p0: { x: 126, y: 1345 }, c1: { x: 144, y: 1455 }, c2: { x: 196, y: 1490 }, p1: { x: 200, y: 1575 } },
];

export const Scene5NorthGoa: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const scooty1Ref = useRef<SVGGElement>(null);
  const scooty2Ref = useRef<SVGGElement>(null);
  const scooty3Ref = useRef<SVGGElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const roadPath = useMemo(() => createMotionPath(NORTH_ROAD_SEGMENTS, 70), []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 65%', 'end 70%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.45,
  });

  const headlightOpacity = useTransform(scrollYProgress, [0.58, 0.8], [0, 0.68]);
  const palmDrift = useTransform(scrollYProgress, [0, 1], [-14, 18]);

  const applyScootersTransform = (p: number) => {
    const lead = Math.min(0.99, Math.max(0.14, p));
    const s1 = roadPath.sampleAtProgress(lead);
    const s2 = roadPath.sampleAtProgress(Math.max(0.07, lead - 0.068));
    const s3 = roadPath.sampleAtProgress(Math.max(0.01, lead - 0.136));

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
    applyScootersTransform(prefersReducedMotion ? 0.62 : 0.15);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion]);

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (!prefersReducedMotion) {
      applyScootersTransform(latest);
    }
  });

  const scootyPairs = [
    {
      label: 'Karthik & Madhu',
      ids: ['karthik', 'madhu'] as const,
      color: '#C46B4D',
    },
    {
      label: 'Bijesh & Chikki',
      ids: ['bijesh', 'chikki'] as const,
      color: '#5E8C9A',
    },
    {
      label: 'Purvika & Anush',
      ids: ['purvika', 'anush'] as const,
      color: '#7A8E78',
    },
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
      {/* Chapter IV Header */}
      <div className="relative z-20 pt-14 pb-6 px-4 sm:px-8 max-w-3xl mx-auto text-center space-y-4">
        <div className="inline-block bg-[#FFFDF8]/85 px-4 py-2.5 border border-[#2A2420]/12 shadow-xs">
          <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#C46B4D] font-medium">
            Chapter IV · January 9 · North Goa Scooters &amp; Dusk
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#2A2420] leading-[1.04] mt-1">
            Three Scooters, Shacks <span className="italic font-normal text-[#5E8C9A]">&amp; Fairy Lights</span>
          </h2>
          <p className="font-script text-xl text-[#5C524B] mt-1">
            Morning cab northwards, three rented scooters by noon, and barefoot cheers by nightfall.
          </p>
        </div>

        {/* Scooter Squad Pairings Legend */}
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
                <span
                  className="block w-5 h-1 rounded-full mb-0.5"
                  style={{ backgroundColor: pair.color }}
                />
                <span className="font-display text-sm font-semibold text-[#2A2420] whitespace-nowrap">
                  {pair.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Vertical Winding North Goa Scooter & Beach Shack Map */}
      <div className="relative max-w-[480px] sm:max-w-[540px] mx-auto px-2 sm:px-4">
        <motion.div
          style={{ x: prefersReducedMotion ? 0 : palmDrift }}
          aria-hidden="true"
          className="absolute top-12 left-4 z-10 pointer-events-none opacity-80"
        >
          <svg viewBox="0 0 110 40" className="w-24 h-auto text-[#FFFDF8]">
            <ellipse cx="44" cy="24" rx="30" ry="10" fill="currentColor" />
            <ellipse cx="68" cy="18" rx="22" ry="9" fill="currentColor" />
          </svg>
        </motion.div>

        <svg
          viewBox="0 0 400 1650"
          className="w-full h-auto block select-none"
          aria-label="Scroll-driven scooter journey through North Goa beaches, shacks, sunset and nightlife"
        >
          {/* ZONE 1: Anjuna & Morning Bunting Flags + Beach Shack */}
          <g>
            {/* Party Bunting Flags across Top of Road */}
            <path d="M24 95 Q200 142 376 95" fill="none" stroke="#5C524B" strokeWidth="1.2" />
            {[60, 108, 156, 204, 252, 300, 344].map((fx, i) => {
              const colors = ['#C46B4D', '#F3DDA4', '#5E8C9A', '#7A8E78'];
              const fy = i === 3 ? 118 : i === 2 || i === 4 ? 115 : 108;
              return (
                <polygon
                  key={fx}
                  points={`${fx - 7},${fy} ${fx + 7},${fy} ${fx},${fy + 15}`}
                  fill={colors[i % colors.length]}
                  stroke="#2A2420"
                  strokeOpacity="0.3"
                  strokeWidth="0.8"
                />
              );
            })}

            {/* Anjuna Beach Sign */}
            <g transform="translate(22, 185)">
              <rect x="0" y="0" width="134" height="32" rx="3" fill="#FFFDF8" stroke="#C46B4D" strokeWidth="1.4" />
              <line x1="28" y1="32" x2="28" y2="54" stroke="#5C524B" strokeWidth="2.5" />
              <text x="67" y="14" textAnchor="middle" fill="#C46B4D" fontSize="8.5" fontWeight="700" letterSpacing="1.2" fontFamily="sans-serif">
                ANJUNA LANE
              </text>
              <text x="67" y="25" textAnchor="middle" fill="#2A2420" fontSize="9.5" fontStyle="italic" fontFamily="serif">
                3 scooters rented!
              </text>
            </g>

            {/* Colourful Striped Beach Shack + Two Cute Beer Bottles */}
            <g transform="translate(274, 415)">
              <rect x="6" y="22" width="76" height="44" fill="#FFFDF8" stroke="#2A2420" strokeWidth="1.2" />
              <path d="M0 24 L12 6 L76 6 L88 24 Z" fill="#5E8C9A" stroke="#2A2420" strokeWidth="1.2" />
              <line x1="28" y1="6" x2="24" y2="24" stroke="#F3DDA4" strokeWidth="5" />
              <line x1="56" y1="6" x2="60" y2="24" stroke="#C46B4D" strokeWidth="5" />
              <text x="44" y="42" textAnchor="middle" fill="#2A2420" fontSize="8" fontWeight="700" fontFamily="serif">
                SHACK
              </text>
              {/* Cute beer bottles by wooden shack table */}
              <rect x="8" y="54" width="24" height="3" fill="#8C6245" />
              <rect x="12" y="42" width="4" height="12" rx="1" fill="#7A8E78" stroke="#2A2420" strokeWidth="0.8" />
              <rect x="20" y="43" width="4" height="11" rx="1" fill="#A67246" stroke="#2A2420" strokeWidth="0.8" />
            </g>
          </g>

          {/* ZONE 2: Vagator Cliffs, Coconut Palms & Sunset Horizon */}
          <g>
            {/* Leaning Surfboards & Palms */}
            <g transform="translate(36, 560)">
              <path d="M18 68 Q22 30 10 0" stroke="#7A6552" strokeWidth="4.5" fill="none" strokeLinecap="round" />
              <path d="M10 0 Q-14 -8 -24 8 Q-4 8 10 0 Z" fill="#7A8E78" />
              <path d="M10 0 Q34 -10 44 6 Q24 8 10 0 Z" fill="#8EA28C" />
              <ellipse cx="32" cy="54" rx="5" ry="15" transform="rotate(14 32 54)" fill="#F3DDA4" stroke="#C46B4D" strokeWidth="1.1" />
            </g>

            {/* Beach Signpost */}
            <g transform="translate(232, 715)">
              <rect x="0" y="0" width="136" height="32" rx="3" fill="#F3DDA4" stroke="#2A2420" strokeWidth="1.4" />
              <line x1="104" y1="32" x2="104" y2="54" stroke="#5C524B" strokeWidth="2.5" />
              <text x="68" y="14" textAnchor="middle" fill="#2A2420" fontSize="8.5" fontWeight="700" letterSpacing="1.2" fontFamily="sans-serif">
                VAGATOR &amp; CHAPORA
              </text>
              <text x="68" y="25" textAnchor="middle" fill="#C46B4D" fontSize="9.5" fontStyle="italic" fontFamily="serif">
                Sundowner hour
              </text>
            </g>

            {/* Warm Sunset Sea Horizon */}
            <circle cx="332" cy="915" r="36" fill="#F3DDA4" opacity="0.84" />
            <circle cx="332" cy="922" r="24" fill="#C46B4D" opacity="0.62" />
            <path d="M260 944 Q330 930 400 944 L400 1015 L260 1015 Z" fill="#5E8C9A" opacity="0.38" />
          </g>

          {/* ZONE 3: Evening Nightlife — Fairy Lights Between Palms & Music Notes */}
          <g>
            {/* Left & Right Palms with Warm Fairy Lights Strung Across Road */}
            <g transform="translate(36, 1140)">
              <path d="M10 92 Q14 48 6 10" stroke="#5C4D40" strokeWidth="5" fill="none" strokeLinecap="round" />
              <path d="M6 10 Q-16 2 -26 16 Q-8 16 6 10 Z" fill="#5B705A" />
              <path d="M6 10 Q28 0 38 14 Q20 16 6 10 Z" fill="#6F846D" />
            </g>
            <g transform="translate(352, 1140)">
              <path d="M10 92 Q6 48 14 10" stroke="#5C4D40" strokeWidth="5" fill="none" strokeLinecap="round" />
              <path d="M14 10 Q-10 2 -18 16 Q0 16 14 10 Z" fill="#5B705A" />
              <path d="M14 10 Q34 0 42 14 Q26 16 14 10 Z" fill="#6F846D" />
            </g>

            {/* Fairy light wire between the two palms */}
            <path d="M42 1152 Q200 1205 364 1152" fill="none" stroke="#F3DDA4" strokeOpacity="0.65" strokeWidth="1.2" />
            {[74, 118, 162, 206, 250, 294, 334].map((lx, idx) => (
              <g key={lx}>
                <circle cx={lx} cy={idx === 3 ? 1178 : idx === 2 || idx === 4 ? 1175 : 1168} r="7" fill="#F3DDA4" opacity="0.3" />
                <circle cx={lx} cy={idx === 3 ? 1178 : idx === 2 || idx === 4 ? 1175 : 1168} r="3.2" fill={idx % 2 === 0 ? '#F3DDA4' : '#E59A7C'} />
              </g>
            ))}

            {/* Cute floating music notes near night shack */}
            <g fill="#F3DDA4" opacity="0.9">
              <path d="M292 1320 V1304 L305 1301 V1317" fill="none" stroke="#F3DDA4" strokeWidth="2" strokeLinecap="round" />
              <circle cx="289" cy="1320" r="3" />
              <circle cx="302" cy="1317" r="3" />
              <path d="M74 1390 V1374 L84 1377" fill="none" stroke="#E59A7C" strokeWidth="2" strokeLinecap="round" />
              <circle cx="71" cy="1390" r="3" fill="#E59A7C" />
            </g>

            {/* Subtle stars */}
            {[
              { x: 48, y: 1295 },
              { x: 342, y: 1265 },
              { x: 312, y: 1455 },
              { x: 64, y: 1495 },
            ].map((st, idx) => (
              <circle key={idx} cx={st.x} cy={st.y} r="2.2" fill="#F3DDA4" opacity="0.85" />
            ))}
          </g>

          {/* WINDING NORTH GOA ROAD */}
          <g>
            <path
              d={roadPath.svgPathD}
              fill="none"
              stroke="#E6D7BE"
              strokeWidth="44"
              strokeLinecap="round"
            />
            <path
              d={roadPath.svgPathD}
              fill="none"
              stroke="#463E38"
              strokeWidth="34"
              strokeLinecap="round"
            />
            <path
              d={roadPath.svgPathD}
              fill="none"
              stroke="#F3DDA4"
              strokeWidth="2.2"
              strokeDasharray="9 10"
              opacity="0.8"
            />
          </g>

          {/* Nightlife Beach Shack Arrival Marker */}
          <g transform="translate(96, 1565)">
            <rect x="0" y="0" width="208" height="44" rx="5" fill="#FFFDF8" stroke="#F3DDA4" strokeWidth="1.6" />
            <text x="104" y="19" textAnchor="middle" fill="#C46B4D" fontSize="9" fontWeight="700" letterSpacing="1.8" fontFamily="sans-serif">
              NORTH GOA BY NIGHT
            </text>
            <text x="104" y="33" textAnchor="middle" fill="#2A2420" fontSize="11.5" fontStyle="italic" fontFamily="serif">
              Beach Shack &amp; Fairy Lights
            </text>
          </g>

          {/* SCOOTER 3: Purvika & Anush (Sage Green) */}
          <g ref={scooty3Ref} transform="translate(200, 60) rotate(90)">
            <motion.path
              style={{ opacity: prefersReducedMotion ? 0.25 : headlightOpacity }}
              d="M15 -5 L52 -16 L52 16 L15 5 Z"
              fill="#F3DDA4"
            />
            <ellipse cx="0" cy="1" rx="16" ry="8" fill="rgba(42,36,32,0.25)" />
            <rect x="-14" y="-6" width="28" height="12" rx="6" fill="#7A8E78" stroke="#2A2420" strokeWidth="1.4" />
            <line x1="10" y1="-9" x2="10" y2="9" stroke="#2A2420" strokeWidth="2.2" strokeLinecap="round" />
            {/* Anush (back) wavy hair/check collar + Purvika (front) curls + clear glasses */}
            <circle cx="-6" cy="0" r="4.5" fill="#211B18" stroke="#FFFDF8" strokeWidth="0.9" />
            <circle cx="4" cy="0" r="4.8" fill="#231C19" stroke="#D4E6F0" strokeWidth="0.9" />
          </g>

          {/* SCOOTER 2: Bijesh & Chikki (Ocean Blue) */}
          <g ref={scooty2Ref} transform="translate(200, 110) rotate(90)">
            <motion.path
              style={{ opacity: prefersReducedMotion ? 0.25 : headlightOpacity }}
              d="M15 -5 L52 -16 L52 16 L15 5 Z"
              fill="#F3DDA4"
            />
            <ellipse cx="0" cy="1" rx="16" ry="8" fill="rgba(42,36,32,0.25)" />
            <rect x="-14" y="-6" width="28" height="12" rx="6" fill="#5E8C9A" stroke="#2A2420" strokeWidth="1.4" />
            <line x1="10" y1="-9" x2="10" y2="9" stroke="#2A2420" strokeWidth="2.2" strokeLinecap="round" />
            {/* Chikki (back) + Bijesh (front) long wavy hair */}
            <circle cx="-6" cy="0" r="4.5" fill="#241D1A" stroke="#FFFDF8" strokeWidth="0.9" />
            <circle cx="4" cy="0" r="4.8" fill="#251E1B" stroke="#B89572" strokeWidth="0.9" />
          </g>

          {/* SCOOTER 1: Karthik & Madhu (Terracotta) */}
          <g ref={scooty1Ref} transform="translate(200, 165) rotate(90)">
            <motion.path
              style={{ opacity: prefersReducedMotion ? 0.25 : headlightOpacity }}
              d="M15 -5 L52 -16 L52 16 L15 5 Z"
              fill="#F3DDA4"
            />
            <ellipse cx="0" cy="1" rx="16" ry="8" fill="rgba(42,36,32,0.25)" />
            <rect x="-14" y="-6" width="28" height="12" rx="6" fill="#C46B4D" stroke="#2A2420" strokeWidth="1.4" />
            <line x1="10" y1="-9" x2="10" y2="9" stroke="#2A2420" strokeWidth="2.2" strokeLinecap="round" />
            {/* Madhu (back) + Karthik (front) curly puff */}
            <circle cx="-6" cy="0" r="4.5" fill="#261F1C" stroke="#F3D1DA" strokeWidth="0.9" />
            <circle cx="4" cy="0" r="4.8" fill="#221C19" stroke="#F7EFE1" strokeWidth="0.9" />
          </g>
        </svg>
      </div>

      {/* Cute North Goa Nightlife Vignette: Fairy Lights, Disco Sparkle, Beer & Dancing Characters */}
      <div className="relative z-20 max-w-2xl mx-auto px-4 sm:px-8 pb-16 pt-2">
        <div className="bg-[#232B3B] text-[#FBF7F0] p-5 sm:p-7 shadow-[0_22px_52px_rgba(42,36,32,0.22)] border border-[#F3DDA4]/35 relative overflow-hidden">
          <div className="-mx-5 -mt-4 mb-3">
            <FairyLightsBunting />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#FBF7F0]/15 pb-4 mb-5">
            <div>
              <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-[#F3DDA4]">
                January 9 Night · Shack &amp; Music
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#FBF7F0] mt-0.5">
                Clinking Drinks Under the Palms
              </h3>
            </div>

            <div className="flex items-center gap-4 self-start sm:self-auto">
              <DiscoAndMusicDoodle />
              <BeachShackBeerVignette className="w-20 shrink-0" />
            </div>
          </div>

          {/* All Six Characters Dancing, Clinking Glasses, Cheering & Taking Candid Shots */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-y-4 gap-x-2 justify-items-center py-3 bg-[#FBF7F0]/95 text-[#2A2420] px-2 border border-[#F3DDA4]/40">
            <StorybookCharacterFigure id="karthik" pose="clinking" />
            <StorybookCharacterFigure id="madhu" pose="dancing" />
            <StorybookCharacterFigure id="bijesh" pose="clinking" />
            <StorybookCharacterFigure id="purvika" pose="camera" />
            <StorybookCharacterFigure id="chikki" pose="dancing" />
            <StorybookCharacterFigure id="anush" pose="clinking" />
          </div>

          <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="font-script text-xl sm:text-2xl text-[#F3DDA4] text-center sm:text-left">
              &ldquo;Cold beers by the shack, fairy lights overhead, and a quiet cab back to Dabolim.&rdquo;
            </p>
            <GoaPostageStamp label="NORTH GOA" sub="3 SCOOTIES" className="rotate-2 shrink-0" />
          </div>
        </div>
      </div>
    </section>
  );
};
