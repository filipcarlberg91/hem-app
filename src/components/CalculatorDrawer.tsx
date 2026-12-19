import React, { useState } from 'react';
import { Calculator, X, Delete, Check, RotateCcw } from 'lucide-react';
import { ScallopedBadge } from './ExpressiveShapes';

interface CalculatorDrawerProps {
  open: boolean;
  onClose: () => void;
  onUseAmount?: (value: number) => void;
}

export const CalculatorDrawer: React.FC<CalculatorDrawerProps> = ({
  open,
  onClose,
  onUseAmount,
}) => {
  const [expression, setExpression] = useState<string>('0');
  const [history, setHistory] = useState<{ expr: string; result: string }[]>([]);

  if (!open) return null;

  const safeEvaluate = (expr: string): number | null => {
    try {
      const sanitized = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '.');
      if (!/^[0-9+\-*/.() ]+$/.test(sanitized)) return null;
      const fn = new Function(`return (${sanitized})`);
      const val = fn();
      if (typeof val === 'number' && Number.isFinite(val)) {
        return Math.round(val * 100) / 100;
      }
      return null;
    } catch {
      return null;
    }
  };

  const handlePress = (token: string) => {
    if (token === 'C') {
      setExpression('0');
      return;
    }
    if (token === 'DEL') {
      setExpression((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
      return;
    }
    if (token === '=') {
      const evaluated = safeEvaluate(expression);
      if (evaluated !== null) {
        const resultStr = String(evaluated);
        setHistory((prev) => [{ expr: expression, result: resultStr }, ...prev.slice(0, 5)]);
        setExpression(resultStr);
      }
      return;
    }

    setExpression((prev) => {
      if (prev === '0' && !['+', '-', '×', '÷', '.'].includes(token)) {
        return token;
      }
      return prev + token;
    });
  };

  const liveResult = safeEvaluate(expression);

  const keys = [
    ['C', '(', ')', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', 'DEL', '='],
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-end bg-black/45 backdrop-blur-xs p-0 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="m3-modal-panel w-full sm:w-96 rounded-t-[28px] sm:rounded-[28px] p-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ScallopedBadge color="var(--m3-scallop-budget)" size={44}>
              <Calculator className="h-5 w-5 text-white" />
            </ScallopedBadge>
            <div>
              <h3 className="font-display text-base font-extrabold text-[var(--m3-text)]">
                Snabbkalkylator
              </h3>
              <p className="text-xs text-[var(--m3-text-muted)]">Räkna ut belopp direkt</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="m3-pill-secondary flex h-10 w-10 items-center justify-center rounded-full"
            aria-label="Stäng kalkylator"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Display */}
        <div
          className="mt-4 rounded-[22px] p-4 text-right border"
          style={{
            backgroundColor: 'var(--m3-surface-soft)',
            borderColor: 'var(--m3-card-border)',
          }}
        >
          <div className="text-xs text-[var(--m3-text-muted)] font-mono tabular-nums truncate min-h-[18px]">
            {history[0] ? `${history[0].expr} = ${history[0].result}` : 'Redo att räkna'}
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-[var(--m3-text)] font-mono tabular-nums break-all">
            {expression}
          </div>
          <div
            className="mt-1 text-sm font-bold font-mono tabular-nums"
            style={{ color: 'var(--m3-primary)' }}
          >
            {liveResult !== null ? `= ${liveResult.toLocaleString('sv-SE')} kr` : ''}
          </div>
        </div>

        {/* Keypad */}
        <div className="mt-4 grid grid-cols-4 gap-2.5">
          {keys.flat().map((k) => {
            const isOperator = ['÷', '×', '-', '+', '(', ')'].includes(k);
            const isEquals = k === '=';
            const isClear = k === 'C';

            return (
              <button
                key={k}
                onClick={() => handlePress(k)}
                className={`min-h-[52px] rounded-full text-base font-bold font-mono tabular-nums flex items-center justify-center active:scale-95 transition-all ${
                  isEquals
                    ? 'm3-pill-primary'
                    : isClear
                    ? 'm3-pill-danger-tonal'
                    : isOperator
                    ? 'm3-tonal-pill-cta'
                    : 'm3-pill-secondary'
                }`}
              >
                {k === 'DEL' ? <Delete className="h-5 w-5" /> : k}
              </button>
            );
          })}
        </div>

        {/* Use amount in budget */}
        <div className="mt-5 flex items-center gap-2">
          {onUseAmount && liveResult !== null && liveResult > 0 && (
            <button
              onClick={() => {
                onUseAmount(Math.abs(liveResult));
                onClose();
              }}
              className="m3-pill-primary flex-1 min-h-[44px] rounded-full px-4 py-2.5 text-xs font-bold flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Check className="h-4 w-4" />
              Använd {Math.abs(liveResult).toLocaleString('sv-SE')} kr i budget
            </button>
          )}
          {history.length > 0 && (
            <button
              onClick={() => setHistory([])}
              className="m3-pill-secondary min-h-[44px] rounded-full px-4 py-2.5 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Rensa
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
