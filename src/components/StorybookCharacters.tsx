import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { FriendId } from '../types';

export type CharacterPose =
  | 'standing'
  | 'waving'
  | 'luggage'
  | 'camera'
  | 'cheering'
  | 'dancing'
  | 'clinking'
  | 'beach'
  | 'sitting';

interface CharacterVisualSpec {
  name: string;
  skin: string;
  hair: string;
  top: string;
  topAccent: string;
  bottom: string;
  glasses?: 'rect-clear' | 'aviator' | 'round';
  beard?: boolean;
  hairStyle:
    | 'curly-puff'
    | 'mid-wavy'
    | 'long-wavy'
    | 'voluminous-curls'
    | 'sunnies-top'
    | 'curly-round';
}

export const CHARACTER_SPECS: Record<FriendId, CharacterVisualSpec> = {
  karthik: {
    name: 'Karthik',
    skin: '#CF926C',
    hair: '#241D1A',
    top: '#F7EFE1',
    topAccent: '#D8CCBA',
    bottom: '#5E8C9A',
    glasses: 'rect-clear',
    beard: true,
    hairStyle: 'curly-puff',
  },
  madhu: {
    name: 'Madhu',
    skin: '#D99E7A',
    hair: '#29211E',
    top: '#F4CFD8',
    topAccent: '#C46B4D',
    bottom: '#EFE5D5',
    hairStyle: 'mid-wavy',
  },
  bijesh: {
    name: 'Bijesh',
    skin: '#CD8E67',
    hair: '#261F1C',
    top: '#B89572',
    topAccent: '#F3E8D7',
    bottom: '#465463',
    glasses: 'aviator',
    beard: true,
    hairStyle: 'long-wavy',
  },
  purvika: {
    name: 'Purvika',
    skin: '#D69873',
    hair: '#241D1A',
    top: '#CEE4F0',
    topAccent: '#7CA3B8',
    bottom: '#CEE4F0',
    glasses: 'rect-clear',
    hairStyle: 'voluminous-curls',
  },
  chikki: {
    name: 'Chikki',
    skin: '#D49670',
    hair: '#251E1B',
    top: '#FFFDF8',
    topAccent: '#E2D8C8',
    bottom: '#7A8E78',
    hairStyle: 'sunnies-top',
  },
  anush: {
    name: 'Anush',
    skin: '#CF906A',
    hair: '#221B18',
    top: '#2A2420',
    topAccent: '#FFFDF8',
    bottom: '#C46B4D',
    glasses: 'round',
    beard: true,
    hairStyle: 'curly-round',
  },
};

/**
 * Cute, compact storybook cartoon head+shoulders icon used inside vehicle windows,
 * wishlist author tags, and expense ledger rows.
 */
