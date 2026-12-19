import React, { useRef, useState } from 'react';
import {
  Plus,
  Bold,
  Italic,
  List,
  ListOrdered,
  CheckSquare,
  Star,
  Trash2,
  Edit3,
  RefreshCw,
  X,
  Check,
  StickyNote,
} from 'lucide-react';
import { ChecklistItem, NoteItem } from '../types';
import { ScallopedBadge } from './ExpressiveShapes';

interface NotesViewProps {
  notes: NoteItem[];
  onAddNote: (note: Omit<NoteItem, 'id' | 'updatedAt'>) => void;
  onUpdateNote: (note: NoteItem) => void;
  onDeleteNote: (note: NoteItem) => void;
  onToggleFavorite: (id: string) => void;
  onToggleChecklistItem: (noteId: string, itemId: string) => void;
  isGoogleConnected: boolean;
  onSyncKeep: () => void;
  isSyncing: boolean;
  keepSyncStatus: string;
}

const TONE_STYLES: Record<NoteItem['colorTone'], { bg: string; border: string; label: string }> = {
  sage: { bg: 'bg-[#E9F3EC]', border: 'border-[#CFE2D5]', label: 'Salviagrön' },
  sand: { bg: 'bg-[#FBF1E4]', border: 'border-[#EAD6BC]', label: 'Varm sand' },
  lavender: { bg: 'bg-[#F1ECFA]', border: 'border-[#DBD0F0]', label: 'Lavendel' },
  clay: { bg: 'bg-[#FBE7E4]', border: 'border-[#EBC8C3]', label: 'Terrakotta' },
  sky: { bg: 'bg-[#E5F2FA]', border: 'border-[#C5E0F0]', label: 'Havsbris' },
  white: { bg: 'bg-[var(--m3-card-bg)]', border: 'border-[var(--m3-card-border)]', label: 'Kritvit' },
};

