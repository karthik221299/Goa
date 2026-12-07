import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, RefreshCw, Sparkles } from 'lucide-react';
import { FRIENDS, MOOD_OPTIONS } from '../data/tripData';
import { FriendId, MoodOption, MoodVote } from '../types';
import { StorybookCharacterHead } from './StorybookCharacters';
import { GoaPostageStamp } from './WatercolorArt';

interface MoodPollSectionProps {
  selectedFriendId: FriendId | null;
  onRequestSwitchCharacter: () => void;
}

const LOCAL_CACHE_KEY = 'goa_mood_votes_cache_v1';

export const MoodPollSection: React.FC<MoodPollSectionProps> = ({
  selectedFriendId,
  onRequestSwitchCharacter,
}) => {
  const [votesByFriend, setVotesByFriend] = useState<Partial<Record<FriendId, MoodVote>>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_CACHE_KEY);
      if (saved) return JSON.parse(saved) as Partial<Record<FriendId, MoodVote>>;
    } catch {
      // Ignore cache read error
    }
    return {};
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const applyServerVotes = useCallback((votes: Partial<Record<FriendId, MoodVote>>) => {
    setVotesByFriend(votes);
    try {
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(votes));
    } catch {
      // Ignore storage error
    }
  }, []);

  const fetchVotes = useCallback(async () => {
    try {
      const res = await fetch('/api/mood-votes');
      if (!res.ok) return;
      const data = (await res.json()) as { votes?: Partial<Record<FriendId, MoodVote>> };
      if (data?.votes) {
        applyServerVotes(data.votes);
      }
    } catch {
      // Silent retry via stream / interval
    }
  }, [applyServerVotes]);

  useEffect(() => {
    void fetchVotes();

    let source: EventSource | null = null;
    if (typeof EventSource !== 'undefined') {
      source = new EventSource('/api/mood-votes/stream');
      source.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data) as {
            votes?: Partial<Record<FriendId, MoodVote>>;
          };
          if (parsed?.votes) {
            applyServerVotes(parsed.votes);
          }
        } catch {
          // Ignore malformed SSE frame
        }
      };
    }

    const pollTimer = window.setInterval(() => {
      void fetchVotes();
    }, 6000);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void fetchVotes();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      source?.close();
      window.clearInterval(pollTimer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [applyServerVotes, fetchVotes]);

  const activeFriend = useMemo(
    () => FRIENDS.find((f) => f.id === selectedFriendId) || FRIENDS[0],
    [selectedFriendId]
  );

  const activeSelection = useMemo<MoodOption[]>(
    () => votesByFriend[activeFriend.id]?.moods || [],
    [votesByFriend, activeFriend.id]
  );

  const handleToggleMood = async (mood: MoodOption) => {
    const exists = activeSelection.includes(mood);
    const updatedMoods = exists
      ? activeSelection.filter((m) => m !== mood)
      : [...activeSelection, mood];

    const prevVotes = votesByFriend;
    const optimistic: Partial<Record<FriendId, MoodVote>> = {
      ...votesByFriend,
      [activeFriend.id]: {
        tripId: 'goa-2027',
        friendId: activeFriend.id,
        friendName: activeFriend.name,
        moods: updatedMoods,
        updatedAt: new Date().toISOString(),
      },
    };
    applyServerVotes(optimistic);
    setSaving(true);
    setSaveError(null);

    try {
      const res = await fetch(`/api/mood-votes/${encodeURIComponent(activeFriend.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moods: updatedMoods }),
      });

      if (!res.ok) {
        throw new Error('Could not save your mood pick right now.');
      }

      const data = (await res.json()) as { votes?: Partial<Record<FriendId, MoodVote>> };
      if (data?.votes) {
        applyServerVotes(data.votes);
      }
    } catch (err) {
      applyServerVotes(prevVotes);
      setSaveError(err instanceof Error ? err.message : 'Could not sync your pick.');
    } finally {
      setSaving(false);
    }
  };

  // Compute group tallies sorted by popularity
  const groupTallies = useMemo(() => {
    return MOOD_OPTIONS.map((opt) => {
      const voters = FRIENDS.filter((f) =>
        votesByFriend[f.id]?.moods?.includes(opt.id)
      );
      return {
        ...opt,
        voters,
        count: voters.length,
      };
    }).sort((a, b) => b.count - a.count);
  }, [votesByFriend]);

  const totalResponded = useMemo(
    () => FRIENDS.filter((f) => (votesByFriend[f.id]?.moods?.length || 0) > 0).length,
    [votesByFriend]
  );

  return (
    <section
      id="mood-poll"
      className="py-16 sm:py-20 px-4 sm:px-8 border-t border-[#2A2420]/10 bg-[#F5EFE4] paper-grain"
    >
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-5 border-b border-[#2A2420]/12">
          <div>
            <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#7A8E78] font-medium">
              Shared Group Vibe Check · No Sign-In Needed
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#2A2420] leading-tight mt-1 tracking-tight">
              WHAT ARE WE IN THE <span className="italic font-normal text-[#C46B4D]">MOOD FOR?</span>
            </h2>
            <p className="font-serif text-sm text-[#5C524B] mt-1.5 max-w-xl">
              Tap as many Goa moods as you are craving — your picks sync live under your character for all six friends.
            </p>
          </div>

          <GoaPostageStamp
            label={`${totalResponded} OF 6 IN`}
            sub="GROUP POLL"
            className="rotate-2 self-start sm:self-end shrink-0"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Left: Voting Card tied to Selected Character */}
          <div className="lg:col-span-6 postcard-surface p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#2A2420]/12">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-full bg-[#FBF7F0] border border-[#C46B4D]/50 flex items-center justify-center shrink-0">
                  <StorybookCharacterHead id={activeFriend.id} size={32} />
                </div>
                <div className="min-w-0">
                  <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-[#5C524B]">
                    Marking moods as
                  </p>
                  <p className="font-script text-2xl text-[#2A2420] leading-none mt-0.5 truncate">
                    {activeFriend.name}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onRequestSwitchCharacter}
                className="min-h-[38px] px-3 inline-flex items-center gap-1.5 font-sans text-[10px] uppercase tracking-[0.16em] text-[#5E8C9A] hover:text-[#C46B4D] border border-[#2A2420]/15 bg-[#FBF7F0] cursor-pointer shrink-0"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Switch Character</span>
              </button>
            </div>

            {saveError && (
              <p role="alert" className="font-serif text-xs text-[#C46B4D]">
                {saveError}
              </p>
            )}

            {/* 7 Multi-Select Mood Options */}
            <div className="space-y-2.5">
              {MOOD_OPTIONS.map((opt) => {
                const selected = activeSelection.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={saving}
                    onClick={() => handleToggleMood(opt.id)}
                    className={`w-full min-h-[52px] px-4 py-3 text-left border transition-all flex items-center justify-between gap-3 cursor-pointer disabled:opacity-75 ${
                      selected
                        ? 'bg-[#FFFDF8] border-[#C46B4D] shadow-[0_6px_18px_rgba(196,107,77,0.12)]'
                        : 'bg-[#FBF7F0]/75 border-[#2A2420]/15 hover:border-[#2A2420]/35'
                    }`}
                  >
                    <div>
                      <p className="font-display text-lg font-semibold text-[#2A2420] leading-tight">
                        {opt.id}
                      </p>
                      <p className="font-serif italic text-xs text-[#5C524B] mt-0.5">
                        {opt.caption}
                      </p>
                    </div>
                    <span
                      className={`w-6 h-6 border flex items-center justify-center shrink-0 transition-colors ${
                        selected
                          ? 'bg-[#C46B4D] border-[#C46B4D] text-[#FBF7F0]'
                          : 'bg-[#FFFDF8] border-[#2A2420]/25 text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Group Overall Interests */}
          <div className="lg:col-span-6 postcard-surface p-5 sm:p-6 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2A2420]/10">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#C46B4D]" />
                  <h3 className="font-display text-2xl font-semibold text-[#2A2420]">
                    Group Vibe Leaderboard
                  </h3>
                </div>
                <span className="font-sans text-[11px] uppercase tracking-[0.14em] text-[#5C524B] tabular-nums">
                  {totalResponded}/6 voted
                </span>
              </div>

              <div className="mt-4 space-y-3.5">
                {groupTallies.map((item) => {
                  const pct = Math.round((item.count / FRIENDS.length) * 100);
                  return (
                    <div key={item.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif text-sm font-medium text-[#2A2420]">
                          {item.id}
                        </span>
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-1.5">
                            {item.voters.map((v) => (
                              <div
                                key={v.id}
                                title={v.name}
                                className="w-6 h-6 rounded-full bg-[#FBF7F0] border border-[#2A2420]/20 flex items-center justify-center overflow-hidden"
                              >
                                <StorybookCharacterHead id={v.id} size={20} />
                              </div>
                            ))}
                          </div>
                          <span className="font-mono text-xs text-[#5C524B] tabular-nums w-8 text-right">
                            {item.count}/6
                          </span>
                        </div>
                      </div>

                      <div className="h-2 bg-[#E9DFD0] overflow-hidden">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: item.accent,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Everyone's Individual Selections */}
            <div className="pt-4 border-t border-[#2A2420]/12">
              <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-[#5C524B] mb-3">
                Everyone&rsquo;s Preferences
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FRIENDS.map((friend) => {
                  const picks = votesByFriend[friend.id]?.moods || [];
                  const isYou = friend.id === activeFriend.id;
                  return (
                    <div
                      key={friend.id}
                      className={`flex items-start gap-2.5 border p-2.5 ${
                        isYou
                          ? 'bg-[#FFFDF8] border-[#C46B4D]/45'
                          : 'bg-[#FBF7F0]/80 border-[#2A2420]/10'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-[#FFFDF8] border border-[#2A2420]/15 flex items-center justify-center shrink-0">
                        <StorybookCharacterHead id={friend.id} size={24} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-script text-lg text-[#2A2420] leading-none">
                          {friend.name}
                          {isYou ? ' (You)' : ''}
                        </p>
                        <p className="font-serif text-xs text-[#5C524B] mt-1 leading-snug">
                          {picks.length > 0
                            ? picks.join(' · ')
                            : 'Waiting on picks...'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
