import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Clock, ArrowDown, RefreshCw } from 'lucide-react';
import { FRIENDS } from '../data/tripData';
import { FriendId } from '../types';
import { CharacterSelectorGate } from './CharacterSelectorGate';
import { StorybookCharacterHead } from './StorybookCharacters';
import { GoaPostageStamp } from './WatercolorArt';

interface Scene1CountdownProps {
  isOpen: boolean;
  selectedFriendId: FriendId | null;
  isPickingCharacter: boolean;
  welcomeMessage: string | null;
  onOpenEnvelope: () => void;
  onSelectFriend: (id: FriendId) => void;
  onRequestSwitchCharacter: () => void;
  onCancelSwitchCharacter: () => void;
  onStartStory: () => void;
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

export const Scene1Countdown: React.FC<Scene1CountdownProps> = ({
  isOpen,
  selectedFriendId,
  isPickingCharacter,
  welcomeMessage,
  onOpenEnvelope,
  onSelectFriend,
  onRequestSwitchCharacter,
  onCancelSwitchCharacter,
  onStartStory,
}) => {
  const prefersReducedMotion = useReducedMotion();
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

  const selectedFriend = FRIENDS.find((f) => f.id === selectedFriendId) || null;
  const showSelector = isOpen && (!selectedFriendId || isPickingCharacter);

  return (
    <section
      id="scene-1"
      className="relative min-h-[100dvh] py-10 px-4 sm:px-8 flex flex-col justify-between overflow-hidden bg-[#FBF7F0] text-[#2A2420]"
    >
      {/* Warm Cream + Soft Ocean Sky Wash */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, rgba(243,221,164,0.45), transparent 60%), linear-gradient(180deg, rgba(214,229,234,0.38) 0%, rgba(251,247,240,0.95) 60%, rgba(214,229,234,0.42) 100%)',
        }}
      />

      {/* Archival Postcard Border */}
      <div
        aria-hidden="true"
        className="absolute inset-3 sm:inset-6 border border-[#2A2420]/10 pointer-events-none"
      />

      {/* Gentle Swaying Coconut Palms */}
      <motion.svg
        animate={prefersReducedMotion ? undefined : { rotate: [-1.5, 1.5, -1.5] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: 'bottom left' }}
        aria-hidden="true"
        viewBox="0 0 180 260"
        className="absolute bottom-8 -left-10 sm:left-2 w-32 sm:w-48 h-auto text-[#7A8E78]/35 pointer-events-none"
      >
        <path d="M18 255 Q34 155 72 72" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M72 72 Q22 46 4 84 Q40 82 72 72 Z" fill="currentColor" />
        <path d="M72 72 Q122 42 154 78 Q112 80 72 72 Z" fill="currentColor" />
        <path d="M72 72 Q46 18 14 26 Q42 52 72 72 Z" fill="currentColor" />
      </motion.svg>

      <motion.svg
        animate={prefersReducedMotion ? undefined : { rotate: [1.5, -1.5, 1.5] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: 'bottom right' }}
        aria-hidden="true"
        viewBox="0 0 180 260"
        className="absolute bottom-8 -right-10 sm:right-2 w-32 sm:w-48 h-auto text-[#7A8E78]/32 pointer-events-none"
      >
        <path d="M162 255 Q144 155 108 74" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M108 74 Q58 44 26 80 Q68 82 108 74 Z" fill="currentColor" />
        <path d="M108 74 Q156 48 176 86 Q140 84 108 74 Z" fill="currentColor" />
      </motion.svg>

      <header className="relative z-10 text-center pt-2">
        <p className="font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#5E8C9A] font-medium">
          Goa · Jan 7–10, 2027
        </p>
      </header>

