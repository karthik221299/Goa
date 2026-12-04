import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Clock, ArrowDown } from 'lucide-react';
import { GoaPostageStamp } from './WatercolorArt';

interface Scene1CountdownProps {
  onStartAdventure: () => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeISTCountdown(timeHHMM: string): TimeRemaining {
  const [hh, mm] = timeHHMM.split(':');
  const safeHH = (hh || '00').padStart(2, '0');
  const safeMM = (mm || '00').padStart(2, '0');
  const targetMs = new Date(`2027-01-07T${safeHH}:${safeMM}:00+05:30`).getTime();
  const diff = Math.max(0, targetMs - Date.now());

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
  };
}

export const Scene1Countdown: React.FC<Scene1CountdownProps> = ({ onStartAdventure }) => {
  const prefersReducedMotion = useReducedMotion();
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [departureTime, setDepartureTime] = useState<string>(
    () => localStorage.getItem('goa_departure_ist') || '00:00'
  );
  const [showTimeConfig, setShowTimeConfig] = useState(false);
  const [remaining, setRemaining] = useState<TimeRemaining>(() =>
    computeISTCountdown(localStorage.getItem('goa_departure_ist') || '00:00')
  );

  useEffect(() => {
    localStorage.setItem('goa_departure_ist', departureTime);
    setRemaining(computeISTCountdown(departureTime));
    const timer = window.setInterval(() => {
      setRemaining(computeISTCountdown(departureTime));
    }, 1000);
    return () => clearInterval(timer);
  }, [departureTime]);

  const istDisplayTime = (() => {
    const [hStr, mStr] = departureTime.split(':');
    const h = Number(hStr || 0);
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${String(h12).padStart(2, '0')}:${(mStr || '00').padStart(2, '0')} ${suffix} IST`;
  })();

  return (
    <section
      id="scene-1"
      className="relative min-h-[100dvh] py-10 px-4 sm:px-8 flex flex-col justify-between overflow-hidden bg-[#FBF7F0] text-[#2A2420]"
    >
      {/* Soft Gouache Sky & Warm Sun Wash */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 24%, rgba(243,221,164,0.48), transparent 60%), linear-gradient(180deg, rgba(214,229,234,0.45) 0%, rgba(251,247,240,0.92) 56%, rgba(214,229,234,0.5) 100%)',
        }}
      />

      {/* Archival Stationery Border */}
      <div
        aria-hidden="true"
        className="absolute inset-3 sm:inset-6 border border-[#2A2420]/12 pointer-events-none"
      />

      {/* Drifting Gouache Clouds */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { x: ['-4%', '4%', '-4%'] }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
        className="absolute top-10 inset-x-0 flex justify-around pointer-events-none opacity-80"
      >
        <svg viewBox="0 0 180 60" className="w-36 sm:w-52 h-auto text-[#FFFDF8]">
          <ellipse cx="65" cy="36" rx="46" ry="15" fill="currentColor" />
          <ellipse cx="102" cy="28" rx="34" ry="16" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 180 60" className="w-32 sm:w-48 h-auto text-[#FFFDF8] mt-5">
          <ellipse cx="75" cy="34" rx="44" ry="14" fill="currentColor" />
          <ellipse cx="112" cy="26" rx="30" ry="14" fill="currentColor" />
        </svg>
      </motion.div>

      {/* Swaying Sage Palms */}
      <motion.svg
        animate={prefersReducedMotion ? undefined : { rotate: [-1.5, 1.5, -1.5] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: 'bottom left' }}
        aria-hidden="true"
        viewBox="0 0 180 260"
        className="absolute bottom-12 -left-10 sm:left-2 w-36 sm:w-52 h-auto text-[#7A8E78]/40 pointer-events-none"
      >
        <path d="M18 255 Q34 155 72 72" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M72 72 Q22 46 4 84 Q40 82 72 72 Z" fill="currentColor" />
        <path d="M72 72 Q122 42 154 78 Q112 80 72 72 Z" fill="currentColor" />
        <path d="M72 72 Q46 18 14 26 Q42 52 72 72 Z" fill="currentColor" />
        <path d="M72 72 Q105 18 136 28 Q104 54 72 72 Z" fill="currentColor" />
      </motion.svg>

      <motion.svg
        animate={prefersReducedMotion ? undefined : { rotate: [1.5, -1.5, 1.5] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: 'bottom right' }}
        aria-hidden="true"
        viewBox="0 0 180 260"
        className="absolute bottom-12 -right-10 sm:right-2 w-36 sm:w-52 h-auto text-[#7A8E78]/35 pointer-events-none"
      >
        <path d="M162 255 Q144 155 108 74" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M108 74 Q58 44 26 80 Q68 82 108 74 Z" fill="currentColor" />
        <path d="M108 74 Q156 48 176 86 Q140 84 108 74 Z" fill="currentColor" />
        <path d="M108 74 Q76 20 44 30 Q76 56 108 74 Z" fill="currentColor" />
      </motion.svg>

      {/* Top Date Line */}
      <header className="relative z-10 text-center pt-3">
        <p className="font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#5E8C9A] font-medium">
          By Post · Bangalore to Goa · Jan 7–10, 2027
        </p>
      </header>

      {/* Interactive Illustrated Envelope -> Animated Postcard */}
      <div className="relative z-20 w-full max-w-lg mx-auto my-auto py-6">
        <AnimatePresence mode="wait">
          {!envelopeOpen ? (
            <motion.div
              key="closed-envelope"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -14 }}
              transition={{ duration: 0.45 }}
              className="flex flex-col items-center"
            >
              <button
                type="button"
                onClick={() => setEnvelopeOpen(true)}
                aria-label="Tap illustrated envelope to open your Goa holiday invitation"
                className="group relative w-full max-w-[380px] aspect-[1.42/1] bg-[#F7EFE1] border border-[#2A2420]/20 shadow-[0_22px_50px_rgba(42,36,32,0.14)] p-5 sm:p-6 flex flex-col justify-between text-left cursor-pointer transition-transform hover:-translate-y-1 active:scale-[0.99]"
              >
                {/* Envelope Triangular Fold Flap */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 380 140"
                  className="absolute top-0 inset-x-0 w-full h-auto pointer-events-none"
                >
                  <path
                    d="M0 0 L190 116 L380 0 Z"
                    fill="#EFE4D0"
                    stroke="rgba(42,36,32,0.14)"
                    strokeWidth="1"
                  />
                </svg>

                {/* Stamp & Address Line */}
                <div className="relative z-10 flex items-start justify-between">
                  <div className="pt-1">
                    <p className="font-sans text-[9px] uppercase tracking-[0.22em] text-[#5C524B]">
                      Special Delivery
                    </p>
                    <p className="font-script text-xl text-[#2A2420] mt-0.5 leading-tight">
                      To the six of us,
                    </p>
                  </div>
                  <GoageStampMini />
                </div>

                {/* Center Terracotta Wax Seal */}
                <div className="relative z-20 flex flex-col items-center my-auto pt-2">
                  <motion.div
                    animate={prefersReducedMotion ? undefined : { scale: [1, 1.04, 1] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-16 h-16 rounded-full bg-[#C46B4D] shadow-[0_6px_16px_rgba(196,107,77,0.4)] border-2 border-[#A45236] flex flex-col items-center justify-center text-[#FBF7F0]"
                  >
                    <span className="font-display italic text-xl font-bold leading-none">
                      L&amp;F
                    </span>
                    <span className="font-sans text-[7px] uppercase tracking-[0.2em] mt-0.5 opacity-90">
                      Goa
                    </span>
                  </motion.div>
                </div>

                {/* Bottom Envelope Address */}
                <div className="relative z-10 flex items-end justify-between border-t border-[#2A2420]/10 pt-2">
                  <p className="font-serif italic text-xs text-[#5C524B]">
                    Karthik, Madhu, Bijesh, Purvika, Chikki &amp; Anush
                  </p>
                  <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-[#C46B4D] font-semibold">
                    Tap to open
                  </span>
                </div>
              </button>

              <p className="font-script text-2xl text-[#5C524B] mt-5 text-center">
                Tap the wax seal to open your postcard invitation
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="opened-postcard"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="postcard-surface p-5 sm:p-8 relative"
            >
              {/* Washi Tape Accent + Postage Stamp */}
              <div
                aria-hidden="true"
                className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 washi-tape -rotate-1 pointer-events-none"
              />

              <div className="flex items-start justify-between gap-2 mb-4">
                <button
                  type="button"
                  onClick={() => setEnvelopeOpen(false)}
                  className="font-sans text-[10px] uppercase tracking-[0.18em] text-[#5C524B] hover:text-[#2A2420] underline underline-offset-4 cursor-pointer"
                >
                  Fold Envelope
                </button>
                <GoaPostageStamp label="GOA · 07 JAN" sub="Vande Bharat" />
              </div>

              <div className="text-center">
                <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#2A2420] leading-[0.98]">
                  LOST &amp; FOUND <span className="italic font-normal text-[#C46B4D]">in Goa</span>
                </h1>

                <p className="font-serif italic text-sm sm:text-base text-[#5C524B] mt-2.5">
                  Six friends. One trip. Unlimited questionable decisions.
                </p>

                <div className="w-16 h-px bg-[#C46B4D]/40 mx-auto my-5" />

                {/* Live Countdown */}
                <div className="grid grid-cols-4 divide-x divide-[#2A2420]/15 border-y border-[#2A2420]/15 py-2.5">
                  {[
                    { label: 'Days', value: remaining.days },
                    { label: 'Hours', value: remaining.hours },
                    { label: 'Mins', value: remaining.minutes },
                    { label: 'Secs', value: remaining.seconds },
                  ].map((item) => (
                    <div key={item.label} className="px-1 text-center">
                      <div className="font-display text-2xl sm:text-3xl font-semibold text-[#2A2420] tabular-nums leading-none">
                        {String(item.value).padStart(2, '0')}
                      </div>
                      <div className="font-sans text-[9px] uppercase tracking-[0.18em] text-[#5C524B] mt-1">
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#5C524B] font-sans">
                  <span>Jan 7, 2027 · {istDisplayTime}</span>
                  <button
                    type="button"
                    onClick={() => setShowTimeConfig((v) => !v)}
                    className="inline-flex items-center gap-1 text-[#C46B4D] underline underline-offset-4 cursor-pointer"
                  >
                    <Clock className="w-3 h-3" />
                    <span>{showTimeConfig ? 'Done' : 'Adjust time'}</span>
                  </button>
                </div>

                {showTimeConfig && (
                  <div className="mt-2 inline-flex items-center gap-2 bg-[#FBF7F0] border border-[#2A2420]/15 px-3 py-1 text-xs">
                    <label htmlFor="ist-departure-input" className="text-[#5C524B] font-sans">
                      IST:
                    </label>
                    <input
                      id="ist-departure-input"
                      type="time"
                      value={departureTime}
                      onChange={(e) => setDepartureTime(e.target.value || '00:00')}
                      className="bg-transparent border-b border-[#2A2420]/25 px-1 text-[#2A2420] font-mono"
                    />
                  </div>
                )}

                {/* Small Handwritten Invitation Letter */}
                <div className="mt-5 bg-[#FBF7F0] border border-[#2A2420]/10 p-4 text-center">
                  <p className="font-script text-2xl text-[#C46B4D] leading-snug">
                    &ldquo;Dear Bangalore, we&rsquo;re taking a little break.&rdquo;
                  </p>
                  <p className="font-serif text-xs sm:text-sm text-[#5C524B] mt-1.5 leading-relaxed">
                    Pack light linen, silence the weekday alarms, and meet us at the train with your sharpest sunglasses. Four slow days of coastlines, cafes, and questionable navigation await.
                  </p>
                </div>

                {/* Tasteful Open Your Invitation Button */}
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={onStartAdventure}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#2A2420] hover:bg-[#3F3630] text-[#FBF7F0] font-sans text-xs uppercase tracking-[0.2em] font-medium transition-colors cursor-pointer"
                  >
                    <span>Open Your Invitation</span>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Watercolour Ocean Waves */}
      <div aria-hidden="true" className="relative z-10 -mx-4 sm:-mx-8 -mb-10 pt-2 pointer-events-none">
        <motion.div
          animate={prefersReducedMotion ? undefined : { x: ['0%', '-6%', '0%'] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="w-[112%]"
        >
          <svg viewBox="0 0 1200 90" className="w-full h-14 sm:h-20" preserveAspectRatio="none">
            <path
              d="M0 36 Q150 10 300 36 T600 36 T900 36 T1200 36 L1200 90 L0 90 Z"
              fill="#5E8C9A"
              opacity="0.22"
            />
            <path
              d="M0 52 Q160 28 320 52 T640 52 T960 52 T1200 52 L1200 90 L0 90 Z"
              fill="#5E8C9A"
              opacity="0.35"
            />
          </svg>
        </motion.div>
      </div>
    </section>
  );
};

const GoageStampMini: React.FC = () => (
  <div className="w-12 h-14 bg-[#FFFDF8] border border-dashed border-[#5E8C9A]/70 flex flex-col items-center justify-center p-1 rotate-3 shadow-xs">
    <svg viewBox="0 0 36 28" className="w-7 h-5 text-[#5E8C9A]">
      <circle cx="24" cy="8" r="4" fill="#F3DDA4" />
      <path d="M0 22 Q10 15 20 22 T36 20 L36 28 L0 28 Z" fill="currentColor" opacity="0.6" />
    </svg>
    <span className="font-sans text-[7px] uppercase tracking-wider text-[#2A2420] mt-0.5">
      GOA · 27
    </span>
  </div>
);
