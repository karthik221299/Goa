import React, { useEffect, useState } from 'react';
import { useScroll } from 'motion/react';
import { FRIENDS } from './data/tripData';
import { FriendId } from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Scene1Countdown } from './components/Scene1Countdown';
import { Scene2TrainJourney } from './components/Scene2TrainJourney';
import { Scene3ArrivalGoa } from './components/Scene3ArrivalGoa';
import { Scene4SouthGoa } from './components/Scene4SouthGoa';
import { Scene5NorthGoa } from './components/Scene5NorthGoa';
import { Scene6ReturnFinale } from './components/Scene6ReturnFinale';
import { GoaMoodboardSection } from './components/GoaMoodboardSection';
import { GoaPostageStamp } from './components/WatercolorArt';

const SELECTED_FRIEND_KEY = 'goa_selected_friend_v1';

const isValidFriendId = (val: string | null): val is FriendId =>
  FRIENDS.some((f) => f.id === val);

export default function App() {
  const { scrollYProgress } = useScroll();
  const [scrollPct, setScrollPct] = useState(0);
  const [invitationOpened, setInvitationOpened] = useState(false);

  const [selectedFriendId, setSelectedFriendId] = useState<FriendId | null>(() => {
    try {
      const saved = localStorage.getItem(SELECTED_FRIEND_KEY);
      return isValidFriendId(saved) ? saved : null;
    } catch {
      return null;
    }
  });
  const [isPickingCharacter, setIsPickingCharacter] = useState(false);
  const [welcomeMessage, setWelcomeMessage] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem(SELECTED_FRIEND_KEY);
      const found = FRIENDS.find((f) => f.id === saved);
      return found ? `Welcome back, ${found.name}!` : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    return scrollYProgress.on('change', (v) => {
      setScrollPct(v);
    });
  }, [scrollYProgress]);

  const jumpToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectFriend = (id: FriendId) => {
    setSelectedFriendId(id);
    setIsPickingCharacter(false);
    try {
      localStorage.setItem(SELECTED_FRIEND_KEY, id);
    } catch {
      // Ignore storage error
    }
    const friend = FRIENDS.find((f) => f.id === id);
    if (friend) {
      setWelcomeMessage(`Welcome aboard, ${friend.name}!`);
    }
  };

  const storyReady = invitationOpened && Boolean(selectedFriendId) && !isPickingCharacter;

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#FBF7F0] text-[#2A2420] paper-grain overflow-x-clip">
        {/* Unobtrusive 2px Reading Progress Thread at Top Edge */}
        {storyReady && (
          <div className="fixed top-0 left-0 right-0 h-[2px] z-40 bg-[#2A2420]/10 pointer-events-none">
            <div
              className="h-full bg-gradient-to-r from-[#5E8C9A] via-[#C46B4D] to-[#D4A857] transition-[width] duration-75"
              style={{ width: `${Math.min(100, Math.max(0, scrollPct * 100))}%` }}
            />
          </div>
        )}

        <main>
          <Scene1Countdown
            isOpen={invitationOpened}
            selectedFriendId={selectedFriendId}
            isPickingCharacter={isPickingCharacter}
            welcomeMessage={welcomeMessage}
            onOpenEnvelope={() => setInvitationOpened(true)}
            onSelectFriend={handleSelectFriend}
            onRequestSwitchCharacter={() => setIsPickingCharacter(true)}
            onCancelSwitchCharacter={() => setIsPickingCharacter(false)}
            onStartStory={() => jumpToSection('scene-2')}
          />

          {storyReady && (
            <>
              <Scene2TrainJourney />
              <Scene3ArrivalGoa />
              <Scene4SouthGoa />
              <Scene5NorthGoa />
              <Scene6ReturnFinale
                onReplay={() => jumpToSection('scene-1')}
                onJumpToMoodboard={() => jumpToSection('moodboard')}
              />

              <GoaMoodboardSection />

              {/* Cute Closing Tagline Sign-Off */}
              <section className="py-14 sm:py-16 px-4 sm:px-8 border-t border-[#2A2420]/10 bg-[#F5EFE4] paper-grain">
                <div className="max-w-2xl mx-auto postcard-surface p-6 sm:p-9 text-center relative">
                  <div
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 washi-tape -rotate-1 pointer-events-none"
                  />

                  <div className="flex justify-center mb-3">
                    <GoaPostageStamp label="SEE YOU THERE" sub="JAN 7–10" className="-rotate-2" />
                  </div>

                  <p className="font-display italic text-2xl sm:text-3xl text-[#2A2420] leading-snug">
                    &ldquo;Sunscreen in one hand, iced coffee in the other, and zero alarms set.&rdquo;
                  </p>
                  <p className="font-script text-2xl sm:text-3xl text-[#C46B4D] mt-3 leading-snug">
                    Goa isn&rsquo;t ready for the six of us — pack your sunglasses &amp; meet us on the train!
                  </p>
                </div>
              </section>
            </>
          )}
        </main>

        {storyReady && (
          <footer className="py-10 px-5 border-t border-[#2A2420]/10 text-center space-y-2">
            <p className="font-display italic text-lg text-[#2A2420]">
              Lost &amp; Found in Goa · January 7–10, 2027
            </p>
            <p className="font-script text-xl text-[#5C524B]">
              Six friends. Salty air. Questionable decisions guaranteed.
            </p>
            <div className="pt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-sans uppercase tracking-[0.16em] text-[#5C524B]">
              <button
                type="button"
                onClick={() => jumpToSection('scene-1')}
                className="hover:text-[#2A2420] underline underline-offset-4 cursor-pointer"
              >
                Back to Top
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => jumpToSection('moodboard')}
                className="hover:text-[#2A2420] underline underline-offset-4 cursor-pointer"
              >
                The Moodboard
              </button>
            </div>
          </footer>
        )}
      </div>
    </ErrorBoundary>
  );
}
