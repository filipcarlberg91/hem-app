import React, { useState } from 'react';
import {
  Plus,
  Calculator,
  TrendingUp,
  TrendingDown,
  Wallet,
  CalendarPlus,
  Edit3,
  Trash2,
  X,
} from 'lucide-react';
import { BudgetEntry, BudgetMonth } from '../types';
import { ScallopedBadge } from './ExpressiveShapes';

export type BudgetApplyScope = 'single' | 'future' | 'all';

interface BudgetViewProps {
  months: BudgetMonth[];
  activeMonthKey: string;
  onSelectMonth: (monthKey: string) => void;
  onAddMonth: (monthKey: string, label: string, copyFromCurrent: boolean) => void;
  onDeleteMonth?: (monthKey: string) => void;
  onSaveEntry: (
    entry: Omit<BudgetEntry, 'id'>,
    editingEntryId: string | null,
    scope: BudgetApplyScope,
    targetMonthKey: string
  ) => void;
  onDeleteEntry: (entry: BudgetEntry, scope: BudgetApplyScope, targetMonthKey: string) => void;
  onOpenCalculator: (onUseValue?: (val: number) => void) => void;
}

const SWEDISH_MONTH_NAMES = [
  'Januari',
  'Februari',
  'Mars',
  'April',
  'Maj',
  'Juni',
  'Juli',
  'Augusti',
  'September',
  'Oktober',
  'November',
  'December',
];

