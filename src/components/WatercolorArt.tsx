import React from 'react';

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
