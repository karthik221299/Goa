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
  | 'clinking';

interface CharacterVisualSpec {
  name: string;
  skin: string;
  hair: string;
  top: string;
  topAccent: string;
  bottom: string;
  glasses?: 'rect-clear' | 'aviator' | 'round';
  beard?: boolean;
  hairStyle: 'curly-puff' | 'mid-wavy' | 'long-wavy' | 'voluminous-curls' | 'sunnies-top' | 'curly-round';
}

export const CHARACTER_SPECS: Record<FriendId, CharacterVisualSpec> = {
  karthik: {
    name: 'Karthik',
    skin: '#C88961',
    hair: '#221C19',
    top: '#F7EFE1',
    topAccent: '#D8CCBA',
    bottom: '#5E8C9A',
    glasses: 'rect-clear',
    beard: true,
    hairStyle: 'curly-puff',
  },
  madhu: {
    name: 'Madhu',
    skin: '#D39773',
    hair: '#261F1C',
    top: '#F3D1DA',
    topAccent: '#C46B4D',
    bottom: '#EDE3D3',
    hairStyle: 'mid-wavy',
  },
  bijesh: {
    name: 'Bijesh',
    skin: '#C6855E',
    hair: '#251E1B',
    top: '#B89572',
    topAccent: '#F3E8D7',
    bottom: '#3E4B59',
    glasses: 'aviator',
    beard: true,
    hairStyle: 'long-wavy',
  },
  purvika: {
    name: 'Purvika',
    skin: '#CF916B',
    hair: '#231C19',
    top: '#D4E6F0',
    topAccent: '#7CA3B8',
    bottom: '#D4E6F0',
    glasses: 'rect-clear',
    hairStyle: 'voluminous-curls',
  },
  chikki: {
    name: 'Chikki',
    skin: '#CE906A',
    hair: '#241D1A',
    top: '#FFFDF8',
    topAccent: '#E2D8C8',
    bottom: '#7A8E78',
    hairStyle: 'sunnies-top',
  },
  anush: {
    name: 'Anush',
    skin: '#C88760',
    hair: '#211B18',
    top: '#2A2420',
    topAccent: '#FFFDF8',
    bottom: '#C46B4D',
    glasses: 'round',
    beard: true,
    hairStyle: 'curly-round',
  },
};

/**
 * Compact hand-painted head+shoulders portrait for vehicle interiors (train, SUV, scooters),
 * preserving exact hairstyles, glasses, and outfits in the storybook gouache palette.
 */
