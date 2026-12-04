import { FRIENDS, EXPENSE_CATEGORIES } from '../data/tripData';
import { Expense, ExpenseCategory, FriendId, SettlementTransfer } from '../types';

export interface MemberSummary {
  friendId: FriendId;
  name: string;
  paid: number;
  share: number;
  net: number; // positive = owed money, negative = owes money
}

export function getParticipantShare(expense: Expense, friendId: FriendId): number {
  if (!expense.participants.includes(friendId)) return 0;

  if (expense.splitMode === 'custom') {
    return Number(expense.customSplits[friendId] || 0);
  }

  const count = expense.participants.length;
  if (count === 0) return 0;
  return expense.amount / count;
}

export function calculateWalletSummary(expenses: Expense[]): {
  totalSpent: number;
  memberSummaries: MemberSummary[];
  settlements: SettlementTransfer[];
  categoryTotals: { category: ExpenseCategory; total: number; percent: number }[];
} {
  const paidMap: Record<FriendId, number> = {
    karthik: 0,
    madhu: 0,
    bijesh: 0,
    purvika: 0,
    chikki: 0,
    anush: 0,
  };

  const shareMap: Record<FriendId, number> = {
    karthik: 0,
    madhu: 0,
    bijesh: 0,
    purvika: 0,
    chikki: 0,
    anush: 0,
  };

  const catTotalsMap: Record<ExpenseCategory, number> = {
    Accommodation: 0,
    Travel: 0,
    Fuel: 0,
    Food: 0,
    Cafes: 0,
    'Beach Activities': 0,
    Shopping: 0,
    Miscellaneous: 0,
  };

  let totalSpent = 0;

  for (const exp of expenses) {
    totalSpent += exp.amount;
    paidMap[exp.paidBy] = (paidMap[exp.paidBy] || 0) + exp.amount;
    catTotalsMap[exp.category] = (catTotalsMap[exp.category] || 0) + exp.amount;

    for (const pid of exp.participants) {
      shareMap[pid] = (shareMap[pid] || 0) + getParticipantShare(exp, pid);
    }
  }

  const memberSummaries: MemberSummary[] = FRIENDS.map((f) => {
    const paid = Number(paidMap[f.id].toFixed(2));
    const share = Number(shareMap[f.id].toFixed(2));
    const net = Number((paid - share).toFixed(2));
    return {
      friendId: f.id,
      name: f.name,
      paid,
      share,
      net,
    };
  });

  // Greedy minimum-transfer debt settlement
  const debtors = memberSummaries
    .filter((m) => m.net < -0.01)
    .map((m) => ({ friendId: m.friendId, amount: Math.abs(m.net) }))
    .sort((a, b) => b.amount - a.amount);

  const creditors = memberSummaries
    .filter((m) => m.net > 0.01)
    .map((m) => ({ friendId: m.friendId, amount: m.net }))
    .sort((a, b) => b.amount - a.amount);

  const settlements: SettlementTransfer[] = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const transferAmt = Math.min(debtors[i].amount, creditors[j].amount);
    if (transferAmt >= 0.01) {
      settlements.push({
        from: debtors[i].friendId,
        to: creditors[j].friendId,
        amount: Number(transferAmt.toFixed(2)),
      });
    }
    debtors[i].amount -= transferAmt;
    creditors[j].amount -= transferAmt;

    if (debtors[i].amount < 0.01) i += 1;
    if (creditors[j].amount < 0.01) j += 1;
  }

  const categoryTotals = EXPENSE_CATEGORIES.map((cat) => ({
    category: cat,
    total: Number(catTotalsMap[cat].toFixed(2)),
    percent: totalSpent > 0 ? Number(((catTotalsMap[cat] / totalSpent) * 100).toFixed(1)) : 0,
  })).sort((a, b) => b.total - a.total);

  return {
    totalSpent: Number(totalSpent.toFixed(2)),
    memberSummaries,
    settlements,
    categoryTotals,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function exportExpensesToCSV(expenses: Expense[]): void {
  const { memberSummaries, settlements, totalSpent } = calculateWalletSummary(expenses);
  const nameById = (id: FriendId) => FRIENDS.find((f) => f.id === id)?.name || id;

  const lines: string[] = [];
  lines.push('Date,Description,Category,Amount (INR),Paid By,Split Mode,Participants');

  for (const exp of expenses) {
    const safeTitle = `"${exp.title.replace(/"/g, '""')}"`;
    const participantsLabel = `"${exp.participants.map(nameById).join('; ')}"`;
    lines.push(
      `${exp.dateLabel},${safeTitle},${exp.category},${exp.amount.toFixed(2)},${nameById(exp.paidBy)},${exp.splitMode},${participantsLabel}`
    );
  }

  lines.push('');
  lines.push(`Total Trip Expenditure (INR),${totalSpent.toFixed(2)}`);
  lines.push('');
  lines.push('Member,Total Paid (INR),Fair Share (INR),Net Balance (INR)');
  for (const m of memberSummaries) {
    lines.push(`${m.name},${m.paid.toFixed(2)},${m.share.toFixed(2)},${m.net.toFixed(2)}`);
  }

  lines.push('');
  lines.push('Settlement Plan (Who Owes Whom)');
  if (settlements.length === 0) {
    lines.push('All settled up,0');
  } else {
    lines.push('From,To,Amount (INR)');
    for (const s of settlements) {
      lines.push(`${nameById(s.from)},${nameById(s.to)},${s.amount.toFixed(2)}`);
    }
  }

  const csvContent = lines.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'six-idiots-goa-2027-expenses.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
