import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { FRIENDS } from '../data/tripData';
import { CharacterPose, StorybookCharacterFigure } from './StorybookCharacters';

const POSE_CYCLE: CharacterPose[] = ['waving', 'cheering', 'clinking', 'beach', 'dancing'];

export const MeetTheGoaGang: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activePoses, setActivePoses] = useState<Record<string, number>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const tilts = [-1.4, 1.2, -1, 1.4, -1.2, 1];
  const selectedFriend = FRIENDS.find((f) => f.id === selectedId);

  const handleTapCharacter = (id: string) => {
    setSelectedId(id);
    setActivePoses((prev) => ({
      ...prev,
      [id]: ((prev[id] ?? 0) + 1) % POSE_CYCLE.length,
    }));
  };

  return (
    <section
      id="meet-gang"
      className="py-14 sm:py-16 px-4 sm:px-8 border-t border-[#2A2420]/10 bg-[#FBF7F0] paper-grain"
    >
      <div className="max-w-3xl mx-auto">
        <div className="text-center max-w-md mx-auto mb-8">
          <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#5E8C9A] font-medium">
            The Travelling Crew
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#2A2420] mt-1">
            Six Idiots, <span className="italic font-normal text-[#C46B4D]">One Adventure</span>
          </h2>
          <p className="font-script text-xl text-[#5C524B] mt-1">
            Tap any character to wave, cheer, or hear their excuse.
          </p>
        </div>

        {/* 2x3 Mobile / 3x2 Desktop Cute Cartoon Sticker Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
          {FRIENDS.map((friend, idx) => {
            const poseIdx = activePoses[friend.id] ?? 0;
            const currentPose: CharacterPose =
              poseIdx === 0
                ? friend.id === 'purvika'
                  ? 'camera'
                  : friend.id === 'karthik'
                  ? 'waving'
                  : friend.id === 'anush'
                  ? 'clinking'
                  : 'standing'
                : POSE_CYCLE[poseIdx];
            const isSelected = selectedId === friend.id;

            return (
              <motion.button
                key={friend.id}
                type="button"
                onClick={() => handleTapCharacter(friend.id)}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                style={{ rotate: prefersReducedMotion ? 0 : tilts[idx] }}
                whileTap={{ scale: 0.97 }}
                className={`relative postcard-surface pt-5 pb-3 px-2.5 flex flex-col items-center justify-between cursor-pointer transition-all min-h-[146px] ${
                  isSelected ? 'ring-1 ring-[#C46B4D]' : ''
                }`}
              >
                <div
                  aria-hidden="true"
                  className="absolute -top-2 left-1/2 -translate-x-1/2 w-10 h-3 washi-tape -rotate-1 pointer-events-none"
                />

                <StorybookCharacterFigure id={friend.id} pose={currentPose} showName={false} />

                <div className="mt-1.5 text-center">
                  <h3 className="font-display text-xl font-semibold text-[#2A2420] leading-none">
                    {friend.name}
                  </h3>
                  <p className="font-script text-base text-[#C46B4D] leading-tight mt-0.5">
                    {friend.nickname}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Light 1-Line Handwritten Speech Bubble when Tapped */}
        {selectedFriend && (
          <motion.div
            key={`${selectedFriend.id}-${activePoses[selectedFriend.id] ?? 0}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 max-w-md mx-auto postcard-surface px-5 py-3.5 text-center"
          >
            <p className="font-script text-xl text-[#5E8C9A] leading-snug">
              {selectedFriend.name}: &ldquo;{selectedFriend.secretNote}&rdquo;
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
};