export const StorybookCharacterHead: React.FC<{
  id: FriendId;
  size?: number;
  facing?: 'front' | 'topdown';
}> = ({ id, size = 30 }) => {
  const s = CHARACTER_SPECS[id];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className="overflow-visible select-none"
      aria-label={s.name}
    >
      {/* Back Hair Layer */}
      {s.hairStyle === 'long-wavy' && (
        <path
          d="M9 17 Q6 28 10 35 L30 35 Q34 28 31 17 Z"
          fill={s.hair}
          stroke="#2A2420"
          strokeWidth="1.2"
        />
      )}
      {s.hairStyle === 'mid-wavy' && (
        <path
          d="M10 15 Q7 25 11 32 L29 32 Q33 25 30 15 Z"
          fill={s.hair}
          stroke="#2A2420"
          strokeWidth="1.2"
        />
      )}
      {s.hairStyle === 'voluminous-curls' && (
        <path
          d="M7 16 Q4 26 9 34 L31 34 Q36 26 33 16 Q32 7 20 7 Q8 7 7 16 Z"
          fill={s.hair}
          stroke="#2A2420"
          strokeWidth="1.2"
        />
      )}
      {s.hairStyle === 'sunnies-top' && (
        <path
          d="M10 15 Q7 27 12 34 L28 34 Q33 27 30 15 Z"
          fill={s.hair}
          stroke="#2A2420"
          strokeWidth="1.2"
        />
      )}

      {/* Shoulders / Signature Shirt */}
      <path
        d="M8 38 Q10 29 20 29 Q30 29 32 38 Z"
        fill={s.top}
        stroke="#2A2420"
        strokeWidth="1.3"
      />
      {id === 'anush' && (
        <g fill={s.topAccent}>
          <rect x="13" y="31" width="4" height="4" />
          <rect x="21" y="31" width="4" height="4" />
          <rect x="17" y="34" width="4" height="4" />
        </g>
      )}
      {id === 'bijesh' && (
        <g stroke={s.topAccent} strokeWidth="1.2" opacity="0.85">
          <line x1="14" y1="30" x2="14" y2="38" />
          <line x1="20" y1="29" x2="20" y2="38" />
          <line x1="26" y1="30" x2="26" y2="38" />
          <line x1="10" y1="34" x2="30" y2="34" />
        </g>
      )}
      {id === 'madhu' && (
        <path d="M18 29 L22 29 L20 34 Z" fill={s.topAccent} opacity="0.7" />
      )}

      {/* Face */}
      <circle
        cx="20"
        cy="19"
        r="9.2"
        fill={s.skin}
        stroke="#2A2420"
        strokeWidth="1.3"
      />

      {/* Rosy blush */}
      <circle cx="14.5" cy="21" r="1.6" fill="#C46B4D" opacity="0.35" />
      <circle cx="25.5" cy="21" r="1.6" fill="#C46B4D" opacity="0.35" />

      {/* Eyes & Smile */}
      <circle cx="16.5" cy="18.2" r="1.15" fill="#2A2420" />
      <circle cx="23.5" cy="18.2" r="1.15" fill="#2A2420" />
      <path
        d="M17 22.2 Q20 24.5 23 22.2"
        fill="none"
        stroke="#2A2420"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Beard for Karthik, Bijesh, Anush */}
      {s.beard && (
        <path
          d="M12.2 21.5 Q14 28 20 28.4 Q26 28 27.8 21.5 Q25 25.5 20 25.6 Q15 25.5 12.2 21.5 Z"
          fill="#2A2420"
          opacity="0.78"
        />
      )}

      {/* Glasses */}
      {s.glasses === 'rect-clear' && (
        <g fill="rgba(255,253,248,0.28)" stroke="#EAE3D5" strokeWidth="1.3">
          <rect x="12.5" y="15.5" width="6.2" height="4.8" rx="1.4" />
          <rect x="21.3" y="15.5" width="6.2" height="4.8" rx="1.4" />
          <line x1="18.7" y1="17.4" x2="21.3" y2="17.4" />
        </g>
      )}
      {s.glasses === 'aviator' && (
        <g fill="rgba(255,253,248,0.18)" stroke="#2A2420" strokeWidth="1.3">
          <rect x="12.2" y="15.5" width="6.6" height="5.2" rx="1.8" />
          <rect x="21.2" y="15.5" width="6.6" height="5.2" rx="1.8" />
          <line x1="18.8" y1="16.4" x2="21.2" y2="16.4" />
          <line x1="18.8" y1="18" x2="21.2" y2="18" />
        </g>
      )}
      {s.glasses === 'round' && (
        <g fill="rgba(255,253,248,0.2)" stroke="#3D342E" strokeWidth="1.2">
          <circle cx="15.8" cy="18" r="3.2" />
          <circle cx="24.2" cy="18" r="3.2" />
          <line x1="19" y1="17.8" x2="21" y2="17.8" />
        </g>
      )}

      {/* Front Hair Crowns */}
      {(s.hairStyle === 'curly-puff' || s.hairStyle === 'curly-round') && (
        <path
          d="M10.5 16 Q9 9 15 8 Q20 5.5 25 8 Q31 9 29.5 16 Q26 12 20 12.5 Q14 12 10.5 16 Z"
          fill={s.hair}
          stroke="#2A2420"
          strokeWidth="1.2"
        />
      )}
      {s.hairStyle === 'mid-wavy' && (
        <path
          d="M10.5 16 Q11 9 20 9.5 Q29 9 29.5 16 Q25 12 20 11.5 Q15 12 10.5 16 Z"
          fill={s.hair}
        />
      )}
      {s.hairStyle === 'long-wavy' && (
        <path
          d="M10.5 15 Q12 8.5 20 8.8 Q28 8.5 29.5 15 Q24 12 20 12.2 Q16 12 10.5 15 Z"
          fill={s.hair}
        />
      )}
      {s.hairStyle === 'voluminous-curls' && (
        <path
          d="M9.5 16 Q10 7.5 20 7.5 Q30 7.5 30.5 16 Q25 11.5 20 12 Q15 11.5 9.5 16 Z"
          fill={s.hair}
        />
      )}
      {s.hairStyle === 'sunnies-top' && (
        <g>
          <path
            d="M10.5 16 Q11 9 20 9.2 Q29 9 29.5 16 Q24 12 20 12 Q16 12 10.5 16 Z"
            fill={s.hair}
          />
          {/* Sunglasses perched on Chikki's head */}
          <rect x="13" y="7" width="6" height="3.5" rx="1.4" fill="#3B312B" stroke="#2A2420" strokeWidth="0.9" />
          <rect x="21" y="7" width="6" height="3.5" rx="1.4" fill="#3B312B" stroke="#2A2420" strokeWidth="0.9" />
          <line x1="19" y1="8.4" x2="21" y2="8.4" stroke="#2A2420" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
};

/**
 * Full-body animated hand-painted storybook character sprite used at stations,
 * balconies, sunset viewpoints, and the beach party!
 */
export const StorybookCharacterFigure: React.FC<{
  id: FriendId;
  pose?: CharacterPose;
  scale?: number;
  className?: string;
}> = ({ id, pose = 'standing', scale = 1, className = '' }) => {
  const prefersReducedMotion = useReducedMotion();
  const s = CHARACTER_SPECS[id];

  const bodyBob =
    prefersReducedMotion
      ? undefined
      : pose === 'dancing'
      ? { y: [0, -5, 0], rotate: [-2.5, 2.5, -2.5] }
      : pose === 'cheering' || pose === 'clinking'
      ? { y: [0, -3, 0] }
      : { y: [0, -1.5, 0] };

  return (
    <motion.div
      animate={bodyBob}
      transition={{ duration: pose === 'dancing' ? 1.1 : 2.2, repeat: Infinity, ease: 'easeInOut' }}
      className={`inline-flex flex-col items-center select-none ${className}`}
      style={{ transform: scale !== 1 ? `scale(${scale})` : undefined }}
    >
      <svg width="62" height="92" viewBox="0 0 62 92" className="overflow-visible">
        {/* Soft Ground Watercolor Shadow */}
        <ellipse cx="31" cy="88" rx="16" ry="3.5" fill="rgba(42,36,32,0.14)" />

        {/* Back Hair for long-haired friends */}
        {(s.hairStyle === 'long-wavy' ||
          s.hairStyle === 'mid-wavy' ||
          s.hairStyle === 'voluminous-curls' ||
          s.hairStyle === 'sunnies-top') && (
          <path
            d="M18 18 Q13 31 18 42 L44 42 Q49 31 44 18 Q42 8 31 8 Q20 8 18 18 Z"
            fill={s.hair}
            stroke="#2A2420"
            strokeWidth="1.2"
          />
        )}

        {/* Legs & Coastal Sandals */}
        <line x1="26" y1="62" x2="24" y2="85" stroke={s.skin} strokeWidth="4.2" strokeLinecap="round" />
        <line x1="36" y1="62" x2="38" y2="85" stroke={s.skin} strokeWidth="4.2" strokeLinecap="round" />
        <path d="M21 85 L27 85" stroke="#5C524B" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M35 85 L41 85" stroke="#5C524B" strokeWidth="2.8" strokeLinecap="round" />

        {/* Trousers / Sundress */}
        {id === 'purvika' ? (
          <path
            d="M21 39 L41 39 L46 67 Q31 70 16 67 Z"
            fill={s.top}
            stroke="#2A2420"
            strokeWidth="1.3"
          />
        ) : (
          <path
            d="M22 54 L40 54 L42 69 L33 69 L31 60 L29 69 L20 69 Z"
            fill={s.bottom}
            stroke="#2A2420"
            strokeWidth="1.3"
          />
        )}

        {/* Torso / Signature Top */}
        {id !== 'purvika' && (
          <path
            d="M21 36 Q31 34 41 36 L42 55 L20 55 Z"
            fill={s.top}
            stroke="#2A2420"
            strokeWidth="1.3"
          />
        )}
        {id === 'anush' && (
          <g fill={s.topAccent}>
            <rect x="23" y="38" width="4" height="4" />
            <rect x="31" y="38" width="4" height="4" />
            <rect x="27" y="43" width="4" height="4" />
            <rect x="35" y="43" width="4" height="4" />
            <rect x="23" y="48" width="4" height="4" />
            <rect x="31" y="48" width="4" height="4" />
          </g>
        )}
        {id === 'bijesh' && (
          <g stroke={s.topAccent} strokeWidth="1.2" opacity="0.8">
            <line x1="25" y1="36" x2="25" y2="55" />
            <line x1="31" y1="36" x2="31" y2="55" />
            <line x1="37" y1="36" x2="37" y2="55" />
            <line x1="21" y1="42" x2="41" y2="42" />
            <line x1="21" y1="49" x2="41" y2="49" />
          </g>
        )}
        {id === 'madhu' && (
          <path d="M29 36 L33 36 L31 42 Z" fill={s.topAccent} opacity="0.7" />
        )}

        {/* Left Arm */}
        <path
          d={
            pose === 'waving' || pose === 'cheering' || pose === 'dancing'
              ? 'M21 38 Q12 31 10 21'
              : 'M21 38 Q16 47 18 55'
          }
          fill="none"
          stroke={s.skin}
          strokeWidth="3.8"
          strokeLinecap="round"
        />

        {/* Right Arm + Pose Props */}
        {pose === 'clinking' ? (
          <g>
            <path
              d="M41 38 Q48 33 52 25"
              fill="none"
              stroke={s.skin}
              strokeWidth="3.8"
              strokeLinecap="round"
            />
            {/* Beer Glass / Bottle in Hand */}
            <rect x="49" y="15" width="6" height="10" rx="1.2" fill="#E8B954" stroke="#2A2420" strokeWidth="1" />
            <path d="M49 17 L55 17" stroke="#FFFDF8" strokeWidth="2.5" />
          </g>
        ) : pose === 'camera' ? (
          <g>
            <path
              d="M41 38 Q45 33 39 29"
              fill="none"
              stroke={s.skin}
              strokeWidth="3.8"
              strokeLinecap="round"
            />
            <rect x="33" y="25" width="11" height="8" rx="1.5" fill="#2A2420" stroke="#FBF7F0" strokeWidth="0.9" />
            <circle cx="38.5" cy="29" r="2.2" fill="#5E8C9A" />
          </g>
        ) : pose === 'luggage' ? (
          <g>
            <path
              d="M41 38 Q45 48 47 56"
              fill="none"
              stroke={s.skin}
              strokeWidth="3.8"
              strokeLinecap="round"
            />
            {/* Rolling Suitcase */}
            <line x1="48" y1="54" x2="48" y2="63" stroke="#5C524B" strokeWidth="1.5" />
            <rect x="43" y="63" width="13" height="20" rx="2.5" fill="#C46B4D" stroke="#2A2420" strokeWidth="1.2" />
            <line x1="45" y1="68" x2="54" y2="68" stroke="#F3DDA4" strokeWidth="1.5" />
            <circle cx="46" cy="85" r="2" fill="#2A2420" />
            <circle cx="53" cy="85" r="2" fill="#2A2420" />
          </g>
        ) : pose === 'cheering' || pose === 'dancing' ? (
          <path
            d="M41 38 Q49 30 51 20"
            fill="none"
            stroke={s.skin}
            strokeWidth="3.8"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M41 38 Q46 47 44 55"
            fill="none"
            stroke={s.skin}
            strokeWidth="3.8"
            strokeLinecap="round"
          />
        )}

        {/* Head */}
        <circle cx="31" cy="22" r="11" fill={s.skin} stroke="#2A2420" strokeWidth="1.3" />
        <circle cx="25" cy="24" r="1.8" fill="#C46B4D" opacity="0.32" />
        <circle cx="37" cy="24" r="1.8" fill="#C46B4D" opacity="0.32" />
        <circle cx="27" cy="21" r="1.25" fill="#2A2420" />
        <circle cx="35" cy="21" r="1.25" fill="#2A2420" />
        <path
          d="M27.5 25.8 Q31 28.5 34.5 25.8"
          fill="none"
          stroke="#2A2420"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {s.beard && (
          <path
            d="M22 24.5 Q24 32.5 31 32.8 Q38 32.5 40 24.5 Q36.5 29.5 31 29.7 Q25.5 29.5 22 24.5 Z"
            fill="#2A2420"
            opacity="0.78"
          />
        )}

        {s.glasses === 'rect-clear' && (
          <g fill="rgba(255,253,248,0.28)" stroke="#EAE3D5" strokeWidth="1.3">
            <rect x="22.5" y="18" width="7" height="5.2" rx="1.4" />
            <rect x="32.5" y="18" width="7" height="5.2" rx="1.4" />
            <line x1="29.5" y1="20.2" x2="32.5" y2="20.2" />
          </g>
        )}
        {s.glasses === 'aviator' && (
          <g fill="rgba(255,253,248,0.18)" stroke="#2A2420" strokeWidth="1.3">
            <rect x="22" y="18" width="7.5" height="5.5" rx="1.8" />
            <rect x="32.5" y="18" width="7.5" height="5.5" rx="1.8" />
            <line x1="29.5" y1="19" x2="32.5" y2="19" />
            <line x1="29.5" y1="21" x2="32.5" y2="21" />
          </g>
        )}
        {s.glasses === 'round' && (
          <g fill="rgba(255,253,248,0.2)" stroke="#3D342E" strokeWidth="1.2">
            <circle cx="26.2" cy="20.8" r="3.6" />
            <circle cx="35.8" cy="20.8" r="3.6" />
            <line x1="29.8" y1="20.5" x2="32.2" y2="20.5" />
          </g>
        )}

        {/* Front Hair Crowns */}
        {(s.hairStyle === 'curly-puff' || s.hairStyle === 'curly-round') && (
          <path
            d="M19.5 18 Q18 10 25 8.5 Q31 5.5 37 8.5 Q44 10 42.5 18 Q38 13.5 31 14 Q24 13.5 19.5 18 Z"
            fill={s.hair}
            stroke="#2A2420"
            strokeWidth="1.2"
          />
        )}
        {s.hairStyle !== 'curly-puff' && s.hairStyle !== 'curly-round' && (
          <path
            d="M19.5 18 Q21 10 31 10.5 Q41 10 42.5 18 Q37 13.5 31 13.5 Q25 13.5 19.5 18 Z"
            fill={s.hair}
          />
        )}
        {s.hairStyle === 'sunnies-top' && (
          <g>
            <rect x="23" y="8" width="6.5" height="3.8" rx="1.4" fill="#3B312B" stroke="#2A2420" strokeWidth="0.9" />
            <rect x="32.5" y="8" width="6.5" height="3.8" rx="1.4" fill="#3B312B" stroke="#2A2420" strokeWidth="0.9" />
            <line x1="29.5" y1="9.6" x2="32.5" y2="9.6" stroke="#2A2420" strokeWidth="1" />
          </g>
        )}
      </svg>

      <span className="font-script text-base text-[#2A2420] leading-none mt-0.5">
        {s.name}
      </span>
    </motion.div>
  );
};

/**
 * Cute Storybook Props: Beer Bottles, Clinking Mugs, Fairy Lights, Disco Sparkle & Road Signs
 */
export const BeachShackBeerVignette: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 110 72" className={`w-24 h-auto select-none ${className}`} aria-hidden="true">
    {/* Little wooden shack table */}
    <rect x="14" y="48" width="82" height="5" rx="2" fill="#8C6245" stroke="#2A2420" strokeWidth="1.2" />
    <line x1="28" y1="53" x2="24" y2="68" stroke="#6E4B32" strokeWidth="3" strokeLinecap="round" />
    <line x1="82" y1="53" x2="86" y2="68" stroke="#6E4B32" strokeWidth="3" strokeLinecap="round" />

    {/* Two cute illustrated beer bottles */}
    <g transform="translate(26, 16)">
      <path d="M5 0 L9 0 L10 10 L13 15 L13 32 L1 32 L1 15 L4 10 Z" fill="#7A8E78" stroke="#2A2420" strokeWidth="1.2" />
      <rect x="3" y="18" width="8" height="7" fill="#F3DDA4" />
      <rect x="4.5" y="0" width="5" height="2.2" fill="#C46B4D" />
    </g>
    <g transform="translate(44, 19) rotate(6)">
      <path d="M5 0 L9 0 L10 10 L13 15 L13 29 L1 29 L1 15 L4 10 Z" fill="#A67246" stroke="#2A2420" strokeWidth="1.2" />
      <rect x="3" y="16" width="8" height="6" fill="#FFFDF8" />
    </g>

    {/* Frothy beer mug */}
    <g transform="translate(68, 24)">
      <rect x="0" y="5" width="16" height="19" rx="2" fill="#E8B954" stroke="#2A2420" strokeWidth="1.2" />
      <path d="M16 9 Q22 9 22 14 Q22 19 16 19" fill="none" stroke="#2A2420" strokeWidth="1.5" />
      <path d="M-1 5 Q4 0 8 4 Q12 0 17 5 Z" fill="#FFFDF8" stroke="#2A2420" strokeWidth="1" />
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
    <div className="relative flex items-center justify-center gap-4 select-none" aria-hidden="true">
      <motion.svg
        animate={prefersReducedMotion ? undefined : { y: [0, -4, 0], rotate: [-4, 4, -4] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        viewBox="0 0 36 36"
        className="w-7 h-7 text-[#F3DDA4]"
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

      {/* Cute Gouache Disco Ball */}
      <motion.svg
        animate={prefersReducedMotion ? undefined : { rotate: [-5, 5, -5] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        viewBox="0 0 54 64"
        className="w-12 h-14"
      >
        <line x1="27" y1="0" x2="27" y2="14" stroke="#F3DDA4" strokeWidth="1.5" />
        <circle cx="27" cy="34" r="18" fill="#E7DFD1" stroke="#2A2420" strokeWidth="1.4" />
        <ellipse cx="27" cy="34" rx="18" ry="7" fill="none" stroke="#5E8C9A" strokeWidth="0.9" opacity="0.6" />
        <ellipse cx="27" cy="34" rx="8" ry="18" fill="none" stroke="#C46B4D" strokeWidth="0.9" opacity="0.5" />
        <circle cx="21" cy="27" r="2.2" fill="#FFFDF8" />
        <circle cx="33" cy="39" r="2" fill="#F3DDA4" />
        {/* Soft warm light rays */}
        <path d="M8 22 L2 18 M46 22 L52 18 M9 46 L3 50 M45 46 L51 50" stroke="#F3DDA4" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      </motion.svg>

      <motion.svg
        animate={prefersReducedMotion ? undefined : { y: [0, 4, 0], rotate: [4, -4, 4] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        viewBox="0 0 36 36"
        className="w-7 h-7 text-[#E59A7C]"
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
