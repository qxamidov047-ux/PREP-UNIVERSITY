import { Calculator, Delete, FileText, X } from 'lucide-react';
import { useState } from 'react';
import {
  INITIAL_CALCULATOR_STATE,
  stepCalculator,
  type CalculatorKey,
  type CalculatorState,
} from '../utils/calculator';
import { UI_COPY, t, type Locale } from '../utils/i18n';
import { getAccentPalette, type AccentColorId } from '../utils/sections';

interface MiniToolsModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
  accentColor: AccentColorId;
  quickNote: string;
  onChangeQuickNote: (note: string) => void;
  onTapSound: () => void;
}

const KEY_ROWS: ReadonlyArray<
  ReadonlyArray<{ key: CalculatorKey; label: string; kind: 'fn' | 'op' | 'num'; wide?: boolean }>
> = [
  [
    { key: 'C', label: 'AC', kind: 'fn' },
    { key: 'negate', label: '±', kind: 'fn' },
    { key: 'percent', label: '%', kind: 'fn' },
    { key: '/', label: '÷', kind: 'op' },
  ],
  [
    { key: '7', label: '7', kind: 'num' },
    { key: '8', label: '8', kind: 'num' },
    { key: '9', label: '9', kind: 'num' },
    { key: '*', label: '×', kind: 'op' },
  ],
  [
    { key: '4', label: '4', kind: 'num' },
    { key: '5', label: '5', kind: 'num' },
    { key: '6', label: '6', kind: 'num' },
    { key: '-', label: '−', kind: 'op' },
  ],
  [
    { key: '1', label: '1', kind: 'num' },
    { key: '2', label: '2', kind: 'num' },
    { key: '3', label: '3', kind: 'num' },
    { key: '+', label: '+', kind: 'op' },
  ],
  [
    { key: '0', label: '0', kind: 'num' },
    { key: '.', label: '.', kind: 'num' },
    { key: 'backspace', label: '⌫', kind: 'fn' },
    { key: '=', label: '=', kind: 'op' },
  ],
];

export function MiniToolsModal({
  isOpen,
  onClose,
  locale,
  accentColor,
  quickNote,
  onChangeQuickNote,
  onTapSound,
}: MiniToolsModalProps) {
  const [activeTool, setActiveTool] = useState<'calc' | 'note'>('calc');
  const [calcState, setCalcState] = useState<CalculatorState>(
    INITIAL_CALCULATOR_STATE,
  );

  if (!isOpen) return null;

  const palette = getAccentPalette(accentColor);

  const handleCalcKey = (key: CalculatorKey) => {
    onTapSound();
    setCalcState((prev) => stepCalculator(prev, key));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t(UI_COPY.controlCenter.calculator, locale)}
      data-testid="mini-tools-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md"
    >
      <div className="liquid-glass-shell animate-glass-in w-full max-w-[360px] rounded-[28px] bg-slate-900/92 text-white border border-white/22 p-4 shadow-[0_28px_80px_rgba(0,0,0,0.65)] flex flex-col gap-3">
        {/* Top Segmented Tabs + Close */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-1 rounded-full bg-white/10 border border-white/12 flex-1">
            <button
              type="button"
              onClick={() => {
                onTapSound();
                setActiveTool('calc');
              }}
              data-testid="tool-tab-calc"
              className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTool === 'calc'
                  ? 'bg-white text-slate-950'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(UI_COPY.tools.calculatorTab, locale)}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onTapSound();
                setActiveTool('note');
              }}
              data-testid="tool-tab-note"
              className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTool === 'note'
                  ? 'bg-white text-slate-950'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(UI_COPY.tools.noteTab, locale)}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            data-testid="mini-tools-close"
            aria-label={t(UI_COPY.sectionsContent.closeLabel, locale)}
            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full bg-white/12 hover:bg-white/22 text-white cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {activeTool === 'calc' ? (
          <div className="flex flex-col gap-2.5" data-testid="calculator-panel">
            <div className="rounded-2xl bg-black/35 border border-white/10 px-4 py-3 text-right">
              <p className="text-[11px] text-white/50 tabular-nums h-4">
                {calcState.storedValue !== null && calcState.pendingOperator
                  ? `${calcState.storedValue} ${calcState.pendingOperator}`
                  : ''}
              </p>
              <p
                data-testid="calculator-display"
                className="text-3xl font-semibold tabular-nums text-white truncate"
              >
                {calcState.display}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {KEY_ROWS.flat().map((btn) => {
                const isOpActive =
                  btn.kind === 'op' &&
                  btn.key !== '=' &&
                  calcState.pendingOperator === btn.key &&
                  calcState.resetOnNextDigit;

                return (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => handleCalcKey(btn.key)}
                    data-testid={`calc-key-${btn.key}`}
                    className={`min-h-[46px] rounded-2xl text-base font-semibold transition-transform active:scale-95 cursor-pointer flex items-center justify-center focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      btn.kind === 'op'
                        ? isOpActive
                          ? 'bg-white text-slate-950'
                          : `${palette.solidBgClass} ${palette.solidHoverClass}`
                        : btn.kind === 'fn'
                          ? 'bg-white/20 hover:bg-white/28 text-white'
                          : 'bg-white/10 hover:bg-white/18 text-white'
                    }`}
                  >
                    {btn.key === 'backspace' ? (
                      <Delete className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      btn.label
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2" data-testid="quick-note-panel">
            <textarea
              value={quickNote}
              onChange={(e) => onChangeQuickNote(e.target.value)}
              placeholder={t(UI_COPY.tools.notePlaceholder, locale)}
              data-testid="quick-note-textarea"
              rows={7}
              className="w-full rounded-2xl bg-white/10 border border-white/16 p-3.5 text-sm text-white placeholder:text-white/45 resize-none focus:outline-none focus:border-sky-400/60"
            />
            <div className="flex items-center justify-between text-[11px] text-white/60 px-1 tabular-nums">
              <span>{t(UI_COPY.tools.savedLocal, locale)}</span>
              <span>{quickNote.length}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
