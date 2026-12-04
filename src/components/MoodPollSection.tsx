import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { Check, Sparkles } from 'lucide-react';
import { FRIENDS, MOOD_OPTIONS } from '../data/tripData';
import { FriendId, MoodOption, MoodVote } from '../types';
import {
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
  signInWithGoogle,
} from '../utils/firebase';
import { StorybookCharacterHead } from './StorybookCharacters';
import { GoaPostageStamp } from './WatercolorArt';

interface MoodPollSectionProps {
  selectedFriendId: FriendId | null;
  currentUser: User | null;
  authReady: boolean;
}

export const MoodPollSection: React.FC<MoodPollSectionProps> = ({
  selectedFriendId,
  currentUser,
  authReady,
}) => {
  const [votesByFriend, setVotesByFriend] = useState<Partial<Record<FriendId, MoodVote>>>({});
  const [activeFriendId, setActiveFriendId] = useState<FriendId>(
    selectedFriendId || 'karthik'
  );
  const [saving, setSaving] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    if (selectedFriendId) {
      setActiveFriendId(selectedFriendId);
    }
  }, [selectedFriendId]);

  useEffect(() => {
    if (!authReady || !currentUser || !isFirebaseConfigured()) {
      setVotesByFriend({});
      return;
    }

    const q = query(
      collection(db, 'mood_votes'),
      where('tripId', '==', 'goa-2027')
    );

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const next: Partial<Record<FriendId, MoodVote>> = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as MoodVote;
          if (FRIENDS.some((f) => f.id === data.friendId)) {
            next[data.friendId] = data;
          }
        });
        setVotesByFriend(next);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'mood_votes');
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    );

    return () => unsub();
  }, [authReady, currentUser]);

  const activeFriend = useMemo(
    () => FRIENDS.find((f) => f.id === activeFriendId) || FRIENDS[0],
    [activeFriendId]
  );

  const activeSelection = useMemo<MoodOption[]>(
    () => votesByFriend[activeFriend.id]?.moods || [],
    [votesByFriend, activeFriend.id]
  );

  const handleToggleMood = async (mood: MoodOption) => {
    if (!currentUser) {
      setAuthError('Sign in with Google first to save your Goa mood picks.');
      return;
    }

    const exists = activeSelection.includes(mood);
    const updatedMoods = exists
      ? activeSelection.filter((m) => m !== mood)
      : [...activeSelection, mood];

    setSaving(true);
    setAuthError(null);

    try {
      const ref = doc(db, 'mood_votes', activeFriend.id);
      await setDoc(ref, {
        tripId: 'goa-2027',
        friendId: activeFriend.id,
        friendName: activeFriend.name,
        moods: updatedMoods,
        updatedByUid: currentUser.uid,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `mood_votes/${activeFriend.id}`);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setSigningIn(false);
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
              Shared Group Vibe Check · Multi-Select
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#2A2420] leading-tight mt-1 tracking-tight">
              WHAT ARE WE IN THE <span className="italic font-normal text-[#C46B4D]">MOOD FOR?</span>
            </h2>
            <p className="font-serif text-sm text-[#5C524B] mt-1.5 max-w-xl">
              Tap as many Goa moods as you are craving — everyone&rsquo;s picks show up live below.
            </p>
          </div>

          <GoaPostageStamp
            label={`${totalResponded} OF 6 IN`}
            sub="GROUP POLL"
            className="rotate-2 self-start sm:self-end shrink-0"
          />
        </div>

        {/* Auth Gate Banner if Signed Out */}
        {authReady && !currentUser && (
          <div className="mb-8 postcard-surface p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="font-display text-xl font-semibold text-[#2A2420]">
                Sign in with Google to vote &amp; see everyone&rsquo;s picks
              </p>
              <p className="font-serif text-sm text-[#5C524B] mt-0.5">
                Votes sync across all six friends&rsquo; phones in real time.
              </p>
              {authError && (
                <p className="font-serif text-xs text-[#C46B4D] mt-1.5">{authError}</p>
              )}
            </div>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="min-h-[44px] px-5 py-2.5 bg-[#2A2420] hover:bg-[#3D342E] text-[#FBF7F0] font-sans text-xs uppercase tracking-[0.16em] cursor-pointer shrink-0"
            >
              {signingIn ? 'Connecting...' : 'Sign in with Google'}
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Left: Voting Card */}
          <div className="lg:col-span-6 postcard-surface p-5 sm:p-6 space-y-5">
            {/* Character Switcher */}
            <div>
              <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-[#5C524B] mb-2">
                Picking moods as
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {FRIENDS.map((friend) => {
                  const isActive = friend.id === activeFriend.id;
                  return (
                    <button
                      key={friend.id}
                      type="button"
                      onClick={() => setActiveFriendId(friend.id)}
                      className={`min-h-[48px] py-2 px-1 flex flex-col items-center justify-center gap-1 border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#FFFDF8] border-[#C46B4D] shadow-xs'
                          : 'bg-[#FBF7F0]/60 border-[#2A2420]/15 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <StorybookCharacterHead id={friend.id} size={26} />
                      <span className="font-script text-sm text-[#2A2420] leading-none">
                        {friend.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 7 Multi-Select Mood Options */}
            <div className="space-y-2.5">
              {MOOD_OPTIONS.map((opt) => {
                const selected = activeSelection.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={saving || !currentUser}
                    onClick={() => handleToggleMood(opt.id)}
                    className={`w-full min-h-[52px] px-4 py-3 text-left border transition-all flex items-center justify-between gap-3 cursor-pointer disabled:opacity-60 ${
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
                  return (
                    <div
                      key={friend.id}
                      className="flex items-start gap-2.5 bg-[#FBF7F0]/80 border border-[#2A2420]/10 p-2.5"
                    >
                      <div className="w-8 h-8 rounded-full bg-[#FFFDF8] border border-[#2A2420]/15 flex items-center justify-center shrink-0">
                        <StorybookCharacterHead id={friend.id} size={24} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-script text-lg text-[#2A2420] leading-none">
                          {friend.name}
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