export const StorybookCharacterHead: React.FC<{
  id: FriendId;
  size?: number;
}> = ({ id, size = 32 }) => {
  const s = CHARACTER_SPECS[id];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 42 42"
      className="overflow-visible select-none"
      aria-label={s.name}
    >
      {/* Back Hair */}
      {s.hairStyle === 'long-wavy' && (
        <path
          d="M9 17 Q6 29 10 36 L32 36 Q36 29 33 17 Z"
          fill={s.hair}
          stroke="#2A2420"
          strokeWidth="1.2"
        />
      )}
      {s.hairStyle === 'mid-wavy' && (
        <path
          d="M10 15 Q7 25 11 33 L31 33 Q35 25 32 15 Z"
          fill={s.hair}
          stroke="#2A2420"
          strokeWidth="1.2"
        />
      )}
      {s.hairStyle === 'voluminous-curls' && (
        <path
          d="M7 16 Q4 27 9 35 L33 35 Q38 27 35 16 Q34 6 21 6 Q8 6 7 16 Z"
          fill={s.hair}
          stroke="#2A2420"
          strokeWidth="1.2"
        />
      )}
      {s.hairStyle === 'sunnies-top' && (
        <path
          d="M10 15 Q7 28 12 35 L30 35 Q35 28 32 15 Z"
          fill={s.hair}
          stroke="#2A2420"
          strokeWidth="1.2"
        />
      )}

      {/* Shoulders */}
      <path
        d="M8 40 Q10 30 21 30 Q32 30 34 40 Z"
        fill={s.top}
        stroke="#2A2420"
        strokeWidth="1.3"
      />
      {id === 'anush' && (
        <g fill={s.topAccent}>
          <rect x="14" y="32" width="4" height="4" />
          <rect x="22" y="32" width="4" height="4" />
          <rect x="18" y="36" width="4" height="4" />
        </g>
      )}
      {id === 'bijesh' && (
        <g stroke={s.topAccent} strokeWidth="1.2" opacity="0.85">
          <line x1="15" y1="31" x2="15" y2="40" />
          <line x1="21" y1="30" x2="21" y2="40" />
          <line x1="27" y1="31" x2="27" y2="40" />
          <line x1="10" y1="35" x2="32" y2="35" />
        </g>
      )}
      {id === 'madhu' && (
        <path d="M19 30 L23 30 L21 35 Z" fill={s.topAccent} opacity="0.7" />
      )}

      {/* Cute Chubby Cartoon Face */}
      <ellipse
        cx="21"
        cy="19.5"
        rx="10.2"
        ry="9.6"
        fill={s.skin}
        stroke="#2A2420"
        strokeWidth="1.3"
      />
      <circle cx="15" cy="21.5" r="1.9" fill="#E28773" opacity="0.45" />
      <circle cx="27" cy="21.5" r="1.9" fill="#E28773" opacity="0.45" />
      <circle cx="17.2" cy="18.6" r="1.35" fill="#2A2420" />
      <circle cx="24.8" cy="18.6" r="1.35" fill="#2A2420" />
      <circle cx="17.6" cy="18.1" r="0.4" fill="#FFFDF8" />
      <circle cx="25.2" cy="18.1" r="0.4" fill="#FFFDF8" />
      <path
        d="M17.8 22.8 Q21 25.4 24.2 22.8"
        fill="none"
        stroke="#2A2420"
        strokeWidth="1.3"
        strokeLinecap="round"
      />

      {s.beard && (
        <path
          d="M12.5 22 Q14.5 29 21 29.4 Q27.5 29 29.5 22 Q26 26.2 21 26.4 Q16 26.2 12.5 22 Z"
          fill="#2A2420"
          opacity="0.78"
        />
      )}

      {s.glasses === 'rect-clear' && (
        <g fill="rgba(255,253,248,0.3)" stroke="#EAE3D5" strokeWidth="1.4">
          <rect x="12.6" y="15.8" width="6.8" height="5.2" rx="1.6" />
          <rect x="22.6" y="15.8" width="6.8" height="5.2" rx="1.6" />
          <line x1="19.4" y1="18" x2="22.6" y2="18" />
        </g>
      )}
      {s.glasses === 'aviator' && (
        <g fill="rgba(255,253,248,0.22)" stroke="#2A2420" strokeWidth="1.3">
          <rect x="12.4" y="15.8" width="7.2" height="5.5" rx="2" />
          <rect x="22.4" y="15.8" width="7.2" height="5.5" rx="2" />
          <line x1="19.6" y1="16.8" x2="22.4" y2="16.8" />
          <line x1="19.6" y1="18.6" x2="22.4" y2="18.6" />
        </g>
      )}
      {s.glasses === 'round' && (
        <g fill="rgba(255,253,248,0.22)" stroke="#3D342E" strokeWidth="1.3">
          <circle cx="16.4" cy="18.4" r="3.4" />
          <circle cx="25.6" cy="18.4" r="3.4" />
          <line x1="19.8" y1="18.2" x2="22.2" y2="18.2" />
        </g>
      )}

      {/* Front Hair */}
      {(s.hairStyle === 'curly-puff' || s.hairStyle === 'curly-round') && (
        <path
          d="M10.5 16 Q9 8.5 15.5 7.5 Q21 5 26.5 7.5 Q33 8.5 31.5 16 Q27 11.8 21 12.2 Q15 11.8 10.5 16 Z"
          fill={s.hair}
          stroke="#2A2420"
          strokeWidth="1.2"
        />
      )}
      {s.hairStyle !== 'curly-puff' && s.hairStyle !== 'curly-round' && (
        <path
          d="M10.5 16 Q12 8.5 21 9 Q30 8.5 31.5 16 Q26 11.8 21 12 Q16 11.8 10.5 16 Z"
          fill={s.hair}
        />
      )}
      {s.hairStyle === 'sunnies-top' && (
        <g>
          <rect x="13.5" y="6.5" width="6.2" height="3.6" rx="1.4" fill="#3B312B" stroke="#2A2420" strokeWidth="0.9" />
          <rect x="22.3" y="6.5" width="6.2" height="3.6" rx="1.4" fill="#3B312B" stroke="#2A2420" strokeWidth="0.9" />
          <line x1="19.7" y1="8" x2="22.3" y2="8" stroke="#2A2420" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
};

/**
 * Cute Chibi-Proportioned Hand-Drawn Cartoon Character Figure.
 * Larger expressive face + adorable compact body with soft ink outlines.
 */
export const StorybookCharacterFigure: React.FC<{
  id: FriendId;
  pose?: CharacterPose;
  showName?: boolean;
  scale?: number;
  className?: string;
}> = ({ id, pose = 'standing', showName = true, scale = 1, className = '' }) => {
  const prefersReducedMotion = useReducedMotion();
  const s = CHARACTER_SPECS[id];

  const bodyMotion =
    prefersReducedMotion
      ? undefined
      : pose === 'dancing'
      ? { y: [0, -5, 0], rotate: [-3.5, 3.5, -3.5] }
      : pose === 'cheering' || pose === 'clinking'
      ? { y: [0, -3.5, 0] }
      : pose === 'waving'
      ? { y: [0, -2, 0] }
      : { y: [0, -1.5, 0] };

  return (
    <motion.div
      animate={bodyMotion}
      transition={{
        duration: pose === 'dancing' ? 1 : 2.1,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={`inline-flex flex-col items-center select-none ${className}`}
      style={{ transform: scale !== 1 ? `scale(${scale})` : undefined }}
    >
      <svg width="64" height="84" viewBox="0 0 64 84" className="overflow-visible">
        {/* Soft watercolor ground shadow */}
        <ellipse cx="32" cy="80" rx="15" ry="3.2" fill="rgba(42,36,32,0.13)" />

        {/* Back Hair for wavy/curly styles */}
        {(s.hairStyle === 'long-wavy' ||
          s.hairStyle === 'mid-wavy' ||
          s.hairStyle === 'voluminous-curls' ||
          s.hairStyle === 'sunnies-top') && (
          <path
            d="M17 19 Q12 33 17 44 L47 44 Q52 33 47 19 Q45 8 32 8 Q19 8 17 19 Z"
            fill={s.hair}
            stroke="#2A2420"
            strokeWidth="1.2"
          />
        )}

        {/* Short Cute Legs & Flip-Flops */}
        {pose === 'sitting' ? (
          <g>
            <line x1="27" y1="62" x2="21" y2="74" stroke={s.skin} strokeWidth="4.4" strokeLinecap="round" />
            <line x1="37" y1="62" x2="43" y2="74" stroke={s.skin} strokeWidth="4.4" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <line x1="27" y1="61" x2="25" y2="77" stroke={s.skin} strokeWidth="4.4" strokeLinecap="round" />
            <line x1="37" y1="61" x2="39" y2="77" stroke={s.skin} strokeWidth="4.4" strokeLinecap="round" />
            <path d="M22 77 L28 77" stroke="#C46B4D" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M36 77 L42 77" stroke="#C46B4D" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        )}

        {/* Shorts / Sundress */}
        {id === 'purvika' ? (
          <path
            d="M22 41 L42 41 L46 66 Q32 69 18 66 Z"
            fill={s.top}
            stroke="#2A2420"
            strokeWidth="1.3"
          />
        ) : (
          <path
            d="M23 55 L41 55 L42 66 L34 66 L32 60 L30 66 L22 66 Z"
            fill={s.bottom}
            stroke="#2A2420"
            strokeWidth="1.3"
          />
        )}

        {/* Compact Cute Torso */}
        {id !== 'purvika' && (
          <path
            d="M22 40 Q32 38 42 40 L42 56 L22 56 Z"
            fill={s.top}
            stroke="#2A2420"
            strokeWidth="1.3"
          />
        )}
        {id === 'anush' && (
          <g fill={s.topAccent}>
            <rect x="24" y="42" width="4" height="4" />
            <rect x="32" y="42" width="4" height="4" />
            <rect x="28" y="47" width="4" height="4" />
            <rect x="36" y="47" width="4" height="4" />
            <rect x="24" y="51" width="4" height="4" />
            <rect x="32" y="51" width="4" height="4" />
          </g>
        )}
        {id === 'bijesh' && (
          <g stroke={s.topAccent} strokeWidth="1.2" opacity="0.8">
            <line x1="26" y1="40" x2="26" y2="56" />
            <line x1="32" y1="40" x2="32" y2="56" />
            <line x1="38" y1="40" x2="38" y2="56" />
            <line x1="22" y1="46" x2="42" y2="46" />
            <line x1="22" y1="51" x2="42" y2="51" />
          </g>
        )}
        {id === 'madhu' && (
          <path d="M30 40 L34 40 L32 45 Z" fill={s.topAccent} opacity="0.7" />
        )}

        {/* Left Arm */}
        <path
          d={
            pose === 'waving' || pose === 'cheering' || pose === 'dancing'
              ? 'M22 42 Q12 34 10 23'
              : 'M22 42 Q16 49 18 56'
          }
          fill="none"
          stroke={s.skin}
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Right Arm + Pose Props */}
        {pose === 'clinking' || pose === 'beach' ? (
          <g>
            <path
              d="M42 42 Q49 36 52 28"
              fill="none"
              stroke={s.skin}
              strokeWidth="4"
              strokeLinecap="round"
            />
            {pose === 'beach' ? (
              /* Cute Coconut / Summer Drink with Straw */
              <g transform="translate(47, 17)">
                <circle cx="6" cy="9" r="5.5" fill="#7A8E78" stroke="#2A2420" strokeWidth="1.1" />
                <line x1="6" y1="4" x2="10" y2="-2" stroke="#C46B4D" strokeWidth="1.6" strokeLinecap="round" />
              </g>
            ) : (
              /* Cute Frothy Beer Glass */
              <g transform="translate(48, 17)">
                <rect x="1" y="3" width="7" height="10" rx="1.4" fill="#E8B954" stroke="#2A2420" strokeWidth="1.1" />
                <path d="M0 3 Q4.5 -1 9 3 Z" fill="#FFFDF8" stroke="#2A2420" strokeWidth="0.9" />
              </g>
            )}
          </g>
        ) : pose === 'camera' ? (
          <g>
            <path
              d="M42 42 Q46 37 40 33"
              fill="none"
              stroke={s.skin}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <rect x="33" y="29" width="12" height="8.5" rx="1.8" fill="#2A2420" stroke="#FBF7F0" strokeWidth="0.9" />
            <circle cx="39" cy="33.2" r="2.4" fill="#5E8C9A" />
          </g>
        ) : pose === 'luggage' ? (
          <g>
            <path
              d="M42 42 Q46 50 48 56"
              fill="none"
              stroke={s.skin}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <line x1="49" y1="53" x2="49" y2="61" stroke="#5C524B" strokeWidth="1.6" />
            <rect x="44" y="61" width="13" height="16" rx="2.5" fill="#C46B4D" stroke="#2A2420" strokeWidth="1.2" />
            <line x1="46" y1="65" x2="55" y2="65" stroke="#F3DDA4" strokeWidth="1.5" />
            <circle cx="47" cy="78" r="1.8" fill="#2A2420" />
            <circle cx="54" cy="78" r="1.8" fill="#2A2420" />
          </g>
        ) : pose === 'cheering' || pose === 'dancing' ? (
          <path
            d="M42 42 Q50 33 52 22"
            fill="none"
            stroke={s.skin}
            strokeWidth="4"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M42 42 Q47 49 45 56"
            fill="none"
            stroke={s.skin}
            strokeWidth="4"
            strokeLinecap="round"
          />
        )}

        {/* Larger Expressive Cute Cartoon Head */}
        <ellipse cx="32" cy="24" rx="13" ry="12.2" fill={s.skin} stroke="#2A2420" strokeWidth="1.3" />
        <circle cx="24" cy="26.5" r="2.4" fill="#E28773" opacity="0.45" />
        <circle cx="40" cy="26.5" r="2.4" fill="#E28773" opacity="0.45" />
        <circle cx="27.2" cy="23" r="1.5" fill="#2A2420" />
        <circle cx="36.8" cy="23" r="1.5" fill="#2A2420" />
        <circle cx="27.7" cy="22.4" r="0.45" fill="#FFFDF8" />
        <circle cx="37.3" cy="22.4" r="0.45" fill="#FFFDF8" />
        <path
          d="M28 28 Q32 31.4 36 28"
          fill="none"
          stroke="#2A2420"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {s.beard && (
          <path
            d="M21 26.8 Q23.5 35.8 32 36.2 Q40.5 35.8 43 26.8 Q38.5 32.2 32 32.5 Q25.5 32.2 21 26.8 Z"
            fill="#2A2420"
            opacity="0.78"
          />
        )}

        {s.glasses === 'rect-clear' && (
          <g fill="rgba(255,253,248,0.28)" stroke="#EAE3D5" strokeWidth="1.4">
            <rect x="21.5" y="19.5" width="8" height="6" rx="1.6" />
            <rect x="34.5" y="19.5" width="8" height="6" rx="1.6" />
            <line x1="29.5" y1="22.2" x2="34.5" y2="22.2" />
          </g>
        )}
        {s.glasses === 'aviator' && (
          <g fill="rgba(255,253,248,0.22)" stroke="#2A2420" strokeWidth="1.3">
            <rect x="21" y="19.5" width="8.5" height="6.2" rx="2" />
            <rect x="34.5" y="19.5" width="8.5" height="6.2" rx="2" />
            <line x1="29.5" y1="20.6" x2="34.5" y2="20.6" />
            <line x1="29.5" y1="22.6" x2="34.5" y2="22.6" />
          </g>
        )}
        {s.glasses === 'round' && (
          <g fill="rgba(255,253,248,0.22)" stroke="#3D342E" strokeWidth="1.3">
            <circle cx="26.2" cy="22.5" r="4" />
            <circle cx="37.8" cy="22.5" r="4" />
            <line x1="30.2" y1="22.3" x2="33.8" y2="22.3" />
          </g>
        )}

        {/* Front Hair Crowns */}
        {(s.hairStyle === 'curly-puff' || s.hairStyle === 'curly-round') && (
          <path
            d="M18.5 19.5 Q17 10.5 25 8.8 Q32 5.5 39 8.8 Q47 10.5 45.5 19.5 Q40 14.5 32 15 Q24 14.5 18.5 19.5 Z"
            fill={s.hair}
            stroke="#2A2420"
            strokeWidth="1.2"
          />
        )}
        {s.hairStyle !== 'curly-puff' && s.hairStyle !== 'curly-round' && (
          <path
            d="M18.5 19.5 Q21 10.5 32 11 Q43 10.5 45.5 19.5 Q39 14.5 32 14.8 Q25 14.5 18.5 19.5 Z"
            fill={s.hair}
          />
        )}
        {s.hairStyle === 'sunnies-top' && (
          <g>
            <rect x="23" y="8" width="7.2" height="4.2" rx="1.5" fill="#3B312B" stroke="#2A2420" strokeWidth="0.9" />
            <rect x="33.8" y="8" width="7.2" height="4.2" rx="1.5" fill="#3B312B" stroke="#2A2420" strokeWidth="0.9" />
            <line x1="30.2" y1="10" x2="33.8" y2="10" stroke="#2A2420" strokeWidth="1" />
          </g>
        )}
      </svg>

      {showName && (
        <span className="font-script text-lg text-[#2A2420] leading-none mt-0.5">
          {s.name}
        </span>
      )}
    </motion.div>
  );
};

export const BeachShackBeerVignette: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 110 72" className={`w-24 h-auto select-none ${className}`} aria-hidden="true">
    <rect x="14" y="48" width="82" height="5" rx="2" fill="#8C6245" stroke="#2A2420" strokeWidth="1.2" />
    <line x1="28" y1="53" x2="24" y2="68" stroke="#6E4B32" strokeWidth="3" strokeLinecap="round" />
    <line x1="82" y1="53" x2="86" y2="68" stroke="#6E4B32" strokeWidth="3" strokeLinecap="round" />

    <g transform="translate(24, 16)">
      <path d="M5 0 L9 0 L10 10 L13 15 L13 32 L1 32 L1 15 L4 10 Z" fill="#7A8E78" stroke="#2A2420" strokeWidth="1.2" />
      <rect x="3" y="18" width="8" height="7" fill="#F3DDA4" />
      <rect x="4.5" y="0" width="5" height="2.2" fill="#C46B4D" />
    </g>
    <g transform="translate(42, 19) rotate(6)">
      <path d="M5 0 L9 0 L10 10 L13 15 L13 29 L1 29 L1 15 L4 10 Z" fill="#A67246" stroke="#2A2420" strokeWidth="1.2" />
      <rect x="3" y="16" width="8" height="6" fill="#FFFDF8" />
    </g>
    <g transform="translate(68, 22)">
      <path d="M1 4 L15 4 L11 16 L5 16 Z" fill="#E59A7C" stroke="#2A2420" strokeWidth="1.2" />
      <line x1="8" y1="16" x2="8" y2="26" stroke="#2A2420" strokeWidth="1.5" />
      <line x1="3" y1="26" x2="13" y2="26" stroke="#2A2420" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="14" cy="3" r="3" fill="#F3DDA4" stroke="#2A2420" strokeWidth="0.9" />
    </g>
  </svg>
);

export const FairyLightsBunting: React.FC<{ width?: number }> = ({ width = 360 }) => {
  const bulbs = [28, 72, 118, 166, 214, 262, 308, 344];
  const colors = ['#F3DDA4', '#E59A7C', '#FBF7F0', '#F3DDA4', '#8FB5C1', '#F3DDA4', '#E59A7C', '#FBF7F0'];
  return (
    <svg viewBox={`0 0 ${width} 42`} className="w-full h-auto pointer-events-none select-none" aria-hidden="true">
      <path
        d={`M0 8 Q${width * 0.25} 28 ${width * 0.5} 12 Q${width * 0.75} 28 ${width} 8`}
        fill="none"
        stroke="#2A2420"
        strokeOpacity="0.45"
        strokeWidth="1.3"
      />
      {bulbs.map((bx, i) => {
        const by = i % 2 === 0 ? 18 : 22;
        return (
          <g key={bx}>
            <circle cx={bx} cy={by} r="6.5" fill={colors[i]} opacity="0.28" />
            <circle cx={bx} cy={by} r="3.4" fill={colors[i]} stroke="#2A2420" strokeOpacity="0.35" strokeWidth="0.8" />
          </g>
        );
      })}
    </svg>
  );
};

export const DiscoAndMusicDoodle: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  return (
    <div className="relative flex items-center justify-center gap-3 select-none" aria-hidden="true">
      <motion.svg
        animate={prefersReducedMotion ? undefined : { y: [0, -4, 0], rotate: [-4, 4, -4] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        viewBox="0 0 36 36"
        className="w-6 h-6 text-[#F3DDA4]"
      >
        <path
          d="M14 26 V10 L28 7 V23"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="11" cy="26" r="3.5" fill="currentColor" />
        <circle cx="25" cy="23" r="3.5" fill="currentColor" />
      </motion.svg>

      <motion.svg
        animate={prefersReducedMotion ? undefined : { rotate: [-5, 5, -5] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        viewBox="0 0 54 64"
        className="w-10 h-12"
      >
        <line x1="27" y1="0" x2="27" y2="14" stroke="#F3DDA4" strokeWidth="1.5" />
        <circle cx="27" cy="34" r="18" fill="#E7DFD1" stroke="#2A2420" strokeWidth="1.4" />
        <ellipse cx="27" cy="34" rx="18" ry="7" fill="none" stroke="#5E8C9A" strokeWidth="0.9" opacity="0.6" />
        <ellipse cx="27" cy="34" rx="8" ry="18" fill="none" stroke="#C46B4D" strokeWidth="0.9" opacity="0.5" />
        <circle cx="21" cy="27" r="2.2" fill="#FFFDF8" />
        <circle cx="33" cy="39" r="2" fill="#F3DDA4" />
        <path d="M8 22 L2 18 M46 22 L52 18 M9 46 L3 50 M45 46 L51 50" stroke="#F3DDA4" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      </motion.svg>

      <motion.svg
        animate={prefersReducedMotion ? undefined : { y: [0, 4, 0], rotate: [4, -4, 4] }}
        transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
        viewBox="0 0 36 36"
        className="w-6 h-6 text-[#E59A7C]"
      >
        <path
          d="M16 27 V9 Q25 11 26 17"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="13" cy="27" r="3.5" fill="currentColor" />
      </motion.svg>
    </div>
  );
};
