import React, { useState } from 'react';
import {
  Plus,
  Bell,
  Star,
  Check,
  Trash2,
  RefreshCw,
  Clock,
  Edit3,
  X,
  CheckSquare,
} from 'lucide-react';
import { TodoItem } from '../types';
import { getTodayDateString } from '../data/initialData';
import { ScallopedBadge } from './ExpressiveShapes';

interface TodoViewProps {
  todos: TodoItem[];
  onAddTodo: (todo: Omit<TodoItem, 'id' | 'updatedAt'>) => void;
  onUpdateTodo: (todo: TodoItem) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (todo: TodoItem) => void;
  onToggleFavorite: (id: string) => void;
  isGoogleConnected: boolean;
  onSyncGoogleTasks: () => void;
  isSyncing: boolean;
  onTriggerTestNotification: (title: string, body: string) => void;
}

export const TodoView: React.FC<TodoViewProps> = ({
  todos,
  onAddTodo,
  onUpdateTodo,
  onToggleTodo,
  onDeleteTodo,
  onToggleFavorite,
  isGoogleConnected,
  onSyncGoogleTasks,
  isSyncing,
  onTriggerTestNotification,
}) => {
  const todayStr = getTodayDateString();
  const [filter, setFilter] = useState<'all' | 'active' | 'favorites' | 'completed'>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingTodo, setEditingTodo] = useState<TodoItem | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [dueDate, setDueDate] = useState(todayStr);
  const [reminderTime, setReminderTime] = useState('15:00');
  const [enableReminder, setEnableReminder] = useState(true);
  const [category, setCategory] = useState('Personligt');
  const [favorite, setFavorite] = useState(false);

  const openNewModal = () => {
    setEditingTodo(null);
    setTitle('');
    setNotes('');
    setPriority('medium');
    setDueDate(todayStr);
    setReminderTime('15:00');
    setEnableReminder(true);
    setCategory('Personligt');
    setFavorite(false);
    setShowModal(true);
  };

  const openEditModal = (t: TodoItem) => {
    setEditingTodo(t);
    setTitle(t.title);
    setNotes(t.notes || '');
    setPriority(t.priority);
    setDueDate(t.dueDate);
    setReminderTime(t.reminderTime || '15:00');
    setEnableReminder(!!t.reminderTime);
    setCategory(t.category);
    setFavorite(t.favorite);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingTodo) {
      onUpdateTodo({
        ...editingTodo,
        title: title.trim(),
        notes: notes.trim(),
        priority,
        dueDate,
        reminderTime: enableReminder ? reminderTime : undefined,
        notifiedReminder: false,
        category: category.trim() || 'Personligt',
        favorite,
        updatedAt: new Date().toISOString(),
      });
    } else {
      onAddTodo({
        title: title.trim(),
        notes: notes.trim(),
        completed: false,
        priority,
        dueDate,
        reminderTime: enableReminder ? reminderTime : undefined,
        favorite,
        category: category.trim() || 'Personligt',
      });
    }
    setShowModal(false);
  };

  const filteredTodos = todos.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'favorites') return t.favorite;
    if (filter === 'completed') return t.completed;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="m3-tactile-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6">
        <div className="flex items-center gap-3.5">
          <ScallopedBadge color="var(--m3-scallop-todo)" size={48}>
            <CheckSquare className="h-5 w-5 text-white stroke-[2.2]" />
          </ScallopedBadge>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--m3-text)] tracking-tight">
              Att göra & Påminnelser
            </h1>
            <p className="mt-0.5 text-xs font-medium text-[var(--m3-text-muted)]">
              Delas med familj & vänner · Tidsinställda påminnelser med ljud- och systemnotiser
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isGoogleConnected && (
            <button
              onClick={onSyncGoogleTasks}
              disabled={isSyncing}
              className="m3-pill-secondary min-h-[42px] px-4 py-2 text-xs font-bold flex items-center gap-2 whitespace-nowrap"
            >
              <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
              Synka nu
            </button>
          )}
          <button
            onClick={openNewModal}
            className="m3-pill-primary min-h-[42px] px-5 py-2 text-xs font-bold flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Ny uppgift
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="m3-segmented-track flex items-center gap-1 overflow-x-auto max-w-full">
          {(
            [
              { id: 'all', label: `Alla (${todos.length})` },
              { id: 'active', label: `Att göra (${todos.filter((t) => !t.completed).length})` },
              { id: 'favorites', label: `Favoriter (${todos.filter((t) => t.favorite).length})` },
              { id: 'completed', label: `Klara (${todos.filter((t) => t.completed).length})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`min-h-[38px] px-4 py-1.5 text-xs font-bold rounded-full transition-all whitespace-nowrap ${
                filter === f.id
                  ? 'm3-pill-primary'
                  : 'text-[var(--m3-text-muted)] hover:text-[var(--m3-text)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks List */}
      <div className="m3-tactile-card p-3 sm:p-4 space-y-2">
        {filteredTodos.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[var(--m3-text-muted)]">
              Inga uppgifter matchar filtret.
            </p>
          </div>
        ) : (
          filteredTodos.map((todo) => {
            const prioLabel =
              todo.priority === 'high'
                ? 'Hög prioritet'
                : todo.priority === 'medium'
                ? 'Medelprioritet'
                : 'Låg prioritet';

            return (
              <div
                key={todo.id}
                className={`m3-list-row p-3.5 sm:p-4 flex items-center justify-between gap-3.5 ${
                  todo.completed ? 'opacity-75' : ''
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <button
                    onClick={() => onToggleTodo(todo.id)}
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                      todo.completed
                        ? 'm3-checkbox-box-checked'
                        : 'm3-checkbox-box text-transparent'
                    }`}
                    aria-label="Växla klar-status"
                  >
                    <Check className="h-5 w-5 stroke-[2.8]" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-sm sm:text-base font-bold ${
                        todo.completed
                          ? 'line-through text-[var(--m3-text-muted)]'
                          : 'text-[var(--m3-text)]'
                      }`}
                    >
                      {todo.title}
                    </div>
                    {todo.notes && (
                      <p className="mt-0.5 text-xs text-[var(--m3-text-muted)] line-clamp-2">
                        {todo.notes}
                      </p>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--m3-text-muted)] font-mono tabular-nums">
                      <span
                        className={`rounded-full px-2 py-0.5 font-sans text-[11px] font-bold ${
                          todo.priority === 'high'
                            ? 'bg-[#FCE4E2] text-[#9E2A2B]'
                            : 'bg-[var(--m3-cta-tonal-bg)] text-[var(--m3-primary)]'
                        }`}
                      >
                        {prioLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{todo.dueDate}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans font-medium">{todo.category}</span>
                      {todo.reminderTime && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-[var(--m3-primary)] font-semibold">
                            <Clock className="h-3 w-3" />
                            kl {todo.reminderTime}
                          </span>
                        </>
                      )}
                      {todo.googleTaskId && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-sans">Google Tasks</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {todo.reminderTime && (
                    <button
                      onClick={() =>
                        onTriggerTestNotification(
                          `Påminnelse: ${todo.title}`,
                          `Tidsinställd uppgift (${todo.reminderTime}) — ${todo.category}`
                        )
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--m3-primary)] hover:bg-[var(--m3-cta-tonal-bg)] transition-colors"
                      title="Testa påminnelsenotis nu"
                    >
                      <Bell className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    onClick={() => onToggleFavorite(todo.id)}
                    className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                      todo.favorite
                        ? 'text-[#B86B11] bg-[#FDF1E1]'
                        : 'text-[var(--m3-text-muted)] hover:bg-[var(--m3-cta-tonal-bg)]'
                    }`}
                    title="Favoritmarkera till startsidan"
                  >
                    <Star className={`h-4 w-4 ${todo.favorite ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={() => openEditModal(todo)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--m3-text-muted)] hover:text-[var(--m3-text)] hover:bg-[var(--m3-cta-tonal-bg)] transition-colors"
                    title="Redigera uppgift"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDeleteTodo(todo)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-[#9E2A2B] hover:bg-[#FCE4E2] transition-colors"
                    title="Ta bort uppgift"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSave}
            className="m3-modal-panel w-full max-w-lg p-6 space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <ScallopedBadge color="var(--m3-scallop-todo)" size={40}>
                  <CheckSquare className="h-4 w-4 text-white" />
                </ScallopedBadge>
                <h3 className="font-display text-lg font-extrabold text-[var(--m3-text)]">
                  {editingTodo ? 'Redigera uppgift' : 'Ny uppgift med påminnelse'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--m3-text-muted)] hover:bg-[var(--m3-cta-tonal-bg)] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--m3-text-muted)] mb-1.5">
                Uppgift
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Vad behöver göras?"
                className="m3-input w-full min-h-[44px] px-4 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--m3-text-muted)] mb-1.5">
                  Prioritet
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low')}
                  className="m3-input w-full min-h-[44px] px-3.5 py-2 text-sm"
                >
                  <option value="high">Hög prioritet</option>
                  <option value="medium">Medelprioritet</option>
                  <option value="low">Låg prioritet</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--m3-text-muted)] mb-1.5">
                  Kategori
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="t.ex. Hem, Arbete, Ekonomi"
                  className="m3-input w-full min-h-[44px] px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--m3-text-muted)] mb-1.5">
                  Datum
                </label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="m3-input w-full min-h-[44px] px-3.5 py-2 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-xs font-bold text-[var(--m3-text-muted)] mb-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableReminder}
                    onChange={(e) => setEnableReminder(e.target.checked)}
                  />
                  Tidsinställd notis (klockslag)
                </label>
                <input
                  type="time"
                  disabled={!enableReminder}
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="m3-input w-full min-h-[44px] px-3.5 py-2 text-sm font-mono tabular-nums disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--m3-text-muted)] mb-1.5">
                Anteckning
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Valfria detaljer..."
                className="m3-input w-full px-4 py-2.5 text-sm"
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm font-semibold text-[var(--m3-text)] cursor-pointer">
              <input
                type="checkbox"
                checked={favorite}
                onChange={(e) => setFavorite(e.target.checked)}
              />
              Fäst som favorit på startsidan
            </label>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="m3-pill-secondary min-h-[44px] px-5 py-2.5 text-xs font-bold"
              >
                Avbryt
              </button>
              <button
                type="submit"
                className="m3-pill-primary min-h-[44px] px-6 py-2.5 text-xs font-bold"
              >
                {editingTodo ? 'Uppdatera' : 'Skapa uppgift'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
