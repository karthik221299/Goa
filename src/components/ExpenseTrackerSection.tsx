import React, { useMemo, useState } from 'react';
import { Download, Plus, Trash2, ArrowRight, Database, AlertCircle } from 'lucide-react';
import { EXPENSE_CATEGORIES, FRIENDS } from '../data/tripData';
import { Expense, ExpenseCategory, FriendId, SplitMode } from '../types';
import {
  calculateWalletSummary,
  exportExpensesToCSV,
  formatINR,
} from '../utils/expenseMath';
import { CharacterAvatar } from './CharacterAvatar';

interface ExpenseTrackerSectionProps {
  expenses: Expense[];
  onAddExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
  onClose?: () => void;
}

const ALL_FRIEND_IDS: FriendId[] = FRIENDS.map((f) => f.id);

export const ExpenseTrackerSection: React.FC<ExpenseTrackerSectionProps> = ({
  expenses,
  onAddExpense,
  onDeleteExpense,
  onClose,
}) => {
  const [title, setTitle] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [paidBy, setPaidBy] = useState<FriendId>('karthik');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [dateLabel, setDateLabel] = useState('Jan 8, 2027');
  const [splitMode, setSplitMode] = useState<SplitMode>('equal');
  const [participants, setParticipants] = useState<FriendId[]>(ALL_FRIEND_IDS);
  const [customSplits, setCustomSplits] = useState<Partial<Record<FriendId, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [showSyncGuide, setShowSyncGuide] = useState(false);

  const summary = useMemo(() => calculateWalletSummary(expenses), [expenses]);
  const friendById = (id: FriendId) => FRIENDS.find((f) => f.id === id)!;

  const toggleParticipant = (id: FriendId) => {
    setParticipants((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const amount = Number(amountInput);
    if (!title.trim()) {
      setFormError('Enter a short note for what this expense covered.');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError('Enter a valid amount in INR greater than 0.');
      return;
    }
    if (participants.length === 0) {
      setFormError('Select at least one person sharing this bill.');
      return;
    }

    const parsedCustom: Partial<Record<FriendId, number>> = {};
    if (splitMode === 'custom') {
      let customSum = 0;
      for (const pid of participants) {
        const val = Number(customSplits[pid] || 0);
        if (!Number.isFinite(val) || val < 0) {
          setFormError('Custom split values cannot be negative.');
          return;
        }
        parsedCustom[pid] = val;
        customSum += val;
      }
      if (Math.abs(customSum - amount) > 0.5) {
        setFormError(
          `Custom splits add up to ${formatINR(customSum)}, which must match ${formatINR(amount)}.`
        );
        return;
      }
    }

    const newExpense: Expense = {
      id: `exp-${Date.now()}`,
      title: title.trim(),
      amount,
      paidBy,
      category,
      splitMode,
      participants,
      customSplits: parsedCustom,
      dateLabel,
      createdAt: new Date().toISOString(),
    };

    onAddExpense(newExpense);
    setTitle('');
    setAmountInput('');
    setCustomSplits({});
    setParticipants(ALL_FRIEND_IDS);
    setSplitMode('equal');
  };

  return (
    <section id="wallet" className="py-16 px-5 sm:px-8 border-t border-[#2A2420]/12 bg-[#F5EFE4]">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#2A2420]/15 mb-8">
          <div>
            <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#C46B4D] font-medium">
              Shared Notebook · Saved Locally
            </p>
            <h2 className="font-display text-4xl font-semibold text-[#2A2420] leading-tight mt-1">
              Trip Expense <span className="italic font-normal">Ledger</span>
            </h2>
            <p className="font-serif text-sm text-[#5C524B] mt-1.5">
              A quiet paper ledger for cabs, scooters, cafes, and settlements in INR.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-sans uppercase tracking-[0.16em]">
            <button
              type="button"
              onClick={() => setShowSyncGuide((v) => !v)}
              className="inline-flex items-center gap-1 text-[#5C524B] hover:text-[#2A2420] underline underline-offset-4 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{showSyncGuide ? 'Hide Note' : 'Sync Note'}</span>
            </button>

            <button
              type="button"
              onClick={() => exportExpensesToCSV(expenses)}
              disabled={expenses.length === 0}
              className="inline-flex items-center gap-1 text-[#2A2420] disabled:text-[#5C524B]/40 underline underline-offset-4 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="text-[#C46B4D] hover:text-[#2A2420] underline underline-offset-4 cursor-pointer"
              >
                Close Ledger
              </button>
            )}
          </div>
        </div>

        {showSyncGuide && (
          <div className="mb-8 postcard-surface p-4 text-xs sm:text-sm font-serif text-[#5C524B] space-y-1.5">
            <p className="font-semibold text-[#2A2420]">
              Saved in this browser&apos;s storage
            </p>
            <p>
              Entries are stored locally on this device. Export CSV anytime to share the final tally with the group.
            </p>
          </div>
        )}

        {/* Understated Typographic Ledger Summary Line */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#2A2420]/12 border-y border-[#2A2420]/15 py-4 mb-10 text-center">
          <div className="py-2 sm:py-0">
            <div className="font-sans text-[10px] uppercase tracking-[0.18em] text-[#5C524B]">Total Spent</div>
            <div className="font-display text-2xl font-semibold text-[#2A2420] tabular-nums mt-1">
              {formatINR(summary.totalSpent)}
            </div>
          </div>
          <div className="py-2 sm:py-0">
            <div className="font-sans text-[10px] uppercase tracking-[0.18em] text-[#5C524B]">Per Person</div>
            <div className="font-display text-2xl font-semibold text-[#2A2420] tabular-nums mt-1">
              {formatINR(summary.totalSpent / FRIENDS.length)}
            </div>
          </div>
          <div className="py-2 sm:py-0">
            <div className="font-sans text-[10px] uppercase tracking-[0.18em] text-[#5C524B]">Entries</div>
            <div className="font-display text-2xl font-semibold text-[#2A2420] tabular-nums mt-1">
              {expenses.length}
            </div>
          </div>
          <div className="py-2 sm:py-0">
            <div className="font-sans text-[10px] uppercase tracking-[0.18em] text-[#5C524B]">Settlements</div>
            <div className="font-display text-2xl font-semibold text-[#5E8C9A] tabular-nums mt-1">
              {summary.settlements.length}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Add Expense Sheet */}
          <div className="lg:col-span-6 space-y-6">
            <form onSubmit={handleSubmit} className="postcard-surface p-5 sm:p-6 space-y-4">
              <h3 className="font-display text-2xl font-semibold text-[#2A2420]">Record an Expense</h3>

              <div>
                <label htmlFor="exp-title" className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#5C524B] mb-1">
                  Description
                </label>
                <input
                  id="exp-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Scooter fuel & tender coconuts"
                  className="w-full h-10 px-3 text-sm font-serif bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="exp-amount" className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#5C524B] mb-1">
                    Amount (INR)
                  </label>
                  <input
                    id="exp-amount"
                    type="number"
                    min="1"
                    step="0.01"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    placeholder="1200"
                    className="w-full h-10 px-3 text-sm font-mono bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420] tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="exp-paidby" className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#5C524B] mb-1">
                    Paid By
                  </label>
                  <select
                    id="exp-paidby"
                    value={paidBy}
                    onChange={(e) => setPaidBy(e.target.value as FriendId)}
                    className="w-full h-10 px-3 text-sm font-serif bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
                  >
                    {FRIENDS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="exp-category" className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#5C524B] mb-1">
                    Category
                  </label>
                  <select
                    id="exp-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                    className="w-full h-10 px-3 text-sm font-serif bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
                  >
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="exp-date" className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#5C524B] mb-1">
                    Day
                  </label>
                  <select
                    id="exp-date"
                    value={dateLabel}
                    onChange={(e) => setDateLabel(e.target.value)}
                    className="w-full h-10 px-3 text-sm font-serif bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
                  >
                    <option value="Jan 7, 2027">Jan 7 · Arrival</option>
                    <option value="Jan 8, 2027">Jan 8 · South Goa</option>
                    <option value="Jan 9, 2027">Jan 9 · North Goa</option>
                    <option value="Jan 10, 2027">Jan 10 · Return</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-sans text-[11px] uppercase tracking-[0.16em] text-[#5C524B]">
                    Shared Between ({participants.length}/6)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setParticipants(
                        participants.length === ALL_FRIEND_IDS.length ? [] : ALL_FRIEND_IDS
                      )
                    }
                    className="font-sans text-[11px] text-[#5E8C9A] underline underline-offset-4 cursor-pointer"
                  >
                    {participants.length === ALL_FRIEND_IDS.length ? 'Clear' : 'Select all'}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {FRIENDS.map((f) => {
                    const selected = participants.includes(f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => toggleParticipant(f.id)}
                        className={`px-2 py-2 text-xs font-serif border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#2A2420] text-[#FBF7F0] border-[#2A2420]'
                            : 'bg-[#FBF7F0] text-[#5C524B] border-[#2A2420]/20'
                        }`}
                      >
                        {f.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSplitMode('equal')}
                    className={`py-2 text-xs font-sans uppercase tracking-wider border cursor-pointer ${
                      splitMode === 'equal'
                        ? 'bg-[#F3DDA4]/60 text-[#2A2420] border-[#2A2420]/30 font-semibold'
                        : 'bg-[#FBF7F0] text-[#5C524B] border-[#2A2420]/15'
                    }`}
                  >
                    Equal Split
                  </button>
                  <button
                    type="button"
                    onClick={() => setSplitMode('custom')}
                    className={`py-2 text-xs font-sans uppercase tracking-wider border cursor-pointer ${
                      splitMode === 'custom'
                        ? 'bg-[#F3DDA4]/60 text-[#2A2420] border-[#2A2420]/30 font-semibold'
                        : 'bg-[#FBF7F0] text-[#5C524B] border-[#2A2420]/15'
                    }`}
                  >
                    Custom (₹)
                  </button>
                </div>

                {splitMode === 'custom' && participants.length > 0 && (
                  <div className="mt-3 space-y-2 bg-[#FBF7F0] border border-[#2A2420]/15 p-3">
                    {participants.map((pid) => {
                      const f = friendById(pid);
                      return (
                        <div key={pid} className="flex items-center justify-between gap-2">
                          <span className="text-xs font-serif text-[#2A2420]">{f.name}</span>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={customSplits[pid] || ''}
                            onChange={(e) =>
                              setCustomSplits((prev) => ({ ...prev, [pid]: e.target.value }))
                            }
                            placeholder="0"
                            className="w-24 px-2 py-1 text-xs font-mono bg-white border border-[#2A2420]/20 text-right tabular-nums"
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {formError && (
                <div className="flex items-start gap-2 text-xs font-serif text-[#6B2B1B] bg-[#F8EAE6] border border-[#C46B4D]/40 p-3">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3 bg-[#C46B4D] hover:bg-[#b05a3d] text-[#FBF7F0] font-sans text-xs uppercase tracking-[0.18em] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Entry</span>
              </button>
            </form>
          </div>

          {/* Balances, Settlements & Ledger Log */}
          <div className="lg:col-span-6 space-y-6">
            <div className="postcard-surface p-5 sm:p-6">
              <h3 className="font-display text-2xl font-semibold text-[#2A2420] mb-4">
                Balances &amp; Settlements
              </h3>

              <div className="divide-y divide-[#2A2420]/10">
                {summary.memberSummaries.map((m) => {
                  const friend = friendById(m.friendId);
                  const statusLabel =
                    m.net > 0.5 ? 'Receives' : m.net < -0.5 ? 'Owes' : 'Settled';
                  const statusColor =
                    m.net > 0.5
                      ? 'text-[#4B6B49]'
                      : m.net < -0.5
                      ? 'text-[#C46B4D]'
                      : 'text-[#5C524B]';

                  return (
                    <div
                      key={m.friendId}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CharacterAvatar friend={friend} size="xs" ringColor="#E7DFD1" />
                        <div className="min-w-0">
                          <div className="font-serif text-sm font-medium text-[#2A2420] truncate">
                            {m.name}
                          </div>
                          <div className="text-[11px] text-[#5C524B] font-mono tabular-nums">
                            Paid {formatINR(m.paid)}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className={`font-sans text-[10px] uppercase tracking-wider mr-2 ${statusColor}`}>
                          {statusLabel}
                        </span>
                        <span className={`font-mono text-sm font-medium tabular-nums ${statusColor}`}>
                          {formatINR(Math.abs(m.net))}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {summary.settlements.length > 0 && (
                <div className="mt-5 pt-4 border-t border-[#2A2420]/15">
                  <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#5C524B] mb-2">
                    Suggested Transfers
                  </p>
                  <div className="space-y-2">
                    {summary.settlements.map((s, idx) => (
                      <div
                        key={`${s.from}-${s.to}-${idx}`}
                        className="flex items-center justify-between text-sm font-serif py-1.5 border-b border-dashed border-[#2A2420]/12"
                      >
                        <div className="flex items-center gap-2 text-[#2A2420]">
                          <span>{friendById(s.from).name}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#C46B4D]" />
                          <span>{friendById(s.to).name}</span>
                        </div>
                        <span className="font-mono text-sm font-medium text-[#2A2420] tabular-nums">
                          {formatINR(s.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="postcard-surface p-5 sm:p-6">
              <h3 className="font-display text-2xl font-semibold text-[#2A2420] mb-3">
                Ledger Entries
              </h3>
              {expenses.length === 0 ? (
                <p className="font-serif italic text-sm text-[#5C524B] py-4 text-center">
                  No expenses written in the ledger yet.
                </p>
              ) : (
                <div className="divide-y divide-[#2A2420]/10">
                  {expenses.map((exp) => (
                    <div
                      key={exp.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="font-serif text-sm font-medium text-[#2A2420] truncate">
                          {exp.title}
                        </div>
                        <div className="text-[11px] font-sans text-[#5C524B] mt-0.5">
                          <span>{exp.dateLabel}</span>
                          <span aria-hidden="true"> · </span>
                          <span>Paid by {friendById(exp.paidBy).name}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="font-mono text-sm text-[#2A2420] tabular-nums">
                          {formatINR(exp.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteExpense(exp.id)}
                          className="text-[#5C524B]/60 hover:text-[#C46B4D] p-1 cursor-pointer"
                          title="Delete entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
