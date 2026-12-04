import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { Edit3, Check } from 'lucide-react';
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
  { p0: { x: 200, y: 45 }, c1: { x: 185, y: 155 }, c2: { x: 96, y: 185 }, p1: { x: 108, y: 330 } },
  { p0: { x: 108, y: 330 }, c1: { x: 120, y: 470 }, c2: { x: 298, y: 485 }, p1: { x: 288, y: 650 } },
  { p0: { x: 288, y: 650 }, c1: { x: 278, y: 810 }, c2: { x: 102, y: 830 }, p1: { x: 116, y: 985 } },
  { p0: { x: 116, y: 985 }, c1: { x: 130, y: 1140 }, c2: { x: 296, y: 1165 }, p1: { x: 280, y: 1325 } },
  { p0: { x: 280, y: 1325 }, c1: { x: 266, y: 1450 }, c2: { x: 205, y: 1480 }, p1: { x: 200, y: 1565 } },
];

export const Scene4SouthGoa: React.FC<Scene4SouthGoaProps> = ({ stops, onUpdateStop }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const suvRef = useRef<SVGGElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [editingStopId, setEditingStopId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftNote, setDraftNote] = useState('');

  const roadPath = useMemo(() => createMotionPath(SOUTH_ROAD_SEGMENTS, 70), []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 65%', 'end 70%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.45,
  });

  // Smooth atmosphere shifts across South Goa day -> sunset -> night return
  const headlightOpacity = useTransform(scrollYProgress, [0.68, 0.85], [0, 0.72]);
  const palmParallax = useTransform(scrollYProgress, [0, 1], [-12, 16]);

  const applySuvTransform = (p: number) => {
    const clamped = Math.min(0.98, Math.max(0.03, p));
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

  const startEdit = (stop: RoadStop) => {
    setEditingStopId(stop.id);
    setDraftName(stop.name);
    setDraftNote(stop.note);
  };

  const saveEdit = (stopId: string) => {
    if (draftName.trim()) {
      onUpdateStop(stopId, draftName.trim(), draftNote.trim());
    }
    setEditingStopId(null);
  };

  return (
    <section
      id="scene-4"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#2A2420]/10"
      style={{
        background:
          'linear-gradient(180deg, #E2ECEF 0%, #FBF7F0 24%, #F6E6C6 52%, #DF9B78 76%, #2C364F 94%, #232B3B 100%)',
      }}
    >
      {/* Chapter Header & Roadtrip Stereo */}
      <div className="relative z-20 pt-14 pb-6 px-4 sm:px-8 max-w-3xl mx-auto text-center space-y-4">
        <div className="inline-block bg-[#FFFDF8]/85 px-4 py-2.5 border border-[#2A2420]/12 shadow-xs">
          <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#5E8C9A] font-medium">
            Chapter III · January 8 · Self-Drive South Goa
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#2A2420] leading-[1.04] mt-1">
            South Goa by SUV, <span className="italic font-normal text-[#C46B4D]">Karthik at the Wheel</span>
          </h2>
          <p className="font-script text-xl text-[#5C524B] mt-1">
            From sunlit beaches &amp; Portuguese lanes to apricot cliffs and our starry drive back.
          </p>
        </div>

        <RoadtripMusicBar />
      </div>

      {/* Editable South Goa Destination Postcards */}
      <div className="relative z-20 max-w-3xl mx-auto px-4 sm:px-8 pb-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stops.map((stop, idx) => {
            const isEditing = editingStopId === stop.id;
            return (
              <div
                key={stop.id}
                style={{ transform: `rotate(${idx % 2 === 0 ? -0.8 : 0.8}deg)` }}
                className="postcard-surface p-3 flex flex-col justify-between"
              >
                {isEditing ? (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      className="w-full px-2 py-1 text-xs font-serif border border-[#2A2420]/25 bg-[#FBF7F0] text-[#2A2420]"
                      aria-label="Stop name"
                    />
                    <textarea
                      value={draftNote}
                      onChange={(e) => setDraftNote(e.target.value)}
                      rows={2}
                      className="w-full px-2 py-1 text-[11px] font-serif border border-[#2A2420]/25 bg-[#FBF7F0] text-[#5C524B]"
                      aria-label="Stop note"
                    />
                    <button
                      type="button"
                      onClick={() => saveEdit(stop.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-sans uppercase tracking-wider bg-[#7A8E78] text-[#FBF7F0] cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                      <span>Save</span>
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-sans uppercase tracking-[0.15em] text-[#C46B4D]">
                      <span>{stop.timeWindow}</span>
                      <button
                        type="button"
                        onClick={() => startEdit(stop)}
                        className="text-[#5C524B]/65 hover:text-[#2A2420] p-1 cursor-pointer"
                        title="Edit South Goa stop"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                    </div>
                    <h3 className="font-display font-semibold text-base text-[#2A2420] mt-0.5 leading-tight">
                      {stop.name}
                    </h3>
                    <p className="font-script text-base text-[#5C524B] mt-1 leading-snug line-clamp-2">
                      {stop.note}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Vertical Winding South Goa Coastal Road Storybook Map */}
      <div className="relative max-w-[480px] sm:max-w-[540px] mx-auto px-2 sm:px-4">
        <motion.div
          style={{ x: prefersReducedMotion ? 0 : palmParallax }}
          aria-hidden="true"
          className="absolute top-6 right-4 z-10 pointer-events-none opacity-80"
        >
          <svg viewBox="0 0 110 40" className="w-24 h-auto text-[#FFFDF8]">
            <ellipse cx="44" cy="24" rx="30" ry="10" fill="currentColor" />
            <ellipse cx="68" cy="18" rx="22" ry="9" fill="currentColor" />
          </svg>
        </motion.div>

        <svg
          viewBox="0 0 400 1640"
          className="w-full h-auto block select-none"
          aria-label="Scroll-driven SUV journey down winding South Goa coastal roads"
        >
          {/* ZONE 1: Morning Beach Stretch (Colva & Benaulim) */}
          <g>
            {/* Turquoise shoreline bay on left */}
            <path d="M0 100 Q55 140 42 225 T0 330 Z" fill="#5E8C9A" opacity="0.25" />
            <path d="M0 120 Q40 160 30 225 T0 310" fill="none" stroke="#FFFDF8" strokeWidth="3" opacity="0.8" />
            <g transform="translate(232, 92)">
              <rect x="0" y="0" width="138" height="32" rx="3" fill="#FFFDF8" stroke="#5E8C9A" strokeWidth="1.4" />
              <line x1="24" y1="32" x2="24" y2="52" stroke="#5C524B" strokeWidth="2.5" />
              <text x="69" y="14" textAnchor="middle" fill="#5E8C9A" fontSize="8.5" fontWeight="700" letterSpacing="1.2" fontFamily="sans-serif">
                MORNING · COLVA
              </text>
              <text x="69" y="25" textAnchor="middle" fill="#2A2420" fontSize="9.5" fontStyle="italic" fontFamily="serif">
                {stops[0]?.name || 'Colva & Benaulim'}
              </text>
            </g>
            {/* Coconut Palm */}
            <g transform="translate(48, 225)">
              <path d="M0 54 Q6 24 -5 0" stroke="#7A6552" strokeWidth="4.5" fill="none" strokeLinecap="round" />
              <path d="M-5 0 Q-26 -8 -36 8 Q-16 8 -5 0 Z" fill="#7A8E78" />
              <path d="M-5 0 Q18 -10 28 6 Q10 8 -5 0 Z" fill="#8EA28C" />
            </g>
          </g>

          {/* ZONE 2: Midday Portuguese Houses & Little Cafe */}
          <g>
            {/* Pastel Yellow & Terracotta Portuguese Houses */}
            <g transform="translate(22, 465)">
              <rect x="4" y="20" width="58" height="40" fill="#F3DDA4" stroke="#2A2420" strokeWidth="1.2" />
              <path d="M0 22 L33 3 L66 22 Z" fill="#C46B4D" stroke="#2A2420" strokeWidth="1.2" />
              <rect x="14" y="34" width="10" height="16" rx="5" fill="#FFFDF8" stroke="#5E8C9A" strokeWidth="1.2" />
              <rect x="38" y="32" width="14" height="28" rx="7" fill="#5E8C9A" stroke="#2A2420" strokeWidth="1" />
            </g>

            {/* Little Coastal Cafe with Striped Awning */}
            <g transform="translate(298, 430)">
              <rect x="8" y="24" width="64" height="40" fill="#FFFDF8" stroke="#2A2420" strokeWidth="1.2" />
              <path d="M2 24 L12 10 L68 10 L78 24 Z" fill="#C46B4D" stroke="#2A2420" strokeWidth="1.2" />
              <line x1="24" y1="10" x2="21" y2="24" stroke="#FFFDF8" strokeWidth="4" />
              <line x1="46" y1="10" x2="46" y2="24" stroke="#FFFDF8" strokeWidth="4" />
              <line x1="60" y1="10" x2="64" y2="24" stroke="#FFFDF8" strokeWidth="4" />
              <text x="40" y="48" textAnchor="middle" fill="#2A2420" fontSize="8" fontWeight="700" fontFamily="serif">
                CAFE
              </text>
            </g>

            {/* Midday Signpost */}
            <g transform="translate(24, 575)">
              <rect x="0" y="0" width="136" height="32" rx="3" fill="#FFFDF8" stroke="#C46B4D" strokeWidth="1.4" />
              <line x1="112" y1="32" x2="112" y2="50" stroke="#5C524B" strokeWidth="2.5" />
              <text x="68" y="14" textAnchor="middle" fill="#C46B4D" fontSize="8.5" fontWeight="700" letterSpacing="1.2" fontFamily="sans-serif">
                MIDDAY · CAFE STOP
              </text>
              <text x="68" y="25" textAnchor="middle" fill="#2A2420" fontSize="9.5" fontStyle="italic" fontFamily="serif">
                {stops[1]?.name || 'Garden Cafe Stop'}
              </text>
            </g>
          </g>

          {/* ZONE 3: Afternoon Crescent Cove (Palolem & Agonda) */}
          <g>
            <path d="M400 760 Q320 820 342 925 T400 1045 Z" fill="#5E8C9A" opacity="0.32" />
            <path d="M400 780 Q340 835 358 925 T400 1025" fill="none" stroke="#FFFDF8" strokeWidth="2.5" opacity="0.75" />
            {/* Tiny Fishing Boat */}
            <g transform="translate(344, 880)">
              <path d="M0 12 Q18 22 36 12 L30 6 L6 6 Z" fill="#C46B4D" stroke="#2A2420" strokeWidth="1" />
              <line x1="18" y1="6" x2="18" y2="-10" stroke="#2A2420" strokeWidth="1.3" />
              <path d="M18 -10 L30 2 L18 2 Z" fill="#FFFDF8" />
            </g>

            <g transform="translate(210, 995)">
              <rect x="0" y="0" width="152" height="32" rx="3" fill="#F3DDA4" stroke="#2A2420" strokeWidth="1.4" />
              <line x1="30" y1="32" x2="30" y2="52" stroke="#5C524B" strokeWidth="2.5" />
              <text x="76" y="14" textAnchor="middle" fill="#2A2420" fontSize="8.5" fontWeight="700" letterSpacing="1.2" fontFamily="sans-serif">
                AFTERNOON · PALOLEM
              </text>
              <text x="76" y="25" textAnchor="middle" fill="#2A2420" fontSize="9.5" fontStyle="italic" fontFamily="serif">
                {stops[2]?.name || 'Palolem & Agonda'}
              </text>
            </g>
          </g>

          {/* ZONE 4: Sunset Cliffs (Cabo de Rama) & Night Return */}
          <g>
            {/* Glowing Apricot Sunset Circle */}
            <circle cx="68" cy="1165" r="38" fill="#F3DDA4" opacity="0.82" />
            <circle cx="68" cy="1172" r="26" fill="#C46B4D" opacity="0.58" />
            <path d="M0 1190 Q70 1175 130 1205 L110 1265 L0 1265 Z" fill="#3B3531" opacity="0.45" />

            <g transform="translate(22, 1275)">
              <rect x="0" y="0" width="146" height="32" rx="3" fill="#FFFDF8" stroke="#C46B4D" strokeWidth="1.4" />
              <line x1="72" y1="32" x2="72" y2="52" stroke="#5C524B" strokeWidth="2.5" />
              <text x="73" y="14" textAnchor="middle" fill="#C46B4D" fontSize="8.5" fontWeight="700" letterSpacing="1.2" fontFamily="sans-serif">
                SUNSET · CLIFFSIDE
              </text>
              <text x="73" y="25" textAnchor="middle" fill="#2A2420" fontSize="9.5" fontStyle="italic" fontFamily="serif">
                {stops[3]?.name || 'Cabo de Rama Cliffs'}
              </text>
            </g>

            {/* Night Sky Stars near Dabolim Return */}
            {[
              { x: 56, y: 1455 },
              { x: 112, y: 1495 },
              { x: 332, y: 1445 },
              { x: 356, y: 1515 },
              { x: 292, y: 1545 },
            ].map((st, idx) => (
              <circle key={idx} cx={st.x} cy={st.y} r="2.2" fill="#F3DDA4" opacity="0.85" />
            ))}
          </g>

          {/* WINDING SOUTH GOA COASTAL ROAD */}
          <g>
            {/* Sandy shoulder border */}
            <path
              d={roadPath.svgPathD}
              fill="none"
              stroke="#E6D7BE"
              strokeWidth="44"
              strokeLinecap="round"
            />
            {/* Warm charcoal coastal asphalt */}
            <path
              d={roadPath.svgPathD}
              fill="none"
              stroke="#4A423C"
              strokeWidth="34"
              strokeLinecap="round"
            />
            {/* Butter-yellow dashed center line */}
            <path
              d={roadPath.svgPathD}
              fill="none"
              stroke="#F3DDA4"
              strokeWidth="2.4"
              strokeDasharray="10 10"
              opacity="0.85"
            />
          </g>

          {/* Dabolim Home Arrival Marker at End of Road */}
          <g transform="translate(110, 1555)">
            <rect x="0" y="0" width="180" height="44" rx="5" fill="#FFFDF8" stroke="#F3DDA4" strokeWidth="1.6" />
            <text x="90" y="19" textAnchor="middle" fill="#C46B4D" fontSize="9" fontWeight="700" letterSpacing="1.8" fontFamily="sans-serif">
              NIGHT RETURN
            </text>
            <text x="90" y="33" textAnchor="middle" fill="#2A2420" fontSize="11.5" fontStyle="italic" fontFamily="serif">
              Back at Dabolim Apartment
            </text>
          </g>

          {/* ILLUSTRATED TOP-DOWN COASTAL SUV WITH KARTHIK DRIVING + 5 FRIENDS */}
          <g ref={suvRef} transform="translate(200, 75) rotate(90)">
            {/* Nighttime Headlight Cones (brighten as dusk turns to night) */}
            <motion.g style={{ opacity: prefersReducedMotion ? 0.3 : headlightOpacity }}>
              <path d="M26 -10 L92 -28 L92 0 L26 -4 Z" fill="#F3DDA4" />
              <path d="M26 4 L92 0 L92 28 L26 10 Z" fill="#F3DDA4" />
            </motion.g>

            {/* Drop shadow */}
            <ellipse cx="0" cy="2" rx="30" ry="18" fill="rgba(42,36,32,0.28)" />

            {/* Wheels poking out subtly */}
            <rect x="-20" y="-17" width="11" height="4" rx="1.5" fill="#2A2420" />
            <rect x="-20" y="13" width="11" height="4" rx="1.5" fill="#2A2420" />
            <rect x="11" y="-17" width="11" height="4" rx="1.5" fill="#2A2420" />
            <rect x="11" y="13" width="11" height="4" rx="1.5" fill="#2A2420" />

            {/* Rear spare tire on tailgate */}
            <rect x="-32" y="-7" width="5" height="14" rx="2" fill="#2A2420" />

            {/* Muted Ocean Blue SUV Body */}
            <rect x="-28" y="-15" width="56" height="30" rx="7" fill="#5E8C9A" stroke="#2A2420" strokeWidth="1.6" />

            {/* Panoramic Sunroof Cabin showing all 6 consistent characters */}
            <rect x="-20" y="-11" width="34" height="22" rx="4" fill="#FBF7F0" stroke="#2A2420" strokeWidth="1.2" />
            {/* Front windshield */}
            <path d="M14 -11 L22 -9 L22 9 L14 11 Z" fill="#D6E5EA" stroke="#2A2420" strokeWidth="1" />

            {/* Back row (Purvika, Chikki, Anush) */}
            <circle cx="-13" cy="-7" r="3.4" fill="#231C19" />
            <circle cx="-13" cy="0" r="3.4" fill="#241D1A" />
            <circle cx="-13" cy="7" r="3.4" fill="#211B18" />

            {/* Middle row (Bijesh & Madhu) */}
            <circle cx="-3" cy="-5.5" r="3.5" fill="#251E1B" />
            <circle cx="-3" cy="5.5" r="3.5" fill="#261F1C" />

            {/* Driver Seat: Karthik at the wheel (Curly puff + glasses rim + steering wheel) */}
            <circle cx="8" cy="5" r="3.8" fill="#221C19" />
            <circle cx="11" cy="5" r="2.2" fill="none" stroke="#EAE3D5" strokeWidth="0.9" />
            <path d="M12.5 2.5 L12.5 7.5" stroke="#2A2420" strokeWidth="1.3" strokeLinecap="round" />

            {/* Roof Surfboard & Luggage Bag */}
            <ellipse cx="-12" cy="-12" rx="14" ry="3.2" fill="#F3DDA4" stroke="#C46B4D" strokeWidth="1" />

            {/* Headlights */}
            <circle cx="27.5" cy="-9" r="2.2" fill="#F3DDA4" />
            <circle cx="27.5" cy="9" r="2.2" fill="#F3DDA4" />
          </g>
        </svg>
      </div>

      {/* Night Return Postcard Card */}
      <div className="relative z-20 max-w-2xl mx-auto px-4 sm:px-8 pb-16 pt-2">
        <div className="postcard-surface p-5 sm:p-7 text-center">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="text-left">
              <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-[#5E8C9A]">
                End of Day Two · South Goa
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#2A2420]">
                Sandy Feet, Full Hearts &amp; Sunset Photographs
              </h3>
            </div>
            <GoaPostageStamp label="SOUTH GOA" sub="SELF DRIVE" className="-rotate-2 shrink-0" />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-y-3 gap-x-2 justify-items-center py-3 border-y border-[#2A2420]/10 bg-[#FBF7F0]/60">
            <StorybookCharacterFigure id="karthik" pose="waving" />
            <StorybookCharacterFigure id="madhu" pose="cheering" />
            <StorybookCharacterFigure id="bijesh" pose="standing" />
            <StorybookCharacterFigure id="purvika" pose="camera" />
            <StorybookCharacterFigure id="chikki" pose="waving" />
            <StorybookCharacterFigure id="anush" pose="standing" />
          </div>

          <p className="font-script text-xl sm:text-2xl text-[#C46B4D] mt-4">
            &ldquo;Karthik gets official road-trip chauffeur points; the rest of us claim DJ duties.&rdquo;
          </p>
        </div>
      </div>
    </section>
  );
};