export const BudgetView: React.FC<BudgetViewProps> = ({
  months,
  activeMonthKey,
  onSelectMonth,
  onAddMonth,
  onDeleteMonth,
  onSaveEntry,
  onDeleteEntry,
  onOpenCalculator,
}) => {
  const activeMonth = months.find((m) => m.monthKey === activeMonthKey) || months[0];

  // Add / Edit Entry Modal State
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState<BudgetEntry | null>(null);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<string>('1000');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [category, setCategory] = useState('Boende');
  const [dayOfMonth, setDayOfMonth] = useState<number>(25);
  const [applyScope, setApplyScope] = useState<BudgetApplyScope>('single');

  // Add New Month Modal State
  const [showAddMonthModal, setShowAddMonthModal] = useState(false);
  const [newMonthYear, setNewMonthYear] = useState(2027);
  const [newMonthIndex, setNewMonthIndex] = useState(0); // 0 = Januari
  const [copyTemplate, setCopyTemplate] = useState(true);

  // Delete Month Modal State
  const [deletingMonth, setDeletingMonth] = useState<BudgetMonth | null>(null);

  // Delete Scope Modal State
  const [deletingEntry, setDeletingEntry] = useState<BudgetEntry | null>(null);
  const [deleteScope, setDeleteScope] = useState<BudgetApplyScope>('single');

  const openNewEntry = (defaultType: 'income' | 'expense' = 'expense') => {
    setEditingEntry(null);
    setTitle('');
    setAmount('');
    setType(defaultType);
    setCategory(defaultType === 'income' ? 'Lön' : 'Mat & Hushåll');
    setDayOfMonth(25);
    setApplyScope('single');
    setShowEntryModal(true);
  };

  const openEditEntry = (entry: BudgetEntry) => {
    setEditingEntry(entry);
    setTitle(entry.title);
    setAmount(String(entry.amount));
    setType(entry.type);
    setCategory(entry.category);
    setDayOfMonth(entry.dayOfMonth);
    setApplyScope('single');
    setShowEntryModal(true);
  };

  const handleEntrySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !activeMonth) return;
    const numericAmount = Math.max(0, Number(amount) || 0);

    onSaveEntry(
      {
        seriesId: editingEntry?.seriesId || `ser-${Date.now()}`,
        title: title.trim(),
        amount: numericAmount,
        type,
        category: category.trim() || 'Övrigt',
        dayOfMonth: Math.min(31, Math.max(1, Number(dayOfMonth) || 1)),
      },
      editingEntry ? editingEntry.id : null,
      applyScope,
      activeMonth.monthKey
    );
    setShowEntryModal(false);
  };

  const handleCreateMonth = (e: React.FormEvent) => {
    e.preventDefault();
    const mm = String(newMonthIndex + 1).padStart(2, '0');
    const key = `${newMonthYear}-${mm}`;
    const label = `${SWEDISH_MONTH_NAMES[newMonthIndex]} ${newMonthYear}`;
    onAddMonth(key, label, copyTemplate);
    setShowAddMonthModal(false);
  };

  const incomes = activeMonth
    ? activeMonth.entries.filter((e) => e.type === 'income')
    : [];
  const expenses = activeMonth
    ? activeMonth.entries.filter((e) => e.type === 'expense')
    : [];

  const totalIncome = incomes.reduce((sum, e) => sum + e.amount, 0);
  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netRemaining = totalIncome - totalExpense;
  const savingsRate =
    totalIncome > 0 ? Math.max(0, Math.round((netRemaining / totalIncome) * 100)) : 0;

  return (
    <div className="space-y-5">
      {/* Header with Built-In Calculator Button & Add Month */}
      <div className="m3-tactile-card flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 sm:p-6">
        <div className="flex items-center gap-3.5">
          <ScallopedBadge color="var(--m3-scallop-budget)" size={48}>
            <Wallet className="h-5 w-5 text-white stroke-[2.2]" />
          </ScallopedBadge>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--m3-text)] tracking-tight">
              Flermånadersbudget & Kalkylator
            </h1>
            <p className="mt-0.5 text-xs font-medium text-[var(--m3-text-muted)]">
              Räknar automatiskt ut inkomster, utgifter och överskott · Välj om ändringar gäller en månad eller flera
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowAddMonthModal(true)}
            className="m3-pill-secondary min-h-[42px] px-4 py-2 text-xs font-bold flex items-center gap-2 whitespace-nowrap"
          >
            <CalendarPlus className="h-4 w-4" />
            Lägg till månad
          </button>

          {onDeleteMonth && activeMonth && (
            <button
              type="button"
              onClick={() => setDeletingMonth(activeMonth)}
              className="m3-pill-danger-tonal min-h-[42px] px-4 py-2 text-xs font-bold flex items-center gap-2 whitespace-nowrap"
              title={`Ta bort ${activeMonth.label}`}
            >
              <Trash2 className="h-4 w-4" />
              Ta bort månad
            </button>
          )}

          <button
            onClick={() => openNewEntry('expense')}
            className="m3-pill-primary min-h-[42px] px-5 py-2 text-xs font-bold flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Ny budgetpost
          </button>
        </div>
      </div>

      {/* Month Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {months.map((m) => {
          const isCurrent = m.monthKey === activeMonth?.monthKey;
          return (
            <div
              key={m.monthKey}
              className={`min-h-[42px] rounded-full pl-4 pr-2 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all ${
                isCurrent ? 'm3-pill-primary' : 'm3-topbar-pill text-[var(--m3-text)]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectMonth(m.monthKey)}
                className="py-0.5 text-left font-bold"
              >
                {m.label}
              </button>
              {onDeleteMonth && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeletingMonth(m);
                  }}
                  className={`h-6 w-6 rounded-full flex items-center justify-center transition-colors ${
                    isCurrent
                      ? 'text-white/80 hover:text-white hover:bg-white/20'
                      : 'text-[var(--m3-text-muted)] hover:text-[#9E2A2B] hover:bg-[#FCE4E2]'
                  }`}
                  aria-label={`Ta bort ${m.label}`}
                  title={`Ta bort ${m.label}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Automatic Totals KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="m3-tactile-card p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--m3-secondary)]">
              Totala inkomster
            </span>
            <ScallopedBadge color="var(--m3-secondary)" size={42}>
              <TrendingUp className="h-5 w-5 text-white stroke-[2.2]" />
            </ScallopedBadge>
          </div>
          <div className="mt-3 font-display text-3xl font-extrabold font-mono tabular-nums text-[var(--m3-text)]">
            +{totalIncome.toLocaleString('sv-SE')} kr
          </div>
          <div className="mt-1 text-xs text-[var(--m3-text-muted)] font-mono tabular-nums">
            {incomes.length} inkomstposter i {activeMonth?.label}
          </div>
        </div>

        <div className="m3-tactile-card p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#9E2A2B]">
              Totala utgifter
            </span>
            <ScallopedBadge color="#B42318" size={42}>
              <TrendingDown className="h-5 w-5 text-white stroke-[2.2]" />
            </ScallopedBadge>
          </div>
          <div className="mt-3 font-display text-3xl font-extrabold font-mono tabular-nums text-[var(--m3-text)]">
            -{totalExpense.toLocaleString('sv-SE')} kr
          </div>
          <div className="mt-1 text-xs text-[var(--m3-text-muted)] font-mono tabular-nums">
            {expenses.length} utgiftsposter i {activeMonth?.label}
          </div>
        </div>

        <div className="m3-hero-surface text-white p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-white/85">
              Kvar att leva på / Netto
            </span>
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 border border-white/20 text-white backdrop-blur-xs">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 font-display text-3xl font-extrabold font-mono tabular-nums">
            {netRemaining >= 0 ? '+' : ''}
            {netRemaining.toLocaleString('sv-SE')} kr
          </div>
          <div className="mt-1 text-xs text-white/80 font-mono tabular-nums">
            Överskottsmarginal: {savingsRate}% av inkomst
          </div>
        </div>
      </div>

      {/* Income & Expense Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Incomes Column */}
        <div className="m3-tactile-card p-5 sm:p-6">
          <div className="flex items-center justify-between pb-4 border-b border-[var(--m3-list-row-border)]">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[var(--m3-text)]">
                Inkomster
              </h2>
              <p className="text-xs text-[var(--m3-text-muted)]">{activeMonth?.label}</p>
            </div>
            <button
              onClick={() => openNewEntry('income')}
              className="m3-tonal-pill-cta min-h-[38px] px-4 py-1.5 text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" />
              Lägg till inkomst
            </button>
          </div>

          <div className="mt-4 space-y-2">
            {incomes.length === 0 ? (
              <p className="py-6 text-center text-sm text-[var(--m3-text-muted)]">
                Inga inkomster registrerade för denna månad.
              </p>
            ) : (
              incomes.map((entry) => (
                <div
                  key={entry.id}
                  className="m3-list-row px-3.5 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--m3-text)] truncate">
                      {entry.title}
                    </div>
                    <div className="text-xs text-[var(--m3-text-muted)] font-mono tabular-nums">
                      {entry.category} · Den {entry.dayOfMonth}:e
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-sm font-extrabold font-mono tabular-nums text-[var(--m3-secondary)] mr-1">
                      +{entry.amount.toLocaleString('sv-SE')} kr
                    </span>
                    <button
                      onClick={() => openEditEntry(entry)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--m3-text-muted)] hover:text-[var(--m3-text)] hover:bg-[var(--m3-cta-tonal-bg)] transition-colors"
                      title="Redigera post (välj en eller flera månader)"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {
                        setDeletingEntry(entry);
                        setDeleteScope('single');
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[#9E2A2B] hover:bg-[#FCE4E2] transition-colors"
                      title="Ta bort post"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Expenses Column */}
        <div className="m3-tactile-card p-5 sm:p-6">
          <div className="flex items-center justify-between pb-4 border-b border-[var(--m3-list-row-border)]">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[var(--m3-text)]">
                Utgifter & Sparande
              </h2>
              <p className="text-xs text-[var(--m3-text-muted)]">{activeMonth?.label}</p>
            </div>
            <button
              onClick={() => openNewEntry('expense')}
              className="m3-pill-danger-tonal min-h-[38px] px-4 py-1.5 text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" />
              Lägg till utgift
            </button>
          </div>

          <div className="mt-4 space-y-2">
            {expenses.length === 0 ? (
              <p className="py-6 text-center text-sm text-[var(--m3-text-muted)]">
                Inga utgifter registrerade för denna månad.
              </p>
            ) : (
              expenses.map((entry) => (
                <div
                  key={entry.id}
                  className="m3-list-row px-3.5 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--m3-text)] truncate">
                      {entry.title}
                    </div>
                    <div className="text-xs text-[var(--m3-text-muted)] font-mono tabular-nums">
                      {entry.category} · Den {entry.dayOfMonth}:e
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-sm font-extrabold font-mono tabular-nums text-[#9E2A2B] mr-1">
                      -{entry.amount.toLocaleString('sv-SE')} kr
                    </span>
                    <button
                      onClick={() => openEditEntry(entry)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--m3-text-muted)] hover:text-[var(--m3-text)] hover:bg-[var(--m3-cta-tonal-bg)] transition-colors"
                      title="Redigera post (välj en eller flera månader)"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {
                        setDeletingEntry(entry);
                        setDeleteScope('single');
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[#9E2A2B] hover:bg-[#FCE4E2] transition-colors"
                      title="Ta bort post"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal: Add / Edit Entry with Multi-Month Scope Selection */}
      {showEntryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <form
            onSubmit={handleEntrySubmit}
            className="m3-modal-panel w-full max-w-lg p-6 space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <ScallopedBadge color="var(--m3-scallop-budget)" size={40}>
                  <Wallet className="h-4 w-4 text-white" />
                </ScallopedBadge>
                <h3 className="font-display text-lg font-extrabold text-[var(--m3-text)]">
                  {editingEntry ? 'Redigera budgetpost' : 'Ny budgetpost'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEntryModal(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--m3-text-muted)] hover:bg-[var(--m3-cta-tonal-bg)] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="m3-segmented-track grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setType('income')}
                className={`min-h-[40px] rounded-full text-xs font-bold transition-all ${
                  type === 'income'
                    ? 'm3-pill-primary'
                    : 'text-[var(--m3-text-muted)] hover:text-[var(--m3-text)]'
                }`}
              >
                Inkomst (+)
              </button>
              <button
                type="button"
                onClick={() => setType('expense')}
                className={`min-h-[40px] rounded-full text-xs font-bold transition-all ${
                  type === 'expense'
                    ? 'm3-pill-danger'
                    : 'text-[var(--m3-text-muted)] hover:text-[var(--m3-text)]'
                }`}
              >
                Utgift (-)
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--m3-text-muted)] mb-1.5">
                Benämning
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="t.ex. Hyra, Matkasse, Lön, Gymkort..."
                className="m3-input w-full min-h-[44px] px-4 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[var(--m3-text-muted)]">
                    Belopp (kr)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenCalculator((val) => {
                        setAmount(String(val));
                      })
                    }
                    className="rounded-full px-2.5 py-0.5 text-xs font-bold text-[var(--m3-primary)] hover:bg-[var(--m3-cta-tonal-bg)] flex items-center gap-1 transition-colors"
                  >
                    <Calculator className="h-3.5 w-3.5" />
                    Räkna i kalkylator
                  </button>
                </div>
                <input
                  type="number"
                  required
                  min={0}
                  step="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  className="m3-input w-full min-h-[44px] px-4 py-2 text-sm font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--m3-text-muted)] mb-1.5">
                  Dag i månaden
                </label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={dayOfMonth}
                  onChange={(e) => setDayOfMonth(Number(e.target.value))}
                  className="m3-input w-full min-h-[44px] px-3.5 py-2 text-sm font-mono tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--m3-text-muted)] mb-1.5">
                Kategori
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="t.ex. Boende, Mat & Hushåll, Transport, Sparande"
                className="m3-input w-full min-h-[44px] px-4 py-2 text-sm"
              />
            </div>

            {/* Multi-month Scope Selector */}
            <div className="m3-tactile-card p-4 space-y-2.5">
              <div className="text-xs font-bold text-[var(--m3-primary)]">
                Vilka månader ska ändringen gälla för?
              </div>
              <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--m3-text)] cursor-pointer">
                <input
                  type="radio"
                  name="applyScope"
                  checked={applyScope === 'single'}
                  onChange={() => setApplyScope('single')}
                />
                <span>Endast {activeMonth?.label} (denna månad)</span>
              </label>
              <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--m3-text)] cursor-pointer">
                <input
                  type="radio"
                  name="applyScope"
                  checked={applyScope === 'future'}
                  onChange={() => setApplyScope('future')}
                />
                <span>{activeMonth?.label} och alla kommande månader</span>
              </label>
              <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--m3-text)] cursor-pointer">
                <input
                  type="radio"
                  name="applyScope"
                  checked={applyScope === 'all'}
                  onChange={() => setApplyScope('all')}
                />
                <span>Samtliga månader i budgeten ({months.length} månader)</span>
              </label>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowEntryModal(false)}
                className="m3-pill-secondary min-h-[44px] px-5 py-2.5 text-xs font-bold"
              >
                Avbryt
              </button>
              <button
                type="submit"
                className="m3-pill-primary min-h-[44px] px-6 py-2.5 text-xs font-bold"
              >
                Spara budgetpost
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Delete Entry with Multi-Month Scope Selection */}
      {deletingEntry && activeMonth && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="m3-modal-panel w-full max-w-md p-6 space-y-4">
            <h3 className="font-display text-lg font-extrabold text-[var(--m3-text)]">
              Ta bort "{deletingEntry.title}"
            </h3>
            <p className="text-xs text-[var(--m3-text-muted)] leading-relaxed">
              Vill du ta bort denna post enbart för {activeMonth.label} eller även i andra månader?
            </p>
            <div className="m3-tactile-card space-y-2.5 p-4">
              <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--m3-text)] cursor-pointer">
                <input
                  type="radio"
                  name="delScope"
                  checked={deleteScope === 'single'}
                  onChange={() => setDeleteScope('single')}
                />
                <span>Endast i {activeMonth.label}</span>
              </label>
              <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--m3-text)] cursor-pointer">
                <input
                  type="radio"
                  name="delScope"
                  checked={deleteScope === 'future'}
                  onChange={() => setDeleteScope('future')}
                />
                <span>I {activeMonth.label} och alla kommande månader</span>
              </label>
              <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--m3-text)] cursor-pointer">
                <input
                  type="radio"
                  name="delScope"
                  checked={deleteScope === 'all'}
                  onChange={() => setDeleteScope('all')}
                />
                <span>I alla månader</span>
              </label>
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                onClick={() => setDeletingEntry(null)}
                className="m3-pill-secondary min-h-[42px] px-4 py-2 text-xs font-bold"
              >
                Avbryt
              </button>
              <button
                onClick={() => {
                  onDeleteEntry(deletingEntry, deleteScope, activeMonth.monthKey);
                  setDeletingEntry(null);
                }}
                className="m3-pill-danger min-h-[42px] px-5 py-2 text-xs font-bold"
              >
                Ta bort
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add New Month */}
      {showAddMonthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <form
            onSubmit={handleCreateMonth}
            className="m3-modal-panel w-full max-w-md p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-extrabold text-[var(--m3-text)]">
                Lägg till ny månad i budget
              </h3>
              <button
                type="button"
                onClick={() => setShowAddMonthModal(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--m3-text-muted)] hover:bg-[var(--m3-cta-tonal-bg)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--m3-text-muted)] mb-1.5">
                  Månad
                </label>
                <select
                  value={newMonthIndex}
                  onChange={(e) => setNewMonthIndex(Number(e.target.value))}
                  className="m3-input w-full min-h-[44px] px-3.5 py-2 text-sm"
                >
                  {SWEDISH_MONTH_NAMES.map((mName, idx) => (
                    <option key={mName} value={idx}>
                      {mName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--m3-text-muted)] mb-1.5">
                  År
                </label>
                <input
                  type="number"
                  min={2025}
                  max={2035}
                  value={newMonthYear}
                  onChange={(e) => setNewMonthYear(Number(e.target.value))}
                  className="m3-input w-full min-h-[44px] px-3.5 py-2 text-sm font-mono tabular-nums"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--m3-text)] cursor-pointer">
              <input
                type="checkbox"
                checked={copyTemplate}
                onChange={(e) => setCopyTemplate(e.target.checked)}
              />
              Kopiera återkommande inkomster och utgifter från {activeMonth?.label}
            </label>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowAddMonthModal(false)}
                className="m3-pill-secondary min-h-[44px] px-4 py-2 text-xs font-bold"
              >
                Avbryt
              </button>
              <button
                type="submit"
                className="m3-pill-primary min-h-[44px] px-5 py-2 text-xs font-bold"
              >
                Skapa månad
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Month Confirmation Modal */}
      {deletingMonth && onDeleteMonth && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          onClick={() => setDeletingMonth(null)}
        >
          <div
            className="m3-modal-panel w-full max-w-md p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-extrabold text-[var(--m3-text)]">
                Ta bort {deletingMonth.label}?
              </h2>
              <button
                type="button"
                onClick={() => setDeletingMonth(null)}
                className="h-9 w-9 flex items-center justify-center rounded-full text-[var(--m3-text-muted)] hover:bg-[var(--m3-cta-tonal-bg)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-[var(--m3-text-muted)] leading-relaxed">
              Är du säker på att du vill ta bort månaden{' '}
              <strong className="text-[var(--m3-text)]">{deletingMonth.label}</strong> och dess{' '}
              <strong className="text-[var(--m3-text)]">{deletingMonth.entries.length}</strong> budgetposter?
            </p>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeletingMonth(null)}
                className="m3-pill-secondary min-h-[44px] px-4 py-2 text-xs font-bold"
              >
                Avbryt
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteMonth(deletingMonth.monthKey);
                  setDeletingMonth(null);
                }}
                className="m3-pill-danger min-h-[44px] px-5 py-2 text-xs font-bold flex items-center gap-1.5"
              >
                <Trash2 className="h-4 w-4" />
                Ta bort månad
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Round Calculator Button (Bottom-Left, follows scroll strictly on Budget page) */}
      <button
        type="button"
        onClick={() =>
          onOpenCalculator((calculatedVal) => {
            setEditingEntry(null);
            setTitle('Uträknad post från kalkylator');
            setAmount(String(calculatedVal));
            setType('expense');
            setCategory('Övrigt');
            setApplyScope('single');
            setShowEntryModal(true);
          })
        }
        className="m3-fab-button fixed bottom-6 left-5 sm:bottom-6 sm:left-6 z-40 h-14 w-14 rounded-full flex items-center justify-center"
        aria-label="Öppna kalkylator"
        title="Öppna kalkylator"
      >
        <Calculator className="h-6 w-6 text-white" />
      </button>
    </div>
  );
};
