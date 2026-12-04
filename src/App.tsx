import React, { useEffect, useState } from 'react';
import { useScroll } from 'motion/react';
import { DEFAULT_SOUTH_GOA_STOPS } from './data/tripData';
import { Expense, RoadStop } from './types';
import { Scene1Countdown } from './components/Scene1Countdown';
import { MeetTheGoaGang } from './components/MeetTheGoaGang';
import { Scene2TrainJourney } from './components/Scene2TrainJourney';
import { Scene3ArrivalGoa } from './components/Scene3ArrivalGoa';
import { Scene4SouthGoa } from './components/Scene4SouthGoa';
import { Scene5NorthGoa } from './components/Scene5NorthGoa';
import { Scene6ReturnFinale } from './components/Scene6ReturnFinale';
import { OurLittleGoaList } from './components/OurLittleGoaList';
import { MemoryVaultSection } from './components/MemoryVaultSection';
import { ExpenseTrackerSection } from './components/ExpenseTrackerSection';

export default function App() {
  const { scrollYProgress } = useScroll();
  const [scrollPct, setScrollPct] = useState(0);
  const [invitationOpened, setInvitationOpened] = useState(false);
  const [showLedger, setShowLedger] = useState(false);

  const [southGoaStops, setSouthGoaStops] = useState<RoadStop[]>(() => {
    try {
      const saved = localStorage.getItem('goa_south_stops_v2');
      if (saved) return JSON.parse(saved) as RoadStop[];
    } catch {
      // Ignore invalid local storage
    }
    return DEFAULT_SOUTH_GOA_STOPS;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    try {
      const saved = localStorage.getItem('goa_expenses_v2');
      if (saved) return JSON.parse(saved) as Expense[];
    } catch {
      // Ignore invalid local storage
    }
    return [];
  });

  useEffect(() => {
    fetch('/api/stops')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { stops?: RoadStop[] } | null) => {
        if (data?.stops && Array.isArray(data.stops)) {
          setSouthGoaStops(data.stops);
        }
      })
      .catch(() => null);

    fetch('/api/expenses')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { expenses?: Expense[] } | null) => {
        if (data?.expenses && Array.isArray(data.expenses)) {
          setExpenses(data.expenses);
        }
      })
      .catch(() => null);
  }, []);

  useEffect(() => {
    localStorage.setItem('goa_south_stops_v2', JSON.stringify(southGoaStops));
  }, [southGoaStops]);

  useEffect(() => {
    localStorage.setItem('goa_expenses_v2', JSON.stringify(expenses));
  }, [expenses]);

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

  const handleOpenLedger = () => {
    setShowLedger(true);
    window.setTimeout(() => {
      jumpToSection('wallet');
    }, 60);
  };

  const handleUpdateStop = (stopId: string, name: string, note: string) => {
    setSouthGoaStops((prev) =>
      prev.map((s) => (s.id === stopId ? { ...s, name, note } : s))
    );
    fetch(`/api/stops/${encodeURIComponent(stopId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, note }),
    }).catch(() => null);
  };

  const handleAddExpense = (expense: Expense) => {
    setExpenses((prev) => [expense, ...prev]);
    fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expense),
    }).catch(() => null);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    fetch(`/api/expenses/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }).catch(() => null);
  };

  return (
    <div className="min-h-screen bg-[#FBF7F0] text-[#2A2420] paper-grain overflow-x-clip">
      {/* Unobtrusive 2px Reading Progress Thread at Top Edge */}
      {invitationOpened && (
        <div className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-[#2A2420]/10 pointer-events-none">
          <div
            className="h-full bg-gradient-to-r from-[#5E8C9A] via-[#C46B4D] to-[#D4A857] transition-[width] duration-75"
            style={{ width: `${Math.min(100, Math.max(0, scrollPct * 100))}%` }}
          />
        </div>
      )}

      <main>
        <Scene1Countdown
          isOpen={invitationOpened}
          onOpenEnvelope={() => setInvitationOpened(true)}
          onStartStory={() => jumpToSection('meet-gang')}
        />

        {invitationOpened && (
          <>
            <MeetTheGoaGang />
            <Scene2TrainJourney />
            <Scene3ArrivalGoa />
            <Scene4SouthGoa stops={southGoaStops} onUpdateStop={handleUpdateStop} />
            <Scene5NorthGoa />
            <Scene6ReturnFinale
              onReplay={() => jumpToSection('scene-1')}
              onJumpToList={() => jumpToSection('goa-list')}
              onJumpToMemories={() => jumpToSection('memories')}
              onOpenLedger={handleOpenLedger}
            />
            <OurLittleGoaList />
            <MemoryVaultSection />

            {showLedger && (
              <ExpenseTrackerSection
                expenses={expenses}
                onAddExpense={handleAddExpense}
                onDeleteExpense={handleDeleteExpense}
                onClose={() => setShowLedger(false)}
              />
            )}
          </>
        )}
      </main>

      {invitationOpened && (
        <footer className="py-10 px-5 border-t border-[#2A2420]/10 text-center space-y-2">
          <p className="font-display italic text-lg text-[#2A2420]">
            Lost &amp; Found in Goa · January 7–10, 2027
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-sans uppercase tracking-[0.16em] text-[#5C524B]">
            <button
              type="button"
              onClick={() => jumpToSection('goa-list')}
              className="hover:text-[#2A2420] underline underline-offset-4 cursor-pointer"
            >
              Our little Goa list
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => jumpToSection('memories')}
              className="hover:text-[#2A2420] underline underline-offset-4 cursor-pointer"
            >
              Our little memories
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => {
                if (showLedger) {
                  setShowLedger(false);
                } else {
                  handleOpenLedger();
                }
              }}
              className="hover:text-[#2A2420] underline underline-offset-4 cursor-pointer"
            >
              {showLedger ? 'Hide Expense Ledger' : 'Shared Expense Ledger'}
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