      {/* Main Envelope -> Character Selector -> Sliding Postcard Experience */}
      <div className="relative z-20 w-full max-w-xl mx-auto my-auto py-4">
        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.div
              key="minimal-envelope"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24, scale: 0.96 }}
              transition={{ duration: 0.45 }}
              className="flex flex-col items-center text-center max-w-md mx-auto"
            >
              {/* Vintage Envelope Illustration */}
              <div className="relative w-full max-w-[340px] aspect-[1.42/1] bg-[#F6EDE0] border border-[#2A2420]/20 shadow-[0_22px_50px_rgba(42,36,32,0.12)] p-5 flex flex-col justify-between">
                {/* Envelope Triangular Flap */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 340 130"
                  className="absolute top-0 inset-x-0 w-full h-auto pointer-events-none"
                >
                  <path
                    d="M0 0 L170 105 L340 0 Z"
                    fill="#EDE0CB"
                    stroke="rgba(42,36,32,0.14)"
                    strokeWidth="1"
                  />
                </svg>

                {/* Goa Postage Stamp */}
                <div className="relative z-10 flex items-start justify-end">
                  <GoaPostageStamp label="GOA · 2027" sub="AIR MAIL" className="rotate-3 scale-90 origin-top-right" />
                </div>

                {/* Wax Seal */}
                <div className="relative z-20 flex justify-center my-auto">
                  <motion.div
                    animate={prefersReducedMotion ? undefined : { scale: [1, 1.05, 1] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-14 h-14 rounded-full bg-[#C46B4D] shadow-[0_6px_16px_rgba(196,107,77,0.38)] border-2 border-[#A45236] flex flex-col items-center justify-center text-[#FBF7F0]"
                  >
                    <span className="font-display italic text-lg font-bold leading-none">
                      L&amp;F
                    </span>
                    <span className="font-sans text-[7px] uppercase tracking-[0.2em]">
                      Goa
                    </span>
                  </motion.div>
                </div>

                {/* Envelope Address */}
                <div className="relative z-10 text-left border-t border-[#2A2420]/10 pt-2">
                  <p className="font-script text-lg text-[#5C524B]">
                    For Karthik, Madhu, Bijesh, Purvika, Chikki &amp; Anush
                  </p>
                </div>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-wide text-[#2A2420] mt-7">
                YOU&rsquo;RE INVITED
              </h1>

              <button
                type="button"
                onClick={onOpenEnvelope}
                className="mt-4 min-h-[46px] px-7 py-3 bg-[#2A2420] hover:bg-[#3D342E] text-[#FBF7F0] font-sans text-xs uppercase tracking-[0.2em] font-medium transition-colors cursor-pointer"
              >
                OPEN YOUR INVITATION
              </button>
            </motion.div>
          ) : showSelector ? (
            <CharacterSelectorGate
              currentFriendId={selectedFriendId}
              onSelectFriend={onSelectFriend}
              onCancelSwitch={selectedFriendId ? onCancelSwitchCharacter : undefined}
            />
          ) : (
            <motion.div
              key="slid-out-postcard"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 42, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="postcard-surface p-5 sm:p-8 relative text-center max-w-md mx-auto"
            >
              <div
                aria-hidden="true"
                className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 washi-tape -rotate-1 pointer-events-none"
              />

              {/* Top Row: Selected Friend Greeting + Postage Stamp */}
              <div className="flex items-start justify-between gap-2 mb-2">
                {selectedFriend ? (
                  <div className="inline-flex items-center gap-2 bg-[#FBF7F0] border border-[#2A2420]/15 px-2.5 py-1.5 text-left">
                    <StorybookCharacterHead id={selectedFriend.id} size={26} />
                    <div>
                      <p className="font-script text-base text-[#2A2420] leading-none">
                        {welcomeMessage || `Hey ${selectedFriend.name}!`}
                      </p>
                      <button
                        type="button"
                        onClick={onRequestSwitchCharacter}
                        className="inline-flex items-center gap-1 font-sans text-[9px] uppercase tracking-[0.14em] text-[#5E8C9A] hover:text-[#C46B4D] underline underline-offset-2 cursor-pointer mt-0.5"
                      >
                        <RefreshCw className="w-2.5 h-2.5" />
                        <span>Switch character</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <span />
                )}

                <GoaPostageStamp label="JAN 7–10" sub="GOA POSTCARD" className="rotate-2 scale-90 origin-top-right shrink-0" />
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#2A2420] leading-[0.98] mt-2">
                LOST &amp; FOUND <span className="italic font-normal text-[#C46B4D]">IN GOA</span>
              </h1>

              <p className="font-serif italic text-sm sm:text-base text-[#5C524B] mt-2.5">
                Six friends. One trip. Unlimited questionable decisions.
              </p>

              <div className="w-16 h-px bg-[#C46B4D]/40 mx-auto my-5" />

              {/* Uncluttered Live Countdown */}
              <div className="grid grid-cols-4 divide-x divide-[#2A2420]/15 border-y border-[#2A2420]/15 py-3">
                {[
                  { label: 'Days', value: remaining.days },
                  { label: 'Hours', value: remaining.hours },
                  { label: 'Minutes', value: remaining.minutes },
                  { label: 'Seconds', value: remaining.seconds },
                ].map((item) => (
                  <div key={item.label} className="px-1 text-center">
                    <div className="font-display text-2xl sm:text-3xl font-semibold text-[#2A2420] tabular-nums leading-none">
                      {String(item.value).padStart(2, '0')}
                    </div>
                    <div className="font-sans text-[9px] uppercase tracking-[0.16em] text-[#5C524B] mt-1">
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
                  <span>{showTimeConfig ? 'Done' : 'Edit time'}</span>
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

              {/* Cute Handwritten Message */}
              <p className="font-script text-2xl sm:text-3xl text-[#C46B4D] mt-5 leading-snug">
                &ldquo;Dear Bangalore, we&rsquo;re taking a little break.&rdquo;
              </p>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={onStartStory}
                  className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-7 py-3 bg-[#2A2420] hover:bg-[#3F3630] text-[#FBF7F0] font-sans text-xs uppercase tracking-[0.2em] font-medium transition-colors cursor-pointer"
                >
                  <span>Begin the Story</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Gentle Coastal Waves */}
      <div aria-hidden="true" className="relative z-10 -mx-4 sm:-mx-8 -mb-10 pt-2 pointer-events-none">
        <svg viewBox="0 0 1200 75" className="w-full h-12 sm:h-16" preserveAspectRatio="none">
          <path
            d="M0 32 Q150 10 300 32 T600 32 T900 32 T1200 32 L1200 75 L0 75 Z"
            fill="#5E8C9A"
            opacity="0.24"
          />
          <path
            d="M0 46 Q160 24 320 46 T640 46 T960 46 T1200 46 L1200 75 L0 75 Z"
            fill="#5E8C9A"
            opacity="0.34"
          />
        </svg>
      </div>
    </section>
  );
};
