import React from 'react';
import { FriendCharacter } from '../types';
import { StorybookCharacterHead } from './StorybookCharacters';

export const GoaCabIllustration: React.FC<{ friends: FriendCharacter[] }> = ({ friends }) => (
  <div className="relative w-full max-w-[380px] mx-auto select-none">
    <svg viewBox="0 0 380 155" className="w-full h-auto drop-shadow-[0_14px_24px_rgba(42,36,32,0.16)]">
      {/* Vintage Taxi Roof Sign */}
      <rect x="155" y="18" width="54" height="14" rx="4" fill="#2A2420" />
      <text x="182" y="28" textAnchor="middle" fill="#F3DDA4" fontSize="8" fontFamily="serif" fontStyle="italic">
        Goa Cab
      </text>

      {/* Butter Yellow Lower Body + Deep Espresso Roof */}
      <path
        d="M52 72 L96 34 Q108 30 120 30 L248 30 Q268 30 288 68 L346 76 Q362 80 362 96 L362 116 Q362 124 352 124 L26 124 Q18 124 18 114 L18 88 Q18 76 52 72 Z"
        fill="#E9C87B"
        stroke="#2A2420"
        strokeWidth="1.5"
      />
      <path d="M72 68 L98 34 Q108 30 120 30 L248 30 Q268 30 286 68 Z" fill="#2A2420" />

      {/* Cabin Windows */}
      <path d="M98 38 L175 38 L175 66 L78 66 Z" fill="#D6E5EA" />
      <path d="M184 38 L244 38 L272 66 L184 66 Z" fill="#D6E5EA" />

      {/* Headlight & Taillight */}
      <circle cx="354" cy="92" r="6.5" fill="#FBF7F0" stroke="#2A2420" strokeWidth="1" />
      <rect x="18" y="88" width="6" height="14" rx="2" fill="#C46B4D" />

      {/* Wheels */}
      <circle cx="94" cy="124" r="23" fill="#2A2420" />
      <circle cx="94" cy="124" r="11.5" fill="#E7DFD1" />
      <circle cx="286" cy="124" r="23" fill="#2A2420" />
      <circle cx="286" cy="124" r="11.5" fill="#E7DFD1" />
    </svg>

    {/* 6 Consistent Illustrated Characters Looking Out Cab Windows */}
    <div className="absolute top-[25%] left-[22.5%] w-[48%] flex items-center justify-between -space-x-1 pointer-events-none">
      {friends.map((f) => (
        <div key={f.id} className="shrink-0">
          <StorybookCharacterHead id={f.id} size={24} />
        </div>
      ))}
    </div>
  </div>
);

interface ScootyProps {
  bodyColor: string;
  accentColor: string;
}

export const ScootyIllustration: React.FC<ScootyProps> = ({ bodyColor, accentColor }) => (
  <svg viewBox="0 0 200 92" className="w-32 sm:w-40 h-auto drop-shadow-[0_8px_14px_rgba(42,36,32,0.16)]">
    <circle cx="42" cy="70" r="15" fill="#2A2420" />
    <circle cx="42" cy="70" r="8.5" fill="#E7DFD1" />
    <circle cx="42" cy="70" r="3" fill="#2A2420" />
    <circle cx="158" cy="70" r="15" fill="#2A2420" />
    <circle cx="158" cy="70" r="8.5" fill="#E7DFD1" />
    <circle cx="158" cy="70" r="3" fill="#2A2420" />
    <rect x="18" y="64" width="26" height="6" rx="3" fill="#7D7268" />
    <path d="M24 62 Q22 38 55 38 L92 38 L108 58 L32 64 Z" fill={bodyColor} />
    <path d="M36 38 Q62 32 90 36 L86 42 L34 42 Z" fill="#5C524B" />
    <path d="M90 58 L128 58 L134 65 L86 65 Z" fill="#2A2420" />
    <path d="M128 60 L144 26 Q150 22 156 28 L164 62 L132 62 Z" fill={bodyColor} />
    <path d="M40 48 L86 48" stroke={accentColor} strokeWidth="3.5" strokeLinecap="round" />
    <path d="M140 24 L134 10 L146 10" stroke="#2A2420" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    <circle cx="132" cy="10" r="3.5" fill="#A89F96" />
    <circle cx="156" cy="27" r="5.5" fill="#F3DDA4" />
    <path d="M162 24 L196 14 L196 40 L162 30 Z" fill="#F3DDA4" opacity="0.24" />
  </svg>
);