export const NotesView: React.FC<NotesViewProps> = ({
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onToggleFavorite,
  onToggleChecklistItem,
  isGoogleConnected,
  onSyncKeep,
  isSyncing,
  keepSyncStatus,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null);
  const [title, setTitle] = useState('');
  const [colorTone, setColorTone] = useState<NoteItem['colorTone']>('sage');
  const [listMode, setListMode] = useState<NoteItem['listMode']>('none');
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [newCheckText, setNewCheckText] = useState('');
  const [favorite, setFavorite] = useState(false);
  const editorRef = useRef<HTMLDivElement | null>(null);

  const openCreateModal = () => {
    setEditingNote(null);
    setTitle('');
    setColorTone('sage');
    setListMode('none');
    setChecklistItems([]);
    setNewCheckText('');
    setFavorite(false);
    setShowModal(true);
    setTimeout(() => {
      if (editorRef.current) {
        editorRef.current.innerHTML = '';
      }
    }, 20);
  };

  const openEditModal = (note: NoteItem) => {
    setEditingNote(note);
    setTitle(note.title);
    setColorTone(note.colorTone);
    setListMode(note.listMode);
    setChecklistItems(note.checklistItems || []);
    setNewCheckText('');
    setFavorite(note.favorite);
    setShowModal(true);
    setTimeout(() => {
      if (editorRef.current) {
        editorRef.current.innerHTML = note.contentHtml || '';
      }
    }, 20);
  };

  const applyFormatCommand = (cmd: 'bold' | 'italic' | 'insertUnorderedList' | 'insertOrderedList') => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(cmd, false);
    if (cmd === 'insertUnorderedList') setListMode('bullet');
    if (cmd === 'insertOrderedList') setListMode('numbered');
  };

  const handleAddChecklistItem = () => {
    if (!newCheckText.trim()) return;
    setChecklistItems((prev) => [
      ...prev,
      { id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: newCheckText.trim(), checked: false },
    ]);
    setNewCheckText('');
    setListMode('checklist');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const htmlContent = editorRef.current ? editorRef.current.innerHTML : '';

    if (editingNote) {
      onUpdateNote({
        ...editingNote,
        title: title.trim(),
        contentHtml: htmlContent,
        listMode,
        checklistItems,
        colorTone,
        favorite,
        updatedAt: new Date().toISOString(),
      });
    } else {
      onAddNote({
        title: title.trim(),
        contentHtml: htmlContent,
        listMode,
        checklistItems,
        colorTone,
        favorite,
      });
    }
    setShowModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="m3-tactile-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6">
        <div className="flex items-center gap-3.5">
          <ScallopedBadge color="var(--m3-scallop-notes)" size={48}>
            <StickyNote className="h-5 w-5 text-white stroke-[2.2]" />
          </ScallopedBadge>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--m3-text)] tracking-tight">
              Anteckningar
            </h1>
            <p className="mt-0.5 text-xs font-medium text-[var(--m3-text-muted)]">
              Stöd för fetstil, kursiv text, punktlista, numrerad lista och kryssboxlista · {keepSyncStatus}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isGoogleConnected && (
            <button
              onClick={onSyncKeep}
              disabled={isSyncing}
              className="m3-pill-secondary min-h-[42px] px-4 py-2 text-xs font-bold flex items-center gap-2 whitespace-nowrap"
            >
              <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
              Synka nu
            </button>
          )}
          <button
            onClick={openCreateModal}
            className="m3-pill-primary min-h-[42px] px-5 py-2 text-xs font-bold flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Ny anteckning
          </button>
        </div>
      </div>

      {/* Notes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {notes.map((note) => {
          const tone = TONE_STYLES[note.colorTone] || TONE_STYLES.sage;

          return (
            <div
              key={note.id}
              style={{ boxShadow: 'var(--m3-card-shadow)' }}
              className={`rounded-[26px] border p-5 sm:p-6 flex flex-col justify-between transition-all hover:-translate-y-0.5 ${tone.bg} ${tone.border}`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-lg font-extrabold text-[#1E1A17] leading-snug">
                    {note.title}
                  </h2>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onToggleFavorite(note.id)}
                      className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                        note.favorite
                          ? 'text-[#B86B11] bg-white/80 shadow-xs'
                          : 'text-[#5A534C] hover:bg-white/60'
                      }`}
                      title="Favoritmarkera till startsidan"
                    >
                      <Star className={`h-4 w-4 ${note.favorite ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      onClick={() => openEditModal(note)}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-[#3D3631] hover:bg-white/60 transition-colors"
                      title="Redigera anteckning"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDeleteNote(note)}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-[#9E2A2B] hover:bg-white/70 transition-colors"
                      title="Ta bort anteckning"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Rich HTML Text Content */}
                {note.contentHtml && (
                  <div
                    className="mt-3 text-sm text-[#2E2723] leading-relaxed max-h-[320px] overflow-y-auto pr-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 space-y-1.5"
                    dangerouslySetInnerHTML={{ __html: note.contentHtml }}
                  />
                )}

                {/* Interactive Checklist Items */}
                {note.checklistItems && note.checklistItems.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-black/10 pt-3">
                    {note.checklistItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onToggleChecklistItem(note.id, item.id)}
                        className="w-full flex items-center gap-2.5 text-left text-sm py-1 hover:opacity-85 transition-opacity"
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[7px] ${
                            item.checked
                              ? 'm3-checkbox-box-checked'
                              : 'm3-checkbox-box'
                          }`}
                        >
                          {item.checked && <Check className="h-3.5 w-3.5 stroke-[2.8]" />}
                        </span>
                        <span
                          className={
                            item.checked
                              ? 'line-through text-[#6A615A]'
                              : 'font-medium text-[#1E1A17]'
                          }
                        >
                          {item.text}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-black/8 flex items-center justify-between text-xs text-[#5A534C] font-mono tabular-nums">
                <span className="font-sans font-semibold">{tone.label}</span>
                <span>
                  {new Date(note.updatedAt).toLocaleDateString('sv-SE', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Rich Note Editor Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-4">
          <form
            onSubmit={handleSave}
            className="m3-modal-panel w-full max-w-2xl p-5 sm:p-7 space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <ScallopedBadge color="var(--m3-scallop-notes)" size={40}>
                  <StickyNote className="h-4 w-4 text-white" />
                </ScallopedBadge>
                <h3 className="font-display text-lg font-extrabold text-[var(--m3-text)]">
                  {editingNote ? 'Redigera anteckning' : 'Ny anteckning'}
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
                Rubrik
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Rubrik på anteckningen..."
                className="m3-input w-full min-h-[44px] px-4 py-2 text-sm font-bold"
              />
            </div>

            {/* Formatting Toolbar */}
            <div>
              <label className="block text-xs font-bold text-[var(--m3-text-muted)] mb-1.5">
                Textformatering & listverktyg
              </label>
              <div className="m3-segmented-track flex flex-wrap items-center gap-1 p-1.5 rounded-[22px]">
                <button
                  type="button"
                  onClick={() => applyFormatCommand('bold')}
                  className="min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-bold text-[var(--m3-primary)] hover:bg-[var(--m3-card-bg)] flex items-center gap-1.5 transition-colors"
                  title="Fet text"
                >
                  <Bold className="h-3.5 w-3.5" />
                  <span>Fet</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyFormatCommand('italic')}
                  className="min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-bold text-[var(--m3-primary)] hover:bg-[var(--m3-card-bg)] flex items-center gap-1.5 transition-colors"
                  title="Kursiv text"
                >
                  <Italic className="h-3.5 w-3.5" />
                  <span>Kursiv</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyFormatCommand('insertUnorderedList')}
                  className="min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-bold text-[var(--m3-primary)] hover:bg-[var(--m3-card-bg)] flex items-center gap-1.5 transition-colors"
                  title="Punktlista"
                >
                  <List className="h-3.5 w-3.5" />
                  <span>Punktlista</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyFormatCommand('insertOrderedList')}
                  className="min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-bold text-[var(--m3-primary)] hover:bg-[var(--m3-card-bg)] flex items-center gap-1.5 transition-colors"
                  title="Numrerad lista"
                >
                  <ListOrdered className="h-3.5 w-3.5" />
                  <span>Numrerad</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setListMode((prev) => (prev === 'checklist' ? 'none' : 'checklist'))
                  }
                  className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5 transition-all ${
                    listMode === 'checklist'
                      ? 'm3-pill-primary'
                      : 'text-[var(--m3-primary)] hover:bg-[var(--m3-card-bg)]'
                  }`}
                  title="Kryssboxlista"
                >
                  <CheckSquare className="h-3.5 w-3.5" />
                  <span>Kryssboxlista</span>
                </button>
              </div>

              {/* Spacious ContentEditable Rich Text Area */}
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                className="m3-input mt-2.5 min-h-[240px] sm:min-h-[300px] max-h-[55vh] overflow-y-auto w-full p-4 sm:p-5 text-base leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
              />
            </div>

            {/* Interactive Checklist Builder */}
            <div className="m3-tactile-card p-4 space-y-3">
              <div className="text-xs font-bold text-[var(--m3-primary)]">
                Kryssboxlista ({checklistItems.length} rader)
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newCheckText}
                  onChange={(e) => setNewCheckText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddChecklistItem();
                    }
                  }}
                  placeholder="Lägg till kryssbox-rad..."
                  className="m3-input flex-1 min-h-[40px] px-3.5 py-1.5 text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddChecklistItem}
                  className="m3-pill-primary min-h-[40px] px-4 py-1.5 text-xs font-bold shrink-0"
                >
                  Lägg till rad
                </button>
              </div>

              {checklistItems.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {checklistItems.map((item) => (
                    <div
                      key={item.id}
                      className="m3-list-row flex items-center justify-between gap-2 px-3 py-2 text-sm"
                    >
                      <label className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={(e) =>
                            setChecklistItems((prev) =>
                              prev.map((i) =>
                                i.id === item.id ? { ...i, checked: e.target.checked } : i
                              )
                            )
                          }
                        />
                        <span
                          className={
                            item.checked
                              ? 'line-through text-[var(--m3-text-muted)]'
                              : 'text-[var(--m3-text)]'
                          }
                        >
                          {item.text}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setChecklistItems((prev) => prev.filter((i) => i.id !== item.id))
                        }
                        className="rounded-full px-2.5 py-1 text-xs font-bold text-[#9E2A2B] hover:bg-[#FCE4E2] transition-colors"
                      >
                        Ta bort
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Color Tone Selector */}
            <div>
              <label className="block text-xs font-bold text-[var(--m3-text-muted)] mb-2">
                Färgton
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {(Object.keys(TONE_STYLES) as NoteItem['colorTone'][]).map((toneKey) => (
                  <button
                    key={toneKey}
                    type="button"
                    onClick={() => setColorTone(toneKey)}
                    className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-bold border text-[#1E1A17] transition-all ${
                      TONE_STYLES[toneKey].bg
                    } ${TONE_STYLES[toneKey].border} ${
                      colorTone === toneKey
                        ? 'ring-2 ring-[var(--m3-primary)] ring-offset-2 ring-offset-[var(--m3-surface)]'
                        : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    {TONE_STYLES[toneKey].label}
                  </button>
                ))}
              </div>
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
                Spara anteckning
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
