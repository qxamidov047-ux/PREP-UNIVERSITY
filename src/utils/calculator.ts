export type CalculatorOperator = '+' | '-' | '*' | '/';

export type CalculatorKey =
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '.'
  | '+'
  | '-'
  | '*'
  | '/'
  | '='
  | 'C'
  | 'backspace'
  | 'negate'
  | 'percent';

export interface CalculatorState {
  display: string;
  storedValue: number | null;
  pendingOperator: CalculatorOperator | null;
  resetOnNextDigit: boolean;
  error: boolean;
}

export const INITIAL_CALCULATOR_STATE: CalculatorState = {
  display: '0',
  storedValue: null,
  pendingOperator: null,
  resetOnNextDigit: false,
  error: false,
};

function formatNumericResult(value: number): string {
  if (!Number.isFinite(value)) return 'Error';
  const rounded = Math.round(value * 1e10) / 1e10;
  return String(rounded).slice(0, 14);
}

function computeBinary(
  left: number,
  right: number,
  op: CalculatorOperator,
): number | null {
  switch (op) {
    case '+':
      return left + right;
    case '-':
      return left - right;
    case '*':
      return left * right;
    case '/':
      return right === 0 ? null : left / right;
  }
}

export function stepCalculator(
  state: CalculatorState,
  key: CalculatorKey,
): CalculatorState {
  if (key === 'C') {
    return INITIAL_CALCULATOR_STATE;
  }

  if (state.error) {
    if (key >= '0' && key <= '9') {
      return { ...INITIAL_CALCULATOR_STATE, display: key };
    }
    return INITIAL_CALCULATOR_STATE;
  }

  if (key >= '0' && key <= '9') {
    if (state.resetOnNextDigit || state.display === '0') {
      return {
        ...state,
        display: key,
        resetOnNextDigit: false,
      };
    }
    if (state.display.length >= 12) return state;
    return {
      ...state,
      display: state.display + key,
    };
  }

  if (key === '.') {
    if (state.resetOnNextDigit) {
      return {
        ...state,
        display: '0.',
        resetOnNextDigit: false,
      };
    }
    if (state.display.includes('.')) return state;
    return {
      ...state,
      display: `${state.display}.`,
    };
  }

  if (key === 'backspace') {
    if (state.resetOnNextDigit) return state;
    const next = state.display.slice(0, -1);
    return {
      ...state,
      display: next === '' || next === '-' ? '0' : next,
    };
  }

  if (key === 'negate') {
    const val = Number(state.display);
    if (!Number.isFinite(val) || val === 0) return state;
    return {
      ...state,
      display: formatNumericResult(-val),
    };
  }

  if (key === 'percent') {
    const val = Number(state.display);
    if (!Number.isFinite(val)) return state;
    return {
      ...state,
      display: formatNumericResult(val / 100),
      resetOnNextDigit: false,
    };
  }

  const currentVal = Number(state.display);

  if (key === '+' || key === '-' || key === '*' || key === '/') {
    if (
      state.storedValue !== null &&
      state.pendingOperator &&
      !state.resetOnNextDigit
    ) {
      const computed = computeBinary(
        state.storedValue,
        currentVal,
        state.pendingOperator,
      );
      if (computed === null) {
        return {
          ...INITIAL_CALCULATOR_STATE,
          display: 'Error',
          error: true,
        };
      }
      return {
        display: formatNumericResult(computed),
        storedValue: computed,
        pendingOperator: key,
        resetOnNextDigit: true,
        error: false,
      };
    }

    return {
      ...state,
      storedValue: currentVal,
      pendingOperator: key,
      resetOnNextDigit: true,
    };
  }

  if (key === '=') {
    if (state.storedValue === null || !state.pendingOperator) {
      return state;
    }
    const computed = computeBinary(
      state.storedValue,
      currentVal,
      state.pendingOperator,
    );
    if (computed === null) {
      return {
        ...INITIAL_CALCULATOR_STATE,
        display: 'Error',
        error: true,
      };
    }
    return {
      display: formatNumericResult(computed),
      storedValue: null,
      pendingOperator: null,
      resetOnNextDigit: true,
      error: false,
    };
  }

  return state;
}
