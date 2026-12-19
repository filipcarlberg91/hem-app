import React, { useState, useEffect } from 'react';
import {
  Plus,
  ShoppingBag,
  Star,
  Check,
  Trash2,
  Sparkles,
  CheckCheck,
  Layers,
} from 'lucide-react';
import { ShoppingItem, SwedishShoppingCategory } from '../types';
import {
  classifySwedishGrocery,
  SWEDISH_CATEGORY_ORDER,
} from '../utils/swedishGrocerySorter';
import { ScallopedBadge } from './ExpressiveShapes';

interface ShoppingViewProps {
  items: ShoppingItem[];
  onAddItem: (item: Omit<ShoppingItem, 'id' | 'addedAt'>) => void;
  onToggleChecked: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onClearChecked: () => void;
  onTriggerShoppingNotification: () => void;
}

const AUTO_CAT_STORAGE_KEY = 'hem_shopping_auto_categorize_v1';

export const ShoppingView: React.FC<ShoppingViewProps> = ({
  items,
  onAddItem,
  onToggleChecked,
  onToggleFavorite,
  onDeleteItem,
  onClearChecked,
}) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState<string>('1');
  const [unit, setUnit] = useState<string>('st');
  const [manualCategory, setManualCategory] = useState<SwedishShoppingCategory | 'auto'>('auto');

  const [autoCategorize, setAutoCategorize] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(AUTO_CAT_STORAGE_KEY);
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(AUTO_CAT_STORAGE_KEY, JSON.stringify(autoCategorize));
    } catch {
      // Ignore storage errors
    }
  }, [autoCategorize]);

  const detectedCategory = name.trim() ? classifySwedishGrocery(name) : 'Frukt & Grönt';

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const finalCategory: SwedishShoppingCategory = !autoCategorize
      ? 'Övrigt'
      : manualCategory === 'auto'
      ? classifySwedishGrocery(name)
      : manualCategory;

    onAddItem({
      name: name.trim(),
      amount: Math.max(0.1, Number(amount) || 1),
      unit,
      category: finalCategory,
      checked: false,
      favorite: false,
    });
    setName('');
    setAmount('1');
    setManualCategory('auto');
  };

  // Split into unchecked (top) and checked (bottom)
  const uncheckedItems = items.filter((i) => !i.checked);
  const checkedItems = items.filter((i) => i.checked);

  // Group ONLY unchecked items by Swedish supermarket category order when autoCategorize is enabled
  const groupedUnchecked = SWEDISH_CATEGORY_ORDER.map((category) => ({
    category,
    items: uncheckedItems.filter((i) => i.category === category),
  })).filter((g) => g.items.length > 0);

  const renderCompactRow = (item: ShoppingItem, showCategoryBadge = false) => (
    <div
      key={item.id}
      onClick={() => onToggleChecked(item.id)}
      className={`m3-list-row group flex items-center justify-between gap-2.5 px-3 py-2.5 cursor-pointer select-none ${
        item.checked ? 'opacity-75' : ''
      }`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleChecked(item.id);
          }}
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[8px] ${
            item.checked
              ? 'm3-checkbox-box-checked'
              : 'm3-checkbox-box text-transparent'
          }`}
          aria-label={`Markera ${item.name}`}
        >
          <Check className="h-3.5 w-3.5 stroke-[2.8]" />
        </button>

        <div className="flex items-baseline gap-2 min-w-0 flex-1">
          <span
            className={`text-sm font-semibold truncate ${
              item.checked
                ? 'line-through text-[var(--m3-text-muted)]'
                : 'text-[var(--m3-text)]'
            }`}
          >
            {item.name}
          </span>
          <span
            className={`text-[11px] font-mono tabular-nums px-2 py-0.5 rounded-full shrink-0 ${
              item.checked
                ? 'bg-[var(--m3-cta-tonal-bg)] text-[var(--m3-text-muted)]'
                : 'bg-[var(--m3-cta-tonal-bg)] text-[var(--m3-primary)] font-bold'
            }`}
          >
            {item.amount} {item.unit}
          </span>
          {showCategoryBadge && item.category && item.category !== 'Övrigt' && (
            <span className="hidden sm:inline-block text-[11px] text-[var(--m3-text-muted)] truncate">
              · {item.category}
            </span>
          )}
        </div>
      </div>

      <div
        className="flex items-center gap-1 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onToggleFavorite(item.id)}
          className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
            item.favorite
              ? 'text-[#B86B11] bg-[#FDF1E1]'
              : 'text-[var(--m3-text-muted)] hover:bg-[var(--m3-cta-tonal-bg)]'
          }`}
          title="Favoritmarkera vara"
        >
          <Star className={`h-3.5 w-3.5 ${item.favorite ? 'fill-current' : ''}`} />
        </button>
        <button
          type="button"
          onClick={() => onDeleteItem(item.id)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#9E2A2B]/80 hover:text-[#9E2A2B] hover:bg-[#FCE4E2] transition-colors"
          title="Ta bort vara"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Tactile Header + Auto-Categorize Switch */}
      <div className="m3-tactile-card flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex items-center gap-3.5">
          <ScallopedBadge color="var(--m3-scallop-shopping)" size={44}>
            <ShoppingBag className="h-5 w-5 text-white stroke-[2.2]" />
          </ScallopedBadge>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--m3-text)] tracking-tight leading-tight">
              Inköpslista
            </h1>
            <p className="text-xs font-medium text-[var(--m3-text-muted)] mt-0.5">
              {uncheckedItems.length} att handla · {checkedItems.length} avbockade
            </p>
          </div>
        </div>

        {/* Pill Toggle Switch for Automatic Categorization */}
        <label className="m3-tonal-pill-cta flex items-center gap-2.5 cursor-pointer select-none px-4 py-2">
          <Layers className="h-3.5 w-3.5 text-[var(--m3-primary)]" />
          <span className="text-xs font-bold text-[var(--m3-text)]">
            Automatisk kategorisering
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={autoCategorize}
            onClick={() => setAutoCategorize((prev) => !prev)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              autoCategorize ? 'bg-[var(--m3-secondary)]' : 'bg-[var(--m3-border-strong)]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                autoCategorize ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </label>
      </div>

      {/* Tactile Quick-Add Form */}
      <form
        onSubmit={handleAdd}
        className="m3-tactile-card p-4 space-y-2.5"
      >
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Lägg till vara (t.ex. Mjölk, Avokado, Kaffe)..."
            className="m3-input flex-1 min-h-[42px] px-4 py-2 text-sm"
          />

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <input
              type="number"
              step="0.1"
              min="0.1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              aria-label="Mängd"
              className="m3-input w-16 min-h-[42px] px-2.5 py-2 text-xs font-mono tabular-nums text-center"
            />

            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              aria-label="Enhet"
              className="m3-input w-20 min-h-[42px] px-2.5 py-2 text-xs font-semibold"
            >
              <option value="st">st</option>
              <option value="förp">förp</option>
              <option value="kg">kg</option>
              <option value="hg">hg</option>
              <option value="g">g</option>
              <option value="l">l</option>
              <option value="dl">dl</option>
            </select>

            {autoCategorize && (
              <select
                value={manualCategory}
                onChange={(e) =>
                  setManualCategory(e.target.value as SwedishShoppingCategory | 'auto')
                }
                aria-label="Avdelning"
                className="m3-input flex-1 sm:w-40 min-h-[42px] px-3 py-2 text-xs font-semibold truncate"
              >
                <option value="auto">
                  Auto ({name.trim() ? detectedCategory : 'Väljs'})
                </option>
                {SWEDISH_CATEGORY_ORDER.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}

            <button
              type="submit"
              className="m3-pill-primary min-h-[42px] px-5 py-2 text-xs font-bold flex items-center justify-center gap-1.5 shrink-0"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Lägg till</span>
            </button>
          </div>
        </div>

        {autoCategorize && name.trim() && (
          <div className="flex items-center gap-1.5 text-xs text-[var(--m3-primary)] px-1">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>
              Kategoriseras som:{' '}
              <strong>
                {manualCategory === 'auto' ? detectedCategory : manualCategory}
              </strong>
            </span>
          </div>
        )}
      </form>

      {/* Empty State when whole list is empty */}
      {items.length === 0 ? (
        <div className="m3-tactile-card p-10 text-center">
          <div className="flex justify-center mb-3">
            <ScallopedBadge color="var(--m3-scallop-shopping)" size={52}>
              <ShoppingBag className="h-6 w-6 text-white" />
            </ScallopedBadge>
          </div>
          <h3 className="font-display text-base font-bold text-[var(--m3-text)]">
            Inköpslistan är tom
          </h3>
          <p className="mt-1 text-xs text-[var(--m3-text-muted)]">
            Skriv in varor ovan eller lägg till direkt från dina recept.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* UNCHECKED ITEMS SECTION */}
          {uncheckedItems.length > 0 ? (
            autoCategorize ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {groupedUnchecked.map((group) => (
                  <div
                    key={group.category}
                    className="m3-tactile-card p-4"
                  >
                    <div className="flex items-center justify-between pb-2.5 mb-2.5 px-1 border-b border-[var(--m3-list-row-border)]">
                      <h2 className="font-display text-xs font-extrabold uppercase tracking-wider text-[var(--m3-primary)]">
                        {group.category}
                      </h2>
                      <span className="rounded-full bg-[var(--m3-cta-tonal-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--m3-primary)] font-mono tabular-nums">
                        {group.items.length}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {group.items.map((item) => renderCompactRow(item, false))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="m3-tactile-card p-4">
                <div className="flex items-center justify-between pb-2.5 mb-2.5 px-1 border-b border-[var(--m3-list-row-border)]">
                  <h2 className="font-display text-xs font-extrabold uppercase tracking-wider text-[var(--m3-primary)]">
                    Att handla
                  </h2>
                  <span className="rounded-full bg-[var(--m3-cta-tonal-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--m3-primary)] font-mono tabular-nums">
                    {uncheckedItems.length} {uncheckedItems.length === 1 ? 'vara' : 'varor'}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {uncheckedItems.map((item) => renderCompactRow(item, false))}
                </div>
              </div>
            )
          ) : (
            <div className="m3-tactile-card px-5 py-4 text-center text-sm font-bold text-[var(--m3-secondary)]">
              Alla varor på listan är avbockade!
            </div>
          )}

          {/* DIVIDER & CHECKED ITEMS SECTION AT THE BOTTOM */}
          {checkedItems.length > 0 && (
            <div className="pt-1 space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-[var(--m3-list-row-border)]" />
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--m3-cta-tonal-bg)] border border-[var(--m3-cta-tonal-border)] px-3.5 py-1 text-xs font-bold text-[var(--m3-primary)]">
                  <CheckCheck className="h-3.5 w-3.5" />
                  Avbockade / Färdiga ({checkedItems.length})
                </span>
                <div className="h-px flex-1 bg-[var(--m3-list-row-border)]" />
              </div>

              <div className="m3-tactile-card p-4 space-y-3">
                <div className="space-y-1.5">
                  {checkedItems.map((item) => renderCompactRow(item, autoCategorize))}
                </div>

                <div className="pt-2 border-t border-[var(--m3-list-row-border)] flex justify-end">
                  <button
                    type="button"
                    onClick={onClearChecked}
                    className="m3-pill-danger-tonal w-full sm:w-auto min-h-[40px] px-5 py-2 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Ta bort alla avbockade ({checkedItems.length})
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
