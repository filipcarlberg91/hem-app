import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { ScallopedBadge } from './ExpressiveShapes';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Bekräfta',
  cancelLabel = 'Avbryt',
  destructive = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="m3-modal-panel w-full max-w-md p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <ScallopedBadge
              color={destructive ? '#B42318' : 'var(--m3-primary)'}
              size={44}
            >
              <AlertTriangle className="h-5 w-5 text-white stroke-[2.2]" />
            </ScallopedBadge>
            <h3 className="font-display text-lg font-extrabold text-[var(--m3-text)] leading-snug">
              {title}
            </h3>
          </div>
          <button
            onClick={onCancel}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--m3-text-muted)] hover:bg-[var(--m3-cta-tonal-bg)] transition-colors"
            aria-label="Stäng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--m3-text-muted)]">
          {description}
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            onClick={onCancel}
            className="m3-pill-secondary min-h-[44px] px-5 py-2.5 text-xs font-bold whitespace-nowrap shrink-0"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`${
              destructive ? 'm3-pill-danger' : 'm3-pill-primary'
            } min-h-[44px] px-5 py-2.5 text-xs font-bold whitespace-nowrap shrink-0`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
