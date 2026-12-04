import React from 'react';
import { GoaPlaceCategory } from '../types';

export const PlaceCategoryWatercolor: React.FC<{ category: GoaPlaceCategory }> = ({ category }) => {
  switch (category) {
    case 'Cafe':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full bg-[#F5EFE4]">
          <rect width="240" height="150" fill="#F5EFE4" />
          <circle cx="185" cy="36" r="24" fill="#F3DDA4" opacity="0.7" />
          <path d="M0 115 Q60 100 120 115 T240 112 L240 150 L0 150 Z" fill="#7A8E78" opacity="0.22" />
          <path d="M74 68 L150 68 L142 108 Q138 118 112 118 Q86 118 82 108 Z" fill="#FFFDF8" stroke="#2A2420" strokeWidth="1.8" />
          <path d="M148 75 Q166 75 166 89 Q166 102 145 102" fill="none" stroke="#2A2420" strokeWidth="1.8" />
          <ellipse cx="112" cy="120" rx="50" ry="6" fill="#C46B4D" opacity="0.35" />
          <path d="M98 54 Q102 44 97 36 M112 52 Q117 42 112 34 M126 54 Q130 44 126 36" fill="none" stroke="#C46B4D" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'Restaurant':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full bg-[#F8F1E3]">
          <rect width="240" height="150" fill="#F8F1E3" />
          <circle cx="120" cy="78" r="42" fill="#FFFDF8" stroke="#2A2420" strokeWidth="1.6" />
          <circle cx="120" cy="78" r="32" fill="none" stroke="#C46B4D" strokeWidth="1" strokeDasharray="3 3" />
          <path d="M96 78 Q120 60 144 78 Q120 96 96 78 Z" fill="#C46B4D" opacity="0.75" />
          <circle cx="112" cy="75" r="5" fill="#F3DDA4" />
          <line x1="60" y1="44" x2="60" y2="112" stroke="#5C524B" strokeWidth="2" strokeLinecap="round" />
          <line x1="180" y1="44" x2="180" y2="112" stroke="#5C524B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'Beach':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full bg-[#E5EDF0]">
          <rect width="240" height="150" fill="#E5EDF0" />
          <circle cx="176" cy="40" r="20" fill="#F3DDA4" />
          <path d="M0 78 Q60 70 120 78 T240 76 L240 112 L0 112 Z" fill="#5E8C9A" opacity="0.58" />
          <path d="M0 106 Q75 94 150 106 T240 104 L240 150 L0 150 Z" fill="#F3DDA4" opacity="0.7" />
          <path d="M46 116 Q54 70 38 36" stroke="#7A6552" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M38 36 Q12 26 4 42 Q22 42 38 36 Z" fill="#7A8E78" />
          <path d="M38 36 Q66 28 74 44 Q54 42 38 36 Z" fill="#7A8E78" />
        </svg>
      );
    case 'Bar':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full bg-[#EAE2D6]">
          <rect width="240" height="150" fill="#EAE2D6" />
          <circle cx="62" cy="36" r="16" fill="#F3DDA4" opacity="0.85" />
          <path d="M92 52 L148 52 L120 88 Z" fill="#C46B4D" opacity="0.45" stroke="#2A2420" strokeWidth="1.6" />
          <line x1="120" y1="88" x2="120" y2="122" stroke="#2A2420" strokeWidth="1.8" />
          <line x1="102" y1="122" x2="138" y2="122" stroke="#2A2420" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="144" cy="48" r="9" fill="#F3DDA4" stroke="#2A2420" strokeWidth="1.2" />
        </svg>
      );
    case 'Sunset Spot':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full bg-[#F5E1CE]">
          <rect width="240" height="150" fill="#F5E1CE" />
          <circle cx="120" cy="78" r="34" fill="#F3DDA4" />
          <circle cx="120" cy="84" r="24" fill="#C46B4D" opacity="0.65" />
          <path d="M0 98 L240 98 L240 150 L0 150 Z" fill="#5E8C9A" opacity="0.45" />
          <path d="M0 112 L78 88 L112 118 L0 130 Z" fill="#2A2420" opacity="0.65" />
        </svg>
      );
    case 'Activity':
    default:
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full bg-[#E8ECE4]">
          <rect width="240" height="150" fill="#E8ECE4" />
          <path d="M30 112 Q86 58 140 90 T214 54" fill="none" stroke="#C46B4D" strokeWidth="2.5" strokeDasharray="5 5" strokeLinecap="round" />
          <circle cx="54" cy="96" r="10" fill="#5E8C9A" />
          <circle cx="196" cy="60" r="10" fill="#F3DDA4" stroke="#2A2420" strokeWidth="1.5" />
          <path d="M196 42 L196 60" stroke="#2A2420" strokeWidth="1.5" />
        </svg>
      );
  }
};

export const GoaPostageStamp: React.FC<{ label?: string; sub?: string; className?: string }> = ({
  label = 'GOA · JAN 2027',
  sub = 'AIR MAIL',
  className = '',
}) => (
  <div
    className={`inline-flex flex-col items-center justify-center px-3 py-2 bg-[#FFFDF8] border border-dashed border-[#C46B4D]/70 text-[#C46B4D] shadow-sm select-none ${className}`}
  >
    <span className="font-sans text-[8px] uppercase tracking-[0.22em]">{sub}</span>
    <span className="font-display italic text-sm font-semibold text-[#2A2420] leading-tight">
      {label}
    </span>
  </div>
);
