import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, Sparkles } from 'lucide-react';
import { FRIENDS, GROUP_CHALLENGES, HANDWRITTEN_GROUP_JOKES } from '../data/tripData';
import { StorybookCharacterFigure } from './StorybookCharacters';
import { GoaPostageStamp } from './WatercolorArt';

interface CustomJoke {
  author: string;
  note: string;
}

const SURPRISE_STAMPS = [
  { id: 'st-blr', label: 'BLR · PLATFORM 06', sub: 'Departure' },
  { id: 'st-dab', label: 'DABOLIM · BALCONY', sub: 'First Night' },
  { id: 'st-south', label: 'CABO DE RAMA', sub: 'Sunset' },
  { id: 'st-north', label: 'NORTH GOA · 3 SCOOTIES', sub: 'Coastal Ride' },
];

export const MeetTheGoaGang: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [revealSecret, setRevealSecret] = useState(false);

  const [notes, setNotes] = useState<CustomJoke[]>(() => {
    try {
      const saved = localStorage.getItem('goa_handwritten_jokes_v1');
      if (saved) return JSON.parse(saved) as CustomJoke[];
    } catch {
      // ignore
    }
    return HANDWRITTEN_GROUP_JOKES;
  });

  const [collectedStamps, setCollectedStamps] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('goa_stamps_v1');
      if (saved) return JSON.parse(saved) as string[];
    } catch {
      // ignore
    }
    return ['st-blr'];
  });

  const [completedChallenges, setCompletedChallenges] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('goa_challenges_v1');
      if (saved) return JSON.parse(saved) as string[];
    } catch {
      // ignore
    }
    return [];
  });

  const [draftAuthor, setDraftAuthor] = useState(FRIENDS[0].name);
  const [draftNote, setDraftNote] = useState('');

  const tilts = [-1.8, 1.4, -1.2, 1.6, -1.5, 1.2];
  const selectedFriend = FRIENDS.find((f) => f.id === selectedId);

  const handleSelectFriend = (id: string) => {
    if (selectedId === id) {
      setSelectedId(null);
      setRevealSecret(false);
    } else {
      setSelectedId(id);
      setRevealSecret(false);
    }
  };

  const toggleStamp = (id: string) => {
    const next = collectedStamps.includes(id)
      ? collectedStamps.filter((s) => s !== id)
      : [...collectedStamps, id];
    setCollectedStamps(next);
    localStorage.setItem('goa_stamps_v1', JSON.stringify(next));
  };

  const toggleChallenge = (id: string) => {
    const next = completedChallenges.includes(id)
      ? completedChallenges.filter((c) => c !== id)
      : [...completedChallenges, id];
    setCompletedChallenges(next);
    localStorage.setItem('goa_challenges_v1', JSON.stringify(next));
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftNote.trim()) return;
    const next = [{ author: draftAuthor, note: draftNote.trim() }, ...notes];
    setNotes(next);
    localStorage.setItem('goa_handwritten_jokes_v1', JSON.stringify(next));
    setDraftNote('');
  };

  return (
    <section
      id="meet-gang"
      className="py-20 px-5 sm:px-8 border-t border-[#2A2420]/10 bg-[#FBF7F0] paper-grain"
    >
      <div className="max-w-4xl mx-auto">
        {/* Editorial Heading */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#5E8C9A] font-medium">
            The Travelling Party
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#2A2420] mt-2">
            Six Friends, <span className="italic font-normal text-[#C46B4D]">Hand-Painted</span>
          </h2>
          <p className="font-serif text-sm sm:text-base text-[#5C524B] mt-3 leading-relaxed">
            Tap any portrait to read their travel bio and unfold a hidden note tucked behind their card.
          </p>
        </div>

        {/* 2x3 Mobile / 3x2 Desktop Hand-Painted Character Polaroids */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5 sm:gap-7">
          {FRIENDS.map((friend, idx) => {
            const isSelected = selectedId === friend.id;
            return (
              <motion.button
                key={friend.id}
                type="button"
                onClick={() => handleSelectFriend(friend.id)}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                style={{ rotate: prefersReducedMotion ? 0 : tilts[idx] }}
                whileHover={prefersReducedMotion ? undefined : { rotate: 0, y: -3 }}
                className={`relative postcard-surface p-2.5 sm:p-3.5 pb-4 text-left transition-all cursor-pointer ${
                  isSelected ? 'ring-1 ring-[#C46B4D]' : ''
                }`}
              >
                <div
                  aria-hidden="true"
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-3.5 washi-tape -rotate-1 pointer-events-none"
                />

                <div className="relative aspect-square w-full overflow-hidden bg-[#F3EBD9]">
                  <img
                    src={friend.avatarUrl}
                    alt={`${friend.name} hand-painted illustration`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top sepia-[0.1] contrast-[0.96] saturate-[0.88]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      boxShadow: 'inset 0 0 18px rgba(251, 247, 240, 0.45)',
                    }}
                  />
                </div>

                <div className="mt-3 text-center">
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#2A2420] leading-none">
                    {friend.name}
                  </h3>
                  <p className="font-script text-base sm:text-lg text-[#C46B4D] mt-1 leading-tight">
                    {friend.nickname}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Character Bio + Storybook Sprite + Hidden Folded Marginalia */}
        {selectedFriend && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 max-w-lg mx-auto postcard-surface p-5 text-center space-y-3"
          >
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <StorybookCharacterFigure
                id={selectedFriend.id}
                pose={selectedFriend.id === 'purvika' ? 'camera' : 'waving'}
              />
              <div className="sm:text-left">
                <p className="font-display italic text-2xl text-[#2A2420]">
                  {selectedFriend.name} — {selectedFriend.seatLabel}
                </p>
                <p className="font-serif text-sm text-[#5C524B] mt-1">
                  {selectedFriend.vibe}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-[#2A2420]/10">
              {!revealSecret ? (
                <button
                  type="button"
                  onClick={() => setRevealSecret(true)}
                  className="inline-flex items-center gap-1.5 font-sans text-[11px] uppercase tracking-[0.18em] text-[#C46B4D] underline underline-offset-4 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Unfold Hidden Note</span>
                </button>
              ) : (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-script text-xl text-[#5E8C9A]"
                >
                  &ldquo;{selectedFriend.secretNote}&rdquo;
                </motion.p>
              )}
            </div>
          </motion.div>
        )}

        {/* Surprise Passport Stamps & Group Challenges */}
        <div className="mt-16 pt-12 border-t border-[#2A2420]/12 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Surprise Stamps */}
          <div className="md:col-span-5 space-y-4">
            <div>
              <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[#C46B4D]">
                Small Discoveries
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#2A2420] mt-1">
                Collectible Trip Stamps
              </h3>
              <p className="font-serif text-xs text-[#5C524B] mt-1">
                Tap a faded stamp to press ink into your travel journal.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {SURPRISE_STAMPS.map((st, idx) => {
                const inked = collectedStamps.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => toggleStamp(st.id)}
                    style={{ transform: `rotate(${idx % 2 === 0 ? -2 : 2}deg)` }}
                    className={`p-2 transition-all cursor-pointer ${
                      inked ? 'opacity-100 scale-100' : 'opacity-40 grayscale hover:opacity-75'
                    }`}
                  >
                    <GoaPostageStamp label={st.label} sub={inked ? st.sub : 'Tap to stamp'} className="w-full" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Group Challenges */}
          <div className="md:col-span-7 postcard-surface p-5 sm:p-6">
            <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[#7A8E78]">
              Pocket Dares
            </p>
            <h3 className="font-display text-2xl font-semibold text-[#2A2420] mt-0.5 mb-3">
              Four Quiet Group Challenges
            </h3>

            <div className="divide-y divide-[#2A2420]/10">
              {GROUP_CHALLENGES.map((ch) => {
                const done = completedChallenges.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => toggleChallenge(ch.id)}
                    className="w-full py-3 flex items-start gap-3 text-left cursor-pointer group"
                  >
                    <span
                      className={`w-4 h-4 mt-1 border flex items-center justify-center shrink-0 transition-colors ${
                        done
                          ? 'bg-[#7A8E78] border-[#7A8E78] text-[#FBF7F0]'
                          : 'border-[#2A2420]/30 group-hover:border-[#C46B4D]'
                      }`}
                    >
                      {done && <Check className="w-3 h-3" />}
                    </span>
                    <div>
                      <p
                        className={`font-display text-lg font-semibold leading-tight ${
                          done ? 'line-through text-[#5C524B]' : 'text-[#2A2420]'
                        }`}
                      >
                        {ch.title}
                      </p>
                      <p className="font-serif text-xs text-[#5C524B] mt-0.5">{ch.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Handwritten Notes & Inside Jokes */}
        <div className="mt-14 pt-12 border-t border-[#2A2420]/12">
          <div className="text-center mb-8">
            <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#5E8C9A] font-medium">
              Postcard Margin Scribbles
            </p>
            <h3 className="font-display text-3xl font-semibold text-[#2A2420] mt-1.5">
              Handwritten Notes &amp; <span className="italic font-normal">Group Jokes</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.slice(0, 6).map((item, idx) => (
              <div
                key={`${item.author}-${idx}`}
                className="postcard-surface p-4 flex flex-col justify-between"
              >
                <p className="font-script text-xl text-[#2A2420] leading-snug">
                  &ldquo;{item.note}&rdquo;
                </p>
                <p className="font-sans text-[11px] uppercase tracking-[0.16em] text-[#5C524B] mt-3 text-right">
                  — {item.author}
                </p>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddNote}
            className="mt-6 max-w-xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-4"
          >
            <select
              value={draftAuthor}
              onChange={(e) => setDraftAuthor(e.target.value)}
              aria-label="Who wrote this note"
              className="px-3 py-2.5 text-xs font-sans bg-[#FFFDF8] border border-[#2A2420]/20 text-[#2A2420]"
            >
              {FRIENDS.map((f) => (
                <option key={f.id} value={f.name}>
                  {f.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder="Write a margin note or inside joke..."
              className="flex-1 px-3 py-2.5 text-sm font-serif bg-[#FFFDF8] border border-[#2A2420]/20 text-[#2A2420]"
              aria-label="Handwritten note text"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#7A8E78] hover:bg-[#697d67] text-[#FBF7F0] font-sans text-xs uppercase tracking-[0.16em] font-medium transition-colors cursor-pointer"
            >
              Pin Note
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
