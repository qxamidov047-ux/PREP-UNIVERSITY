import { Calculator, CornerDownLeft, Delete, X } from 'lucide-react';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { evaluateSafeMathExpression } from '../../utils/examMockShared';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';

interface ScientificCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  accentColor: AccentColorId;
  title?: string;
  onInsertValue?: (val: string) => void;
}

export function ScientificCalculatorModal({
  isOpen,
  onClose,
  accentColor,
  title = 'Scientific Calculator',
  onInsertValue,
}: ScientificCalculatorModalProps) {
  const palette = getAccentPalette(accentColor);
  const [expr, setExpr] = useState('');
  const [mode, setMode] = useState<'basic' | 'scientific'>('scientific');
  const [lastResult, setLastResult] = useState<string>('');

  if (!isOpen || typeof document === 'undefined') return null;

  const liveEval = expr.trim() ? evaluateSafeMathExpression(expr) : null;

  const appendToken = (tok: string) => {
    setExpr((prev) => prev + tok);
  };

  const handleEvaluate = () => {
    const res = evaluateSafeMathExpression(expr);
    if (res !== null) {
      const formatted = String(res);
      setLastResult(formatted);
      setExpr(formatted);
    } else {
      setLastResult('Error');
    }
  };

  const sciButtons: readonly { label: string; insert: string }[] = [
    { label: '√(', insert: 'sqrt(' },
    { label: 'x²', insert: '^2' },
    { label: 'xʸ', insert: '^' },
    { label: '(', insert: '(' },
    { label: ')', insert: ')' },
    { label: 'sin(', insert: 'sin(' },
    { label: 'cos(', insert: 'cos(' },
    { label: 'tan(', insert: 'tan(' },
    { label: 'log(', insert: 'log(' },
    { label: 'ln(', insert: 'ln(' },
    { label: 'π', insert: 'pi' },
    { label: 'e', insert: 'e' },
    { label: '×10^', insert: 'e' },
    { label: '|x|', insert: 'abs(' },
    { label: '÷', insert: '/' },
  ];

  const stdButtons: readonly string[] = [
    '7',
    '8',
    '9',
    '/',
    '4',
    '5',
    '6',
    '*',
    '1',
    '2',
    '3',
    '-',
    '0',
    '.',
    '+',
  ];

  return createPortal(
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/55 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-testid="scientific-calculator-modal"
    >
      <div className="w-full max-w-sm rounded-[28px] bg-white/95 dark:bg-slate-900/95 border border-white/70 dark:border-white/15 shadow-2xl p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calculator className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMode((m) => (m === 'scientific' ? 'basic' : 'scientific'))}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {mode === 'scientific' ? 'Basic' : 'Scientific'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close calculator"
              data-testid="calc-close-btn"
              className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Display */}
        <div className="rounded-2xl bg-slate-900/5 dark:bg-white/5 border border-slate-900/10 dark:border-white/10 p-3">
          <input
            type="text"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleEvaluate();
              }
            }}
            placeholder="0"
            data-testid="calc-expression-input"
            className="w-full bg-transparent text-right font-mono text-lg font-bold text-slate-900 dark:text-white focus:outline-none"
          />
          <div className="mt-1 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              {lastResult ? `Ans: ${lastResult}` : 'Safe Parser · Radians'}
            </span>
            <span
              data-testid="calc-live-result"
              className={`font-mono font-bold tabular-nums ${palette.textAccentClass}`}
            >
              {liveEval !== null ? `= ${liveEval}` : expr.trim() ? '…' : ''}
            </span>
          </div>
        </div>

        {/* Scientific grid */}
        {mode === 'scientific' && (
          <div className="grid grid-cols-5 gap-1.5">
            {sciButtons.map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => appendToken(btn.insert)}
                className="min-h-[36px] rounded-xl bg-slate-900/6 dark:bg-white/8 hover:bg-slate-900/12 dark:hover:bg-white/15 text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
              >
                {btn.label}
              </button>
            ))}
          </div>
        )}

        {/* Standard keypad */}
        <div className="grid grid-cols-4 gap-1.5">
          {stdButtons.map((tok) => (
            <button
              key={tok}
              type="button"
              onClick={() => appendToken(tok)}
              className={`min-h-[42px] rounded-xl text-sm font-mono font-bold cursor-pointer ${
                '+-*/'.includes(tok)
                  ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                  : 'bg-slate-900/8 dark:bg-white/10 text-slate-900 dark:text-white'
              }`}
            >
              {tok === '*' ? '×' : tok === '/' ? '÷' : tok}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setExpr((p) => p.slice(0, -1))}
            aria-label="Backspace"
            className="min-h-[42px] rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center cursor-pointer"
          >
            <Delete className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              setExpr('');
              setLastResult('');
            }}
            className="min-h-[42px] rounded-xl bg-rose-500/15 text-rose-700 dark:text-rose-300 text-xs font-bold cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={handleEvaluate}
            data-testid="calc-equals-btn"
            className={`min-h-[42px] rounded-xl text-sm font-bold cursor-pointer ${palette.solidBgClass}`}
          >
            =
          </button>
          {onInsertValue ? (
            <button
              type="button"
              disabled={liveEval === null && !lastResult}
              onClick={() => {
                const valueToInsert = liveEval !== null ? String(liveEval) : lastResult;
                if (valueToInsert && valueToInsert !== 'Error') {
                  onInsertValue(valueToInsert);
                  onClose();
                }
              }}
              data-testid="calc-insert-btn"
              className="min-h-[42px] rounded-xl bg-emerald-600 text-white disabled:opacity-40 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <CornerDownLeft className="w-3.5 h-3.5" />
              Insert
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl bg-slate-900/8 dark:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
