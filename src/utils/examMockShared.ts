import type { MistakeEntry, StudySubject } from './learningHubEngine';

export interface DomainMistakeRecord {
  id: string;
  platform: 'sat' | 'cefr' | 'ap' | 'math' | 'science';
  mockId: string;
  mockCode: string;
  domain: string;
  mistakeType: string;
  question: string;
  chosenAnswer: string;
  correctAnswer: string;
  explanation: string;
  createdAt: string;
  reviewed: boolean;
  retryCount: number;
}

export function formatNumberedCode(num: number): string {
  return `#${String(Math.max(1, Math.floor(num))).padStart(4, '0')}`;
}

export function countTextWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function createSyncedMistakePair(params: {
  platform: DomainMistakeRecord['platform'];
  subject: StudySubject;
  mockId: string;
  mockCode: string;
  domain: string;
  mistakeType: string;
  question: string;
  chosenAnswer: string;
  correctAnswer: string;
  explanation: string;
}): { domainRecord: DomainMistakeRecord; globalEntry: MistakeEntry } {
  const createdAt = new Date().toISOString().slice(0, 10);
  const tag = params.platform.toUpperCase();
  const uid = `${params.platform}-mis-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  return {
    domainRecord: {
      id: uid,
      platform: params.platform,
      mockId: params.mockId,
      mockCode: params.mockCode,
      domain: params.domain,
      mistakeType: params.mistakeType,
      question: params.question,
      chosenAnswer: params.chosenAnswer,
      correctAnswer: params.correctAnswer,
      explanation: params.explanation,
      createdAt,
      reviewed: false,
      retryCount: 0,
    },
    globalEntry: {
      id: uid,
      subject: params.subject,
      question: `[${tag} ${params.mockCode} · ${params.domain}] ${params.question}`,
      chosenAnswer: params.chosenAnswer,
      correctAnswer: params.correctAnswer,
      explanation: params.explanation,
      createdAt,
      reviewed: false,
    },
  };
}

/**
 * Safe recursive-descent math expression evaluator (NO eval/Function).
 * Supports +, -, *, /, ^, parentheses, pi, e, sqrt, sin, cos, tan, log (base10), ln, abs, scientific notation (1.5e3).
 */
export function evaluateSafeMathExpression(rawInput: string): number | null {
  const cleaned = rawInput
    .trim()
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/√\(/g, 'sqrt(');

  if (!cleaned || cleaned.length > 160) return null;

  type Token =
    | { type: 'num'; val: number }
    | { type: 'id'; val: string }
    | { type: 'op'; val: string }
    | { type: 'lp' }
    | { type: 'rp' };

  const tokens: Token[] = [];
  let i = 0;

  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    // Number or scientific notation (not plain 'e' constant)
    if (/[0-9.]/.test(ch)) {
      const start = i;
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) i += 1;
      if (
        i < cleaned.length &&
        (cleaned[i] === 'e' || cleaned[i] === 'E') &&
        i + 1 < cleaned.length &&
        /[0-9+-]/.test(cleaned[i + 1])
      ) {
        i += 1;
        if (cleaned[i] === '+' || cleaned[i] === '-') i += 1;
        while (i < cleaned.length && /[0-9]/.test(cleaned[i])) i += 1;
      }
      const num = Number(cleaned.slice(start, i));
      if (!Number.isFinite(num)) return null;
      tokens.push({ type: 'num', val: num });
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      const start = i;
      while (i < cleaned.length && /[a-zA-Z]/.test(cleaned[i])) i += 1;
      const id = cleaned.slice(start, i).toLowerCase();
      if (id === 'pi') {
        tokens.push({ type: 'num', val: Math.PI });
      } else if (id === 'e') {
        tokens.push({ type: 'num', val: Math.E });
      } else {
        tokens.push({ type: 'id', val: id });
      }
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lp' });
      i += 1;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rp' });
      i += 1;
      continue;
    }

    if ('+-*/^'.includes(ch)) {
      tokens.push({ type: 'op', val: ch });
      i += 1;
      continue;
    }

    return null;
  }

  let pos = 0;
  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token | undefined => tokens[pos++];

  function parseExpression(): number | null {
    let left = parseTerm();
    if (left === null) return null;
    while (true) {
      const tok = peek();
      if (tok?.type === 'op' && (tok.val === '+' || tok.val === '-')) {
        consume();
        const right = parseTerm();
        if (right === null) return null;
        left = tok.val === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  function parseTerm(): number | null {
    let left = parsePower();
    if (left === null) return null;
    while (true) {
      const tok = peek();
      if (tok?.type === 'op' && (tok.val === '*' || tok.val === '/')) {
        consume();
        const right = parsePower();
        if (right === null) return null;
        if (tok.val === '/') {
          if (right === 0) return null;
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  function parsePower(): number | null {
    const base = parseUnary();
    if (base === null) return null;
    const tok = peek();
    if (tok?.type === 'op' && tok.val === '^') {
      consume();
      const exp = parsePower();
      if (exp === null) return null;
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number | null {
    const tok = peek();
    if (tok?.type === 'op' && (tok.val === '+' || tok.val === '-')) {
      consume();
      const inner = parseUnary();
      if (inner === null) return null;
      return tok.val === '-' ? -inner : inner;
    }
    return parsePrimary();
  }

  function parsePrimary(): number | null {
    const tok = consume();
    if (!tok) return null;

    if (tok.type === 'num') return tok.val;

    if (tok.type === 'lp') {
      const val = parseExpression();
      if (val === null) return null;
      const close = consume();
      if (close?.type !== 'rp') return null;
      return val;
    }

    if (tok.type === 'id') {
      const next = consume();
      if (next?.type !== 'lp') return null;
      const arg = parseExpression();
      if (arg === null) return null;
      const close = consume();
      if (close?.type !== 'rp') return null;

      switch (tok.val) {
        case 'sqrt':
          return arg < 0 ? null : Math.sqrt(arg);
        case 'sin':
          return Math.sin(arg);
        case 'cos':
          return Math.cos(arg);
        case 'tan':
          return Math.tan(arg);
        case 'log':
          return arg <= 0 ? null : Math.log10(arg);
        case 'ln':
          return arg <= 0 ? null : Math.log(arg);
        case 'abs':
          return Math.abs(arg);
        default:
          return null;
      }
    }

    return null;
  }

  const result = parseExpression();
  if (result === null || pos !== tokens.length || !Number.isFinite(result)) {
    return null;
  }
  return Math.round(result * 1_000_000) / 1_000_000;
}

export function isNumericAnswerMatch(
  userInput: string,
  expectedValue: number | string,
  tolerance = 0.015,
): boolean {
  const userTrim = userInput.trim();
  if (!userTrim) return false;
  const userNum = evaluateSafeMathExpression(userTrim);
  const expectedNum =
    typeof expectedValue === 'number'
      ? expectedValue
      : evaluateSafeMathExpression(String(expectedValue));

  if (userNum !== null && expectedNum !== null) {
    return Math.abs(userNum - expectedNum) <= tolerance;
  }
  return userTrim.toLowerCase().replace(/\s+/g, '') === String(expectedValue).toLowerCase().replace(/\s+/g, '');
}
