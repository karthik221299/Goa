import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { FRIENDS } from '../data/tripData';
import { FriendId } from '../types';
import { CharacterPose, StorybookCharacterFigure } from './StorybookCharacters';
import { GoaPostageStamp } from './WatercolorArt';

interface CharacterSelectorGateProps {
  currentFriendId: FriendId | null;
  onSelectFriend: (id: FriendId) => void;
  onCancelSwitch?: () => void;
}

const PREVIEW_POSES: Record<FriendId, CharacterPose> = {
  karthik: 'waving',
  madhu: 'beach',
  bijesh: 'standing',
  purvika: 'camera',
  chikki: 'cheering',
  anush: 'clinking',
};

export const CharacterSelectorGate: React.FC<CharacterSelectorGateProps> = ({
  currentFriendId,
  onSelectFriend,
  onCancelSwitch,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<FriendId | null>(currentFriendId);
  const [justPickedId, setJustPickedId] = useState<FriendId | null>(null);

  const previewFriend = FRIENDS.find((f) => f.id === (justPickedId || hoveredId));

  const handleChoose = (id: FriendId) => {
    setJustPickedId(id);
    window.setTimeout(() => {
      onSelectFriend(id);
    }, 520);
  };

  return (
    <motion.div
      key="character-selector-gate"
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -18, scale: 0.97 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="postcard-surface p-5 sm:p-7 relative text-center max-w-xl mx-auto"
    >
      <div
        aria-hidden="true"
        className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 washi-tape -rotate-1 pointer-events-none"
      />

      <div className="flex items-start justify-between gap-2 mb-2">
        <span className="font-sans text-[10px] uppercase tracking-[0.22em] text-[#5E8C9A] font-medium pt-1">
          Boarding Pass Check-In
        </span>
        <GoaPostageStamp label="CREW OF 6" sub="GOA 2027" className="rotate-2 scale-90 origin-top-right" />
      </div>

      <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2A2420] leading-[1.05] mt-1">
        WAIT! WHO&rsquo;S SNEAKING{' '}
        <span className="italic font-normal text-[#C46B4D]">INTO GOA?</span>
      </h2>

      <p className="font-script text-xl sm:text-2xl text-[#5C524B] mt-1.5">
        Pick your character. Your questionable decisions will be recorded.
      </p>

      {/* Six Selectable Cartoon Characters */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mt-5">
        {FRIENDS.map((friend, idx) => {
          const isPicked = justPickedId === friend.id;
          const isCurrent = !justPickedId && currentFriendId === friend.id;
          const tilts = [-1.2, 1, -0.8, 1.1, -1, 0.9];

          return (
            <motion.button
              key={friend.id}
              type="button"
              onClick={() => handleChoose(friend.id)}
              onMouseEnter={() => setHoveredId(friend.id)}
              onFocus={() => setHoveredId(friend.id)}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              style={{ rotate: prefersReducedMotion ? 0 : tilts[idx] }}
              className={`relative bg-[#FBF7F0] border px-2.5 pt-3.5 pb-2.5 flex flex-col items-center justify-between cursor-pointer transition-all text-center ${
                isPicked
                  ? 'border-[#C46B4D] bg-[#FFFDF8] ring-2 ring-[#C46B4D]/60 shadow-md'
                  : isCurrent
                  ? 'border-[#5E8C9A] bg-[#FFFDF8] ring-1 ring-[#5E8C9A]/40'
                  : 'border-[#2A2420]/18 hover:border-[#C46B4D] hover:bg-[#FFFDF8]'
              }`}
            >
              {isPicked && (
                <span className="absolute -top-2 right-1.5 bg-[#C46B4D] text-[#FBF7F0] font-sans text-[8px] uppercase tracking-[0.16em] px-1.5 py-0.5 shadow-xs">
                  That&rsquo;s Me!
                </span>
              )}
              {!isPicked && isCurrent && (
                <span className="absolute -top-2 right-1.5 bg-[#5E8C9A] text-[#FBF7F0] font-sans text-[8px] uppercase tracking-[0.14em] px-1.5 py-0.5">
                  Current
                </span>
              )}

              <StorybookCharacterFigure
                id={friend.id}
                pose={isPicked ? 'cheering' : PREVIEW_POSES[friend.id]}
                showName={false}
                scale={0.92}
              />

              <div className="mt-1">
                <span className="block font-display text-lg font-semibold text-[#2A2420] leading-none">
                  {friend.name}
                </span>
                <span className="block font-script text-sm text-[#C46B4D] leading-tight mt-0.5">
                  {friend.nickname}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Cute Welcome / Hover Note */}
      <div className="mt-4 min-h-[46px] flex items-center justify-center px-3 py-2 bg-[#FBF7F0]/80 border border-[#2A2420]/10">
        {justPickedId && previewFriend ? (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 font-script text-xl text-[#C46B4D]"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Welcome aboard, {previewFriend.name}! Opening your Goa countdown...</span>
          </motion.p>
        ) : previewFriend ? (
          <p className="font-serif italic text-xs sm:text-sm text-[#5C524B]">
            {previewFriend.name}: &ldquo;{previewFriend.secretNote}&rdquo;
          </p>
        ) : (
          <p className="font-serif italic text-xs sm:text-sm text-[#5C524B]">
            Tap your character to personalize your invitation &amp; wishlist pins on this device.
          </p>
        )}
      </div>

      <p className="mt-2 font-sans text-[10px] text-[#5C524B]/80 tracking-wide">
        Friendly trip badge stored locally on this phone · Google Sign-In secures shared wishlist updates
      </p>

      {onCancelSwitch && !justPickedId && (
        <button
          type="button"
          onClick={onCancelSwitch}
          className="mt-3 inline-flex items-center gap-1 font-sans text-[11px] uppercase tracking-[0.16em] text-[#5E8C9A] hover:text-[#2A2420] underline underline-offset-4 cursor-pointer"
        >
          <span>Keep current character &amp; return</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      )}
    </motion.div>
  );
};
