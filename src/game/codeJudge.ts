import type { IdeLanguage, IdeTestCase } from './ideProblemsData';

export type Verdict =
  | 'ACCEPTED'
  | 'WRONG_ANSWER'
  | 'SYNTAX_ERROR'
  | 'RUNTIME_ERROR'
  | 'TIME_LIMIT_EXCEEDED';

export interface TestCaseResult {
  testId: string;
  label: string;
  category: string;
  isHidden: boolean;
  passed: boolean;
  verdict: Verdict;
  expected: string;
  actual: string;
  runtimeMs: number;
  error?: string;
}

export interface JudgeSummary {
  language: IdeLanguage;
  verdict: Verdict;
  passedCount: number;
  totalCount: number;
  totalRuntimeMs: number;
  results: TestCaseResult[];
  errorMessage?: string;
}

const MAX_OPS = 250_000;

interface RuntimeCtx {
  lang: IdeLanguage;
  tokens: string[];
  tokenIdx: number;
  outputs: string[];
  ops: number;
  functions: Map<string, { params: string[]; body: Stmt[] }>;
}

// --- Value helpers ---
type Val = number | boolean | string | Val[] | Set<number | string>;

function toNum(v: Val): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'string') {
    const n = Number(v);
    if (!Number.isFinite(n)) throw new Error(`Cannot convert "${v}" to number.`);
    return n;
  }
  throw new Error('Expected a numeric value.');
}

function toBool(v: Val): boolean {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') return v.length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (v instanceof Set) return v.size > 0;
  return Boolean(v);
}

function toStr(v: Val): string {
  if (typeof v === 'string') return v;
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(v);
  if (Array.isArray(v)) return `[${v.map(toStr).join(', ')}]`;
  return String(v);
}

function checkOps(ctx: RuntimeCtx) {
  ctx.ops++;
  if (ctx.ops > MAX_OPS) {
    throw new TleError('Time Limit Exceeded (loop exceeded 250,000 steps).');
  }
}

class TleError extends Error {
  constructor(msg: string) {
    super(msg);
    this.name = 'TleError';
  }
}

class SyntaxErr extends Error {
  constructor(msg: string) {
    super(msg);
    this.name = 'SyntaxErr';
  }
}

class BreakSignal {}
class ContinueSignal {}
class ReturnSignal {
  value: Val;
  constructor(v: Val) {
    this.value = v;
  }
}

// --- Comment stripping & structural checks ---
function stripCComments(code: string): string {
  let out = '';
  let i = 0;
  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1];
    if (ch === '"' || ch === "'") {
      const q = ch;
      out += ch;
      i++;
      while (i < code.length) {
        out += code[i];
        if (code[i] === '\\' && i + 1 < code.length) {
          out += code[i + 1];
          i += 2;
          continue;
        }
        if (code[i] === q) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === '/' && next === '/') {
      while (i < code.length && code[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < code.length && !(code[i] === '*' && code[i + 1] === '/')) {
        if (code[i] === '\n') out += '\n';
        i++;
      }
      i += 2;
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

function stripPyComments(code: string): string {
  let out = '';
  let i = 0;
  while (i < code.length) {
    const ch = code[i];
    if (ch === '"' || ch === "'") {
      const q = ch;
      out += ch;
      i++;
      while (i < code.length) {
        out += code[i];
        if (code[i] === '\\' && i + 1 < code.length) {
          out += code[i + 1];
          i += 2;
          continue;
        }
        if (code[i] === q) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === '#') {
      while (i < code.length && code[i] !== '\n') i++;
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

function validateBrackets(code: string) {
  const stack: string[] = [];
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  let i = 0;
  while (i < code.length) {
    const ch = code[i];
    if (ch === '"' || ch === "'") {
      const q = ch;
      i++;
      while (i < code.length) {
        if (code[i] === '\\') {
          i += 2;
          continue;
        }
        if (code[i] === q) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
    } else if (ch === ')' || ch === ']' || ch === '}') {
      const last = stack.pop();
      if (last !== pairs[ch]) {
        throw new SyntaxErr(`Unmatched "${ch}" bracket in your code.`);
      }
    }
    i++;
  }
  if (stack.length > 0) {
    throw new SyntaxErr(`Unclosed "${stack[stack.length - 1]}" bracket in your code.`);
  }
}

// --- Expression Tokenizer & Recursive-Descent Evaluator (NO eval!) ---
type Tok = { kind: 'num' | 'str' | 'id' | 'op'; val: string };

function tokenizeExpr(src: string): Tok[] {
  const toks: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const q = ch;
      i++;
      let s = '';
      while (i < src.length && src[i] !== q) {
        if (src[i] === '\\' && i + 1 < src.length) {
          const esc = src[i + 1];
          if (esc === 'n') s += '\n';
          else if (esc === 't') s += '\t';
          else s += esc;
          i += 2;
        } else {
          s += src[i++];
        }
      }
      i++;
      toks.push({ kind: 'str', val: s });
      continue;
    }
    if (/\d/.test(ch)) {
      let num = '';
      while (i < src.length && /[\d.]/.test(src[i])) num += src[i++];
      // Strip C/Java integer suffixes (L, LL, U, ULL, etc.)
      while (i < src.length && /[lLuUfF]/.test(src[i])) i++;
      toks.push({ kind: 'num', val: num });
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let id = '';
      while (i < src.length && /[A-Za-z0-9_]/.test(src[i])) id += src[i++];
      toks.push({ kind: 'id', val: id });
      continue;
    }
    const three = src.slice(i, i + 3);
    if (three === '...') {
      toks.push({ kind: 'op', val: three });
      i += 3;
      continue;
    }
    const two = src.slice(i, i + 2);
    if (
      [
        '==',
        '!=',
        '<=',
        '>=',
        '&&',
        '||',
        '++',
        '--',
        '+=',
        '-=',
        '*=',
        '/=',
        '%=',
        '//',
        '<<',
        '>>',
        '::',
      ].includes(two)
    ) {
      toks.push({ kind: 'op', val: two });
      i += 2;
      continue;
    }
    toks.push({ kind: 'op', val: ch });
    i++;
  }
  return toks;
}

function getVar(env: Map<string, Val>, name: string): Val {
  if (name === 'true' || name === 'True') return true;
  if (name === 'false' || name === 'False') return false;
  if (name === 'null' || name === 'nullptr' || name === 'NULL' || name === 'None') return 0;
  if (env.has(name)) return env.get(name)!;
  throw new Error(`Undefined variable "${name}".`);
}

function evalExpr(rawExpr: string, env: Map<string, Val>, ctx: RuntimeCtx): Val {
  const cleaned = rawExpr.trim();
  if (!cleaned) return 0;

  // Normalize sizeof(...) first, then strip harmless C casts like (int *), (long long), (int), (long)
  const exprStr = cleaned
    .replace(/\bsizeof\s*\([^)]*\)/g, '4')
    .replace(/\(\s*(?:int|long\s+long|long|size_t|unsigned\s+int|double|float)\s*\*?\s*\)/g, '')
    .replace(/\bstd::/g, '');

  const toks = tokenizeExpr(exprStr);
  if (toks.length === 0) return 0;

  let pos = 0;
  const peek = () => toks[pos];
  const consume = () => toks[pos++];

  const matchOp = (op: string) => {
    if (peek()?.kind === 'op' && peek()?.val === op) {
      pos++;
      return true;
    }
    return false;
  };
  const matchId = (id: string) => {
    if (peek()?.kind === 'id' && peek()?.val === id) {
      pos++;
      return true;
    }
    return false;
  };

  const parseTernary = (): Val => {
    const val = parseOr();
    // C-family: cond ? a : b
    if (matchOp('?')) {
      const truth = toBool(val);
      const tVal = parseTernary();
      if (!matchOp(':')) throw new SyntaxErr('Missing ":" in ternary expression.');
      const fVal = parseTernary();
      return truth ? tVal : fVal;
    }
    // Python inline ternary: a if cond else b
    if (ctx.lang === 'python' && matchId('if')) {
      const cond = toBool(parseOr());
      if (!matchId('else')) throw new SyntaxErr('Missing "else" in Python conditional expression.');
      const fVal = parseTernary();
      return cond ? val : fVal;
    }
    return val;
  };

  const parseOr = (): Val => {
    let left = parseAnd();
    while (matchOp('||') || (ctx.lang === 'python' && matchId('or'))) {
      const right = parseAnd();
      left = toBool(left) || toBool(right);
    }
    return left;
  };

  const parseAnd = (): Val => {
    let left = parseNot();
    while (matchOp('&&') || (ctx.lang === 'python' && matchId('and'))) {
      const right = parseNot();
      left = toBool(left) && toBool(right);
    }
    return left;
  };

  const parseNot = (): Val => {
    if (matchOp('!') || (ctx.lang === 'python' && matchId('not'))) {
      return !toBool(parseNot());
    }
    return parseComparison();
  };

  const parseComparison = (): Val => {
    let left = parseAdd();
    const isCmp = () => {
      const t = peek();
      if (!t) return false;
      if (t.kind === 'op' && ['==', '!=', '<', '<=', '>', '>='].includes(t.val)) return true;
      if (ctx.lang === 'python' && t.kind === 'id' && t.val === 'in') return true;
      if (
        ctx.lang === 'python' &&
        t.kind === 'id' &&
        t.val === 'not' &&
        toks[pos + 1]?.kind === 'id' &&
        toks[pos + 1]?.val === 'in'
      ) {
        return true;
      }
      return false;
    };

    if (!isCmp()) return left;

    // Support chained comparisons like Python's `a == b == c`
    let result = true;
    while (isCmp()) {
      let op: string;
      if (peek()?.kind === 'id' && peek()?.val === 'not') {
        pos += 2;
        op = 'not in';
      } else if (peek()?.kind === 'id' && peek()?.val === 'in') {
        pos++;
        op = 'in';
      } else {
        op = consume().val;
      }
      const right = parseAdd();
      let step = false;
      if (op === '==') step = left === right || (typeof left === 'number' && typeof right === 'number' && left === right);
      else if (op === '!=') step = left !== right;
      else if (op === '<') step = toNum(left) < toNum(right);
      else if (op === '<=') step = toNum(left) <= toNum(right);
      else if (op === '>') step = toNum(left) > toNum(right);
      else if (op === '>=') step = toNum(left) >= toNum(right);
      else if (op === 'in') {
        if (right instanceof Set) step = right.has(typeof left === 'string' ? left : toNum(left));
        else if (Array.isArray(right)) step = right.includes(left);
        else step = false;
      } else if (op === 'not in') {
        if (right instanceof Set) step = !right.has(typeof left === 'string' ? left : toNum(left));
        else if (Array.isArray(right)) step = !right.includes(left);
        else step = true;
      }
      result = result && step;
      left = right;
    }
    return result;
  };

  const parseAdd = (): Val => {
    let left = parseMul();
    while (peek()?.kind === 'op' && (peek()!.val === '+' || peek()!.val === '-')) {
      const op = consume().val;
      const right = parseMul();
      if (op === '+') {
        if (Array.isArray(left) && Array.isArray(right)) left = [...left, ...right];
        else if (typeof left === 'string' || typeof right === 'string') left = toStr(left) + toStr(right);
        else left = toNum(left) + toNum(right);
      } else {
        left = toNum(left) - toNum(right);
      }
    }
    return left;
  };

  const parseMul = (): Val => {
    let left = parseUnary();
    while (
      peek()?.kind === 'op' &&
      (peek()!.val === '*' || peek()!.val === '/' || peek()!.val === '//' || peek()!.val === '%')
    ) {
      const op = consume().val;
      const right = parseUnary();
      const l = toNum(left);
      const r = toNum(right);
      if ((op === '/' || op === '//' || op === '%') && r === 0) {
        throw new Error('Division or modulo by zero.');
      }
      if (op === '*') left = l * r;
      else if (op === '//') left = Math.floor(l / r);
      else if (op === '/') left = Math.trunc(l / r);
      else left = l % r;
    }
    return left;
  };

  const parseUnary = (): Val => {
    if (matchOp('-')) return -toNum(parseUnary());
    if (matchOp('+')) return +toNum(parseUnary());
    if (matchOp('&')) {
      // C address-of operator inside scanf / pointer expressions — evaluate target name
      return parseUnary();
    }
    if (matchOp('++')) {
      const t = peek();
      if (t?.kind === 'id') {
        pos++;
        const next = toNum(getVar(env, t.val)) + 1;
        env.set(t.val, next);
        return next;
      }
      return toNum(parseUnary()) + 1;
    }
    if (matchOp('--')) {
      const t = peek();
      if (t?.kind === 'id') {
        pos++;
        const next = toNum(getVar(env, t.val)) - 1;
        env.set(t.val, next);
        return next;
      }
      return toNum(parseUnary()) - 1;
    }
    return parsePostfix();
  };

  const parseArgList = (): string[] => {
    const args: string[] = [];
    if (peek()?.kind === 'op' && peek()?.val === ')') {
      pos++;
      return args;
    }
    let depth = 0;
    let cur = '';
    while (pos < toks.length) {
      const t = toks[pos];
      if (t.kind === 'op' && (t.val === '(' || t.val === '[' || t.val === '{')) depth++;
      else if (t.kind === 'op' && (t.val === ')' || t.val === ']' || t.val === '}')) {
        if (depth === 0 && t.val === ')') {
          if (cur.trim()) args.push(cur.trim());
          pos++;
          return args;
        }
        depth--;
      } else if (t.kind === 'op' && t.val === ',' && depth === 0) {
        args.push(cur.trim());
        cur = '';
        pos++;
        continue;
      }
      cur += (t.kind === 'str' ? JSON.stringify(t.val) : t.val) + ' ';
      pos++;
    }
    throw new SyntaxErr('Unclosed function call parenthesis.');
  };

  const callFunction = (name: string, rawArgs: string[]): Val => {
    if (name === 'scanf') {
      let readCount = 0;
      for (let ai = 1; ai < rawArgs.length; ai++) {
        const arg = rawArgs[ai].replace(/^\s*&\s*/, '').trim();
        if (ctx.tokenIdx >= ctx.tokens.length) break;
        const v = Number(ctx.tokens[ctx.tokenIdx++]);
        const arrMatch = arg.match(/^([A-Za-z_]\w*)\s*\[\s*(.+)\s*\]$/);
        if (arrMatch) {
          const arr = getVar(env, arrMatch[1]);
          const idx = Math.trunc(toNum(evalExpr(arrMatch[2], env, ctx)));
          if (Array.isArray(arr)) {
            arr[idx] = v;
            readCount++;
          }
        } else {
          env.set(arg, v);
          readCount++;
        }
      }
      return readCount;
    }
    if (name === 'nextInt' || name === 'nextLong') {
      if (ctx.tokenIdx >= ctx.tokens.length) throw new Error('Unexpected end of stdin input.');
      return Number(ctx.tokens[ctx.tokenIdx++]);
    }
    if (name === 'hasNextInt' || name === 'hasNextLong') {
      return ctx.tokenIdx < ctx.tokens.length;
    }
    if (name === 'len') {
      const a = evalExpr(rawArgs[0] ?? '', env, ctx);
      if (Array.isArray(a)) return a.length;
      if (typeof a === 'string') return a.length;
      if (a instanceof Set) return a.size;
      throw new Error('len() expects an array, list, set, or string.');
    }
    if (name === 'sum') {
      const a = evalExpr(rawArgs[0] ?? '', env, ctx);
      if (!Array.isArray(a)) throw new Error('sum() expects a list/array.');
      let total = 0;
      for (const item of a) total += toNum(item);
      return total;
    }
    if (name === 'accumulate') {
      // accumulate(vec.begin(), vec.end(), 0LL)
      const first = rawArgs[0] ?? '';
      const baseName = first.replace(/\.\s*begin\s*\(\s*\)/, '').trim();
      const arr = getVar(env, baseName);
      if (!Array.isArray(arr)) throw new Error('accumulate() expects a vector/array.');
      let total = rawArgs[2] ? toNum(evalExpr(rawArgs[2], env, ctx)) : 0;
      for (const item of arr) total += toNum(item);
      return total;
    }
    if (name === 'max') {
      if (rawArgs.length === 1) {
        const a = evalExpr(rawArgs[0], env, ctx);
        if (Array.isArray(a) && a.length > 0) return Math.max(...a.map(toNum));
        return toNum(a);
      }
      return Math.max(...rawArgs.map((x) => toNum(evalExpr(x, env, ctx))));
    }
    if (name === 'min') {
      if (rawArgs.length === 1) {
        const a = evalExpr(rawArgs[0], env, ctx);
        if (Array.isArray(a) && a.length > 0) return Math.min(...a.map(toNum));
        return toNum(a);
      }
      return Math.min(...rawArgs.map((x) => toNum(evalExpr(x, env, ctx))));
    }
    if (name === 'abs') {
      return Math.abs(toNum(evalExpr(rawArgs[0] ?? '0', env, ctx)));
    }
    if (name === 'int' || name === 'parseInt' || name === 'parseLong') {
      return Math.trunc(toNum(evalExpr(rawArgs[0] ?? '0', env, ctx)));
    }
    if (name === 'str') {
      return toStr(evalExpr(rawArgs[0] ?? '', env, ctx));
    }
    if (name === 'list') {
      if (rawArgs.length === 0) return [];
      const arg = rawArgs[0].trim();
      if (arg.startsWith('map')) {
        const inner = arg.match(/map\s*\(\s*int\s*,\s*(.+)\)/);
        if (inner) {
          const val = evalExpr(inner[1], env, ctx);
          if (Array.isArray(val)) return val.map((x) => Math.trunc(toNum(x)));
        }
      }
      const v = evalExpr(arg, env, ctx);
      if (Array.isArray(v)) return [...v];
      if (v instanceof Set) return Array.from(v);
      return [];
    }
    if (name === 'set') {
      if (rawArgs.length === 0) return new Set<number | string>();
      const v = evalExpr(rawArgs[0], env, ctx);
      const s = new Set<number | string>();
      if (Array.isArray(v)) {
        for (const item of v) s.add(typeof item === 'string' ? item : toNum(item));
      }
      return s;
    }
    if (name === 'reversed') {
      const v = evalExpr(rawArgs[0] ?? '[]', env, ctx);
      if (Array.isArray(v)) return [...v].reverse();
      return [];
    }
    if (name === 'range') {
      const nums = rawArgs.map((a) => Math.trunc(toNum(evalExpr(a, env, ctx))));
      let start = 0;
      let stop = 0;
      let step = 1;
      if (nums.length === 1) stop = nums[0];
      else if (nums.length === 2) [start, stop] = nums;
      else if (nums.length >= 3) [start, stop, step] = nums;
      if (step === 0) throw new Error('range() step cannot be zero.');
      const out: number[] = [];
      for (let k = start; step > 0 ? k < stop : k > stop; k += step) {
        checkOps(ctx);
        out.push(k);
      }
      return out;
    }
    if (name === 'sizeof') return 4;
    if (name === 'malloc' || name === 'calloc') {
      const bytes = rawArgs[0] ? toNum(evalExpr(rawArgs[0], env, ctx)) : 0;
      const count = Math.max(0, Math.min(50_000, Math.round(bytes / 4)));
      return new Array<number>(count).fill(0);
    }
    if (name === 'input') {
      if (ctx.tokenIdx >= ctx.tokens.length) return '';
      return ctx.tokens[ctx.tokenIdx++];
    }

    // User-defined function call
    const fn = ctx.functions.get(name);
    if (fn) {
      const localEnv = new Map<string, Val>();
      for (let pi = 0; pi < fn.params.length; pi++) {
        const argVal = rawArgs[pi] !== undefined ? evalExpr(rawArgs[pi], env, ctx) : 0;
        localEnv.set(fn.params[pi], Array.isArray(argVal) ? [...argVal] : argVal);
      }
      try {
        execBlock(fn.body, localEnv, ctx);
      } catch (sig) {
        if (sig instanceof ReturnSignal) return sig.value;
        throw sig;
      }
      return 0;
    }

    throw new Error(`Unsupported or unknown function "${name}()".`);
  };

  const parsePostfix = (): Val => {
    let val: Val;
    const t = peek();
    if (!t) return 0;

    if (t.kind === 'num') {
      pos++;
      val = Number(t.val);
    } else if (t.kind === 'str') {
      pos++;
      val = t.val;
    } else if (t.kind === 'op' && t.val === '(') {
      pos++;
      val = parseTernary();
      if (!matchOp(')')) throw new SyntaxErr('Missing closing ")".');
    } else if (t.kind === 'op' && t.val === '[') {
      pos++;
      const arr: Val[] = [];
      while (peek() && !(peek()!.kind === 'op' && peek()!.val === ']')) {
        arr.push(parseTernary());
        matchOp(',');
      }
      if (!matchOp(']')) throw new SyntaxErr('Missing closing "]".');
      val = arr;
    } else if (t.kind === 'id') {
      const name = consume().val;
      // Handle `new int[n]` or `new HashSet<>()`
      if (name === 'new') {
        const typeTok = consume();
        if (peek()?.kind === 'op' && peek()?.val === '<') {
          while (peek() && peek()!.val !== '>') pos++;
          matchOp('>');
        }
        if (matchOp('[')) {
          const size = Math.max(0, Math.trunc(toNum(parseTernary())));
          if (!matchOp(']')) throw new SyntaxErr('Missing "]".');
          return new Array<number>(size).fill(0);
        }
        if (matchOp('(')) {
          parseArgList();
          if (typeTok?.val.includes('Set')) return new Set<number | string>();
          return [];
        }
        return [];
      }

      // Handle Python `sys.stdin.read().split()`
      if (
        name === 'sys' &&
        peek()?.val === '.' &&
        toks[pos + 1]?.val === 'stdin'
      ) {
        while (pos < toks.length && !(toks[pos].kind === 'id' && toks[pos].val === 'split')) {
          pos++;
        }
        if (peek()?.val === 'split') {
          pos++;
          if (matchOp('(')) parseArgList();
        }
        return [...ctx.tokens];
      }

      // Function call
      if (matchOp('(')) {
        const rawArgs = parseArgList();
        val = callFunction(name, rawArgs);
      } else if (matchOp('++')) {
        const cur = toNum(getVar(env, name));
        env.set(name, cur + 1);
        val = cur;
      } else if (matchOp('--')) {
        const cur = toNum(getVar(env, name));
        env.set(name, cur - 1);
        val = cur;
      } else {
        val = getVar(env, name);
      }
    } else {
      throw new SyntaxErr(`Unexpected token "${t.val}" in expression.`);
    }

    // Handle chained postfix indexing & method calls
    while (pos < toks.length) {
      if (matchOp('[')) {
        // Check for Python slicing: arr[a:b] or arr[::-1]
        let sliceDepth = 0;
        let hasColon = false;
        let probe = pos;
        while (probe < toks.length) {
          const pt = toks[probe];
          if (pt.kind === 'op' && pt.val === '[') sliceDepth++;
          else if (pt.kind === 'op' && pt.val === ']') {
            if (sliceDepth === 0) break;
            sliceDepth--;
          } else if (pt.kind === 'op' && pt.val === ':' && sliceDepth === 0) {
            hasColon = true;
            break;
          }
          probe++;
        }
        if (hasColon && Array.isArray(val)) {
          const parts: string[] = [''];
          let d = 0;
          while (pos < toks.length) {
            const pt = toks[pos];
            if (pt.kind === 'op' && pt.val === '[') d++;
            else if (pt.kind === 'op' && pt.val === ']') {
              if (d === 0) {
                pos++;
                break;
              }
              d--;
            } else if (pt.kind === 'op' && pt.val === ':' && d === 0) {
              parts.push('');
              pos++;
              continue;
            }
            parts[parts.length - 1] += pt.val + ' ';
            pos++;
          }
          const len = val.length;
          const step = parts[2]?.trim() ? Math.trunc(toNum(evalExpr(parts[2], env, ctx))) : 1;
          if (step === -1 && !parts[0].trim() && !parts[1].trim()) {
            val = [...val].reverse();
          } else {
            const start = parts[0]?.trim()
              ? Math.trunc(toNum(evalExpr(parts[0], env, ctx)))
              : step > 0
              ? 0
              : len - 1;
            const end = parts[1]?.trim()
              ? Math.trunc(toNum(evalExpr(parts[1], env, ctx)))
              : step > 0
              ? len
              : -1;
            const s = start < 0 ? Math.max(0, len + start) : start;
            const e = end < 0 ? len + end : end;
            val = val.slice(s, e);
          }
          continue;
        }

        const idx = Math.trunc(toNum(parseTernary()));
        if (!matchOp(']')) throw new SyntaxErr('Missing closing "]" in array access.');
        if (!Array.isArray(val)) throw new Error('Attempted to index a non-array value.');
        const actualIdx = idx < 0 && ctx.lang === 'python' ? val.length + idx : idx;
        if (actualIdx < 0 || actualIdx >= val.length) {
          throw new Error(`Array index ${idx} out of bounds (length ${val.length}).`);
        }
        val = val[actualIdx];
        continue;
      }

      if (matchOp('.')) {
        const member = consume()?.val;
        if (!member) throw new SyntaxErr('Expected member name after ".".');
        if (matchOp('(')) {
          const rawArgs = parseArgList();
          if (member === 'nextInt' || member === 'nextLong') {
            if (ctx.tokenIdx >= ctx.tokens.length) throw new Error('Unexpected end of stdin input.');
            val = Number(ctx.tokens[ctx.tokenIdx++]);
          } else if (member === 'hasNextInt' || member === 'hasNextLong') {
            val = ctx.tokenIdx < ctx.tokens.length;
          } else if (member === 'size' || member === 'length') {
            val = Array.isArray(val) ? val.length : val instanceof Set ? val.size : 0;
          } else if (member === 'empty' || member === 'isEmpty') {
            val = Array.isArray(val) ? val.length === 0 : val instanceof Set ? val.size === 0 : true;
          } else if ((member === 'append' || member === 'push_back' || member === 'add') && Array.isArray(val)) {
            val.push(evalExpr(rawArgs[0] ?? '0', env, ctx));
            val = 0;
          } else if ((member === 'add' || member === 'insert') && val instanceof Set) {
            const x = evalExpr(rawArgs[0] ?? '0', env, ctx);
            val.add(typeof x === 'string' ? x : toNum(x));
            val = 0;
          } else if ((member === 'contains' || member === 'count') && val instanceof Set) {
            const x = evalExpr(rawArgs[0] ?? '0', env, ctx);
            const has = val.has(typeof x === 'string' ? x : toNum(x));
            val = member === 'count' ? (has ? 1 : 0) : has;
          } else if (member === 'pop' && Array.isArray(val)) {
            if (rawArgs.length === 0) val = val.pop() ?? 0;
            else {
              const pi = Math.trunc(toNum(evalExpr(rawArgs[0], env, ctx)));
              val = val.splice(pi, 1)[0] ?? 0;
            }
          } else if (member === 'pop_back' && Array.isArray(val)) {
            val.pop();
            val = 0;
          } else if (member === 'back' && Array.isArray(val)) {
            val = val[val.length - 1] ?? 0;
          } else if (member === 'front' && Array.isArray(val)) {
            val = val[0] ?? 0;
          } else if (member === 'get' && Array.isArray(val)) {
            val = val[Math.trunc(toNum(evalExpr(rawArgs[0] ?? '0', env, ctx)))];
          } else if (member === 'split') {
            val = [...ctx.tokens];
          } else if (member === 'max' || member === 'min') {
            const nums = rawArgs.map((a) => toNum(evalExpr(a, env, ctx)));
            val = member === 'max' ? Math.max(...nums) : Math.min(...nums);
          } else if (member === 'close') {
            val = 0;
          } else {
            val = 0;
          }
        } else if (member === 'length' && Array.isArray(val)) {
          val = val.length;
        } else {
          val = 0;
        }
        continue;
      }
      break;
    }

    return val;
  };

  return parseTernary();
}

// --- Statement AST ---
type Stmt =
  | { type: 'expr'; code: string }
  | { type: 'var'; decl: string }
  | { type: 'return'; expr: string }
  | { type: 'break' }
  | { type: 'continue' }
  | { type: 'print'; exprs: string[] }
  | { type: 'cin'; vars: string[] }
  | { type: 'if'; branches: { cond: string; body: Stmt[] }[]; elseBody: Stmt[] }
  | { type: 'while'; cond: string; body: Stmt[] }
  | { type: 'forC'; init: string; cond: string; update: string; body: Stmt[] }
  | { type: 'forPy'; varName: string; iterExpr: string; body: Stmt[] };

// --- Assignment helper ---
function execAssign(stmt: string, env: Map<string, Val>, ctx: RuntimeCtx): boolean {
  const m = stmt.match(
    /^([A-Za-z_]\w*(?:\s*\[[^\]]+\])?)\s*(\+=|-=|\*=|\/=|%=|=)\s*(.+)$/
  );
  if (!m) return false;
  const lhs = m[1].trim();
  const op = m[2];
  const rhsStr = m[3].trim();
  if (op === '=' && rhsStr.startsWith('=')) return false;

  const rhs = evalExpr(rhsStr, env, ctx);
  const arrM = lhs.match(/^([A-Za-z_]\w*)\s*\[(.+)\]$/);
  if (arrM) {
    const arr = getVar(env, arrM[1]);
    const idx = Math.trunc(toNum(evalExpr(arrM[2], env, ctx)));
    if (!Array.isArray(arr)) throw new Error(`"${arrM[1]}" is not an array.`);
    if (op === '=') arr[idx] = rhs;
    else {
      const cur = toNum(arr[idx] ?? 0);
      const r = toNum(rhs);
      arr[idx] =
        op === '+=' ? cur + r : op === '-=' ? cur - r : op === '*=' ? cur * r : op === '/=' ? Math.trunc(cur / r) : cur % r;
    }
    return true;
  }

  if (op === '=') {
    env.set(lhs, rhs);
  } else {
    const cur = toNum(env.has(lhs) ? env.get(lhs)! : 0);
    const r = toNum(rhs);
    env.set(
      lhs,
      op === '+=' ? cur + r : op === '-=' ? cur - r : op === '*=' ? cur * r : op === '/=' ? Math.trunc(cur / r) : cur % r
    );
  }
  return true;
}

// --- C-family Parser (Java, C, C++) ---
function splitTopLevel(str: string, sep: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  let inStr: string | null = null;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (inStr) {
      cur += ch;
      if (ch === '\\' && i + 1 < str.length) cur += str[++i];
      else if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = ch;
      cur += ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth--;
    if (depth === 0 && str.slice(i, i + sep.length) === sep) {
      parts.push(cur.trim());
      cur = '';
      i += sep.length - 1;
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function findMatching(src: string, openIdx: number, openCh: string, closeCh: string): number {
  let depth = 0;
  let inStr: string | null = null;
  for (let i = openIdx; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      if (ch === '\\') i++;
      else if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = ch;
      continue;
    }
    if (ch === openCh) depth++;
    else if (ch === closeCh) {
      depth--;
      if (depth === 0) return i;
    }
  }
  throw new SyntaxErr(`Unclosed "${openCh}" block.`);
}

function parseCStmts(src: string): Stmt[] {
  const stmts: Stmt[] = [];
  let i = 0;
  const skipWs = () => {
    while (i < src.length && /\s/.test(src[i])) i++;
  };

  const readSingleStmt = (): Stmt[] => {
    skipWs();
    if (i >= src.length) return [];
    if (src[i] === '{') {
      const end = findMatching(src, i, '{', '}');
      const inner = parseCStmts(src.slice(i + 1, end));
      i = end + 1;
      return inner;
    }
    return parseOne();
  };

  const parseOne = (): Stmt[] => {
    skipWs();
    if (i >= src.length) return [];
    if (src[i] === ';') {
      i++;
      return [];
    }

    // if (...) { ... } else if (...) { ... } else { ... }
    if (/^if\s*\(/.test(src.slice(i))) {
      const branches: { cond: string; body: Stmt[] }[] = [];
      let elseBody: Stmt[] = [];
      while (true) {
        skipWs();
        if (/^if\s*\(/.test(src.slice(i))) {
          const pOpen = src.indexOf('(', i);
          const pClose = findMatching(src, pOpen, '(', ')');
          const cond = src.slice(pOpen + 1, pClose).trim();
          i = pClose + 1;
          const body = readSingleStmt();
          branches.push({ cond, body });
          skipWs();
          if (/^else\b/.test(src.slice(i))) {
            i += 4;
            skipWs();
            if (/^if\s*\(/.test(src.slice(i))) continue;
            elseBody = readSingleStmt();
          }
          break;
        }
        break;
      }
      return [{ type: 'if', branches, elseBody }];
    }

    if (/^while\s*\(/.test(src.slice(i))) {
      const pOpen = src.indexOf('(', i);
      const pClose = findMatching(src, pOpen, '(', ')');
      const cond = src.slice(pOpen + 1, pClose).trim();
      i = pClose + 1;
      const body = readSingleStmt();
      return [{ type: 'while', cond, body }];
    }

    if (/^for\s*\(/.test(src.slice(i))) {
      const pOpen = src.indexOf('(', i);
      const pClose = findMatching(src, pOpen, '(', ')');
      const header = src.slice(pOpen + 1, pClose).trim();
      const parts = splitTopLevel(header, ';');
      i = pClose + 1;
      const body = readSingleStmt();
      return [
        {
          type: 'forC',
          init: parts[0] ?? '',
          cond: parts[1] ?? 'true',
          update: parts[2] ?? '',
          body,
        },
      ];
    }

    // Read until top-level semicolon
    let start = i;
    let inStr: string | null = null;
    while (i < src.length) {
      const ch = src[i];
      if (inStr) {
        if (ch === '\\') i++;
        else if (ch === inStr) inStr = null;
      } else {
        if (ch === '"' || ch === "'") inStr = ch;
        else if (ch === ';') break;
      }
      i++;
    }
    const raw = src.slice(start, i).trim();
    if (src[i] === ';') i++;
    if (!raw) return [];

    // Handle Java `Scanner <name> = ...` by recording a marker object in env
    const scannerDecl = raw.match(/^Scanner\s+([A-Za-z_]\w*)\b/);
    if (scannerDecl) {
      return [{ type: 'var', decl: `scanner ${scannerDecl[1]}` }];
    }
    // Harmless boilerplate
    if (
      /^(import |#include|using namespace|ios::sync_with_stdio|cin\.tie|free\s*\()/.test(raw)
    ) {
      return [];
    }
    if (/^[A-Za-z_]\w*\.close\s*\(\s*\)$/.test(raw)) {
      return [];
    }
    if (raw === 'break') return [{ type: 'break' }];
    if (raw === 'continue') return [{ type: 'continue' }];
    if (raw.startsWith('return')) {
      return [{ type: 'return', expr: raw.slice(6).trim() }];
    }
    if (/^System\.out\.print(ln)?\s*\(/.test(raw)) {
      const pOpen = raw.indexOf('(');
      const pClose = findMatching(raw, pOpen, '(', ')');
      const inside = raw.slice(pOpen + 1, pClose).trim();
      return [{ type: 'print', exprs: inside ? [inside] : [''] }];
    }
    if (/^printf\s*\(/.test(raw)) {
      const pOpen = raw.indexOf('(');
      const pClose = findMatching(raw, pOpen, '(', ')');
      const args = splitTopLevel(raw.slice(pOpen + 1, pClose), ',');
      if (args.length <= 1) {
        const fmt = args[0]?.trim() ?? '';
        const cleaned = fmt.replace(/^"|"$/g, '').replace(/\\n/g, '');
        return [{ type: 'print', exprs: [JSON.stringify(cleaned)] }];
      }
      return [{ type: 'print', exprs: args.slice(1) }];
    }
    if (/^cout\s*<</.test(raw)) {
      const parts = splitTopLevel(raw.replace(/^cout\s*<</, ''), '<<')
        .map((p) => p.trim())
        .filter((p) => p && p !== 'endl' && p !== '"\\n"' && p !== "'\\n'");
      return [{ type: 'print', exprs: parts }];
    }
    if (/^cin\s*>>/.test(raw)) {
      const vars = splitTopLevel(raw.replace(/^cin\s*>>/, ''), '>>').map((p) => p.trim()).filter(Boolean);
      return [{ type: 'cin', vars }];
    }
    if (
      /^(?:const\s+|final\s+)?(?:unsigned\s+|long\s+long|long|int|double|float|boolean|bool|auto|var|vector\s*<[^>]+>|unordered_set\s*<[^>]+>|set\s*<[^>]+>|HashSet\s*<[^>]+>|ArrayList\s*<[^>]+>|List\s*<[^>]+>)\s*(?:\[\s*\])?\s*\*?\s*[A-Za-z_]/.test(
        raw
      )
    ) {
      return [{ type: 'var', decl: raw }];
    }
    return [{ type: 'expr', code: raw }];
  };

  while (i < src.length) {
    skipWs();
    if (i >= src.length) break;
    stmts.push(...parseOne());
  }
  return stmts;
}

function execCVarDecl(decl: string, env: Map<string, Val>, ctx: RuntimeCtx) {
  if (decl.startsWith('scanner ')) {
    const varName = decl.slice(8).trim();
    env.set(varName, '__SCANNER__');
    return;
  }
  // Handle vector<int> stack1(n1);
  const vecMatch = decl.match(/^vector\s*<[^>]+>\s*([A-Za-z_]\w*)\s*\(\s*([^)]+)\s*\)$/);
  if (vecMatch) {
    const args = splitTopLevel(vecMatch[2], ',');
    const size = Math.max(0, Math.trunc(toNum(evalExpr(args[0], env, ctx))));
    const fill = args[1] ? toNum(evalExpr(args[1], env, ctx)) : 0;
    env.set(vecMatch[1], new Array<number>(size).fill(fill));
    return;
  }
  // Handle empty vector / set declaration: vector<int> a; or HashSet<Long> s = new HashSet<>();
  const setNoInit = decl.match(/^(?:unordered_set|set|HashSet)\s*<[^>]+>\s*([A-Za-z_]\w*)$/);
  if (setNoInit) {
    env.set(setNoInit[1], new Set<number | string>());
    return;
  }
  const vecNoInit = decl.match(/^(?:vector|ArrayList|List)\s*<[^>]+>\s*([A-Za-z_]\w*)$/);
  if (vecNoInit) {
    env.set(vecNoInit[1], []);
    return;
  }
  // Handle C VLA: int stack1[n1];
  const vlaMatch = decl.match(/^(?:long\s+long|long|int)\s+([A-Za-z_]\w*)\s*\[\s*([^\]]+)\s*\]$/);
  if (vlaMatch) {
    const size = Math.max(0, Math.trunc(toNum(evalExpr(vlaMatch[2], env, ctx))));
    env.set(vlaMatch[1], new Array<number>(size).fill(0));
    return;
  }

  // Strip type prefix
  const body = decl
    .replace(
      /^(?:const\s+|final\s+)?(?:unsigned\s+|long\s+long|long|int|double|float|boolean|bool|auto|var|vector\s*<[^>]+>|unordered_set\s*<[^>]+>|set\s*<[^>]+>|HashSet\s*<[^>]+>|ArrayList\s*<[^>]+>|List\s*<[^>]+>)\s*(?:\[\s*\])?\s*\*?\s*/,
      ''
    )
    .trim();

  const items = splitTopLevel(body, ',');
  for (const item of items) {
    const eqIdx = item.indexOf('=');
    if (eqIdx === -1) {
      const varName = item.replace(/^\*/, '').trim();
      if (varName) env.set(varName, 0);
    } else {
      const lhs = item.slice(0, eqIdx).replace(/^\*/, '').trim();
      const rhs = item.slice(eqIdx + 1).trim();
      // Handle C/Java array literal {1, 2, 3}
      if (rhs.startsWith('{') && rhs.endsWith('}')) {
        const elems = splitTopLevel(rhs.slice(1, -1), ',').map((e) => evalExpr(e, env, ctx));
        env.set(lhs, elems);
      } else {
        env.set(lhs, evalExpr(rhs, env, ctx));
      }
    }
  }
}

// --- Python Indentation AST Parser ---
function parsePyStmts(lines: string[], startIdx = 0, baseIndent = 0): { stmts: Stmt[]; nextIdx: number } {
  const stmts: Stmt[] = [];
  let i = startIdx;

  while (i < lines.length) {
    const rawLine = lines[i];
    if (!rawLine.trim()) {
      i++;
      continue;
    }
    const indent = rawLine.match(/^ */)?.[0].length ?? 0;
    if (indent < baseIndent) break;

    const line = rawLine.trim();
    if (line.startsWith('import ') || line.startsWith('from ')) {
      i++;
      continue;
    }

    // Handle def fn(args):
    if (line.startsWith('def ') && line.endsWith(':')) {
      i++;
      const childIndent = findNextIndent(lines, i, indent + 1);
      const bodyRes = parsePyStmts(lines, i, childIndent);
      i = bodyRes.nextIdx;
      continue;
    }

    // Handle if __name__ == "__main__":
    if (/^if\s+__name__\s*==/.test(line) && line.endsWith(':')) {
      i++;
      const childIndent = findNextIndent(lines, i, indent + 1);
      const bodyRes = parsePyStmts(lines, i, childIndent);
      stmts.push(...bodyRes.stmts);
      i = bodyRes.nextIdx;
      continue;
    }

    if (line.startsWith('if ') && line.endsWith(':')) {
      const branches: { cond: string; body: Stmt[] }[] = [];
      let elseBody: Stmt[] = [];
      const cond = line.slice(3, -1).trim();
      i++;
      const childIndent = findNextIndent(lines, i, indent + 1);
      const bodyRes = parsePyStmts(lines, i, childIndent);
      branches.push({ cond, body: bodyRes.stmts });
      i = bodyRes.nextIdx;

      while (i < lines.length) {
        if (!lines[i].trim()) {
          i++;
          continue;
        }
        const nextInd = lines[i].match(/^ */)?.[0].length ?? 0;
        const nextTrim = lines[i].trim();
        if (nextInd === indent && nextTrim.startsWith('elif ') && nextTrim.endsWith(':')) {
          const eCond = nextTrim.slice(5, -1).trim();
          i++;
          const cInd = findNextIndent(lines, i, indent + 1);
          const eRes = parsePyStmts(lines, i, cInd);
          branches.push({ cond: eCond, body: eRes.stmts });
          i = eRes.nextIdx;
        } else if (nextInd === indent && nextTrim === 'else:') {
          i++;
          const cInd = findNextIndent(lines, i, indent + 1);
          const eRes = parsePyStmts(lines, i, cInd);
          elseBody = eRes.stmts;
          i = eRes.nextIdx;
          break;
        } else {
          break;
        }
      }
      stmts.push({ type: 'if', branches, elseBody });
      continue;
    }

    if (line.startsWith('while ') && line.endsWith(':')) {
      const cond = line.slice(6, -1).trim();
      i++;
      const childIndent = findNextIndent(lines, i, indent + 1);
      const bodyRes = parsePyStmts(lines, i, childIndent);
      stmts.push({ type: 'while', cond, body: bodyRes.stmts });
      i = bodyRes.nextIdx;
      continue;
    }

    const forPyMatch = line.match(/^for\s+([A-Za-z_]\w*)\s+in\s+(.+):$/);
    if (forPyMatch) {
      i++;
      const childIndent = findNextIndent(lines, i, indent + 1);
      const bodyRes = parsePyStmts(lines, i, childIndent);
      stmts.push({
        type: 'forPy',
        varName: forPyMatch[1],
        iterExpr: forPyMatch[2].trim(),
        body: bodyRes.stmts,
      });
      i = bodyRes.nextIdx;
      continue;
    }

    // Handle semicolon-separated inline Python statements (e.g. `n1 = data[idx]; idx += 1`)
    const subLines = splitTopLevel(line, ';');
    for (const sub of subLines) {
      if (!sub) continue;
      if (sub === 'pass') continue;
      if (sub === 'break') stmts.push({ type: 'break' });
      else if (sub === 'continue') stmts.push({ type: 'continue' });
      else if (sub.startsWith('return')) {
        stmts.push({ type: 'return', expr: sub.slice(6).trim() });
      } else if (/^print\s*\(/.test(sub)) {
        const pOpen = sub.indexOf('(');
        const pClose = findMatching(sub, pOpen, '(', ')');
        const inside = sub.slice(pOpen + 1, pClose).trim();
        stmts.push({ type: 'print', exprs: inside ? splitTopLevel(inside, ',') : [''] });
      } else {
        stmts.push({ type: 'expr', code: sub });
      }
    }
    i++;
  }

  return { stmts, nextIdx: i };
}

function findNextIndent(lines: string[], startIdx: number, fallback: number): number {
  for (let i = startIdx; i < lines.length; i++) {
    if (lines[i].trim()) {
      return lines[i].match(/^ */)?.[0].length ?? fallback;
    }
  }
  return fallback;
}

function extractPyFunctions(lines: string[], ctx: RuntimeCtx) {
  let i = 0;
  while (i < lines.length) {
    const raw = lines[i];
    const m = raw.match(/^( *)def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*:\s*$/);
    if (m) {
      const defIndent = m[1].length;
      const fnName = m[2];
      const params = m[3]
        .split(',')
        .map((p) => p.trim().split(':')[0].trim())
        .filter(Boolean);
      const childIndent = findNextIndent(lines, i + 1, defIndent + 4);
      const bodyRes = parsePyStmts(lines, i + 1, childIndent);
      ctx.functions.set(fnName, { params, body: bodyRes.stmts });
      i = bodyRes.nextIdx;
    } else {
      i++;
    }
  }
}

// --- Execution Engine ---
function execBlock(stmts: Stmt[], env: Map<string, Val>, ctx: RuntimeCtx) {
  for (const s of stmts) {
    checkOps(ctx);
    switch (s.type) {
      case 'var':
        execCVarDecl(s.decl, env, ctx);
        break;
      case 'expr': {
        // Handle Python tuple unpacking: a, b, c = 0, 0, 0
        if (ctx.lang === 'python') {
          const eqPos = s.code.indexOf('=');
          if (eqPos > 0 && s.code[eqPos + 1] !== '=' && s.code[eqPos - 1] !== '!' && s.code[eqPos - 1] !== '<' && s.code[eqPos - 1] !== '>') {
            const lhs = s.code.slice(0, eqPos).trim();
            const rhs = s.code.slice(eqPos + 1).trim();
            if (lhs.includes(',') && !lhs.includes('[')) {
              const names = lhs.split(',').map((n) => n.trim());
              const vals = splitTopLevel(rhs, ',').map((e) => evalExpr(e, env, ctx));
              names.forEach((n, idx) => env.set(n, vals[idx] ?? 0));
              break;
            }
          }
        }
        if (!execAssign(s.code, env, ctx)) {
          evalExpr(s.code, env, ctx);
        }
        break;
      }
      case 'cin': {
        for (const target of s.vars) {
          if (ctx.tokenIdx >= ctx.tokens.length) throw new Error('Unexpected end of stdin input.');
          const v = Number(ctx.tokens[ctx.tokenIdx++]);
          const arrM = target.match(/^([A-Za-z_]\w*)\s*\[(.+)\]$/);
          if (arrM) {
            const arr = getVar(env, arrM[1]);
            const idx = Math.trunc(toNum(evalExpr(arrM[2], env, ctx)));
            if (Array.isArray(arr)) arr[idx] = v;
          } else {
            env.set(target, v);
          }
        }
        break;
      }
      case 'print': {
        const line = s.exprs.map((e) => toStr(evalExpr(e, env, ctx))).join(ctx.lang === 'python' ? ' ' : '');
        ctx.outputs.push(line);
        break;
      }
      case 'break':
        throw new BreakSignal();
      case 'continue':
        throw new ContinueSignal();
      case 'return':
        throw new ReturnSignal(s.expr ? evalExpr(s.expr, env, ctx) : 0);
      case 'if': {
        let matched = false;
        for (const br of s.branches) {
          if (toBool(evalExpr(br.cond, env, ctx))) {
            execBlock(br.body, env, ctx);
            matched = true;
            break;
          }
        }
        if (!matched && s.elseBody.length > 0) {
          execBlock(s.elseBody, env, ctx);
        }
        break;
      }
      case 'while': {
        while (toBool(evalExpr(s.cond, env, ctx))) {
          checkOps(ctx);
          try {
            execBlock(s.body, env, ctx);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        break;
      }
      case 'forC': {
        if (s.init) {
          if (
            /^(?:int|long\s+long|long|size_t|auto|var)\s+/.test(s.init)
          ) {
            execCVarDecl(s.init, env, ctx);
          } else if (!execAssign(s.init, env, ctx)) {
            evalExpr(s.init, env, ctx);
          }
        }
        while (!s.cond || toBool(evalExpr(s.cond, env, ctx))) {
          checkOps(ctx);
          try {
            execBlock(s.body, env, ctx);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) {
              if (s.update) {
                if (!execAssign(s.update, env, ctx)) evalExpr(s.update, env, ctx);
              }
              continue;
            }
            throw sig;
          }
          if (s.update) {
            if (!execAssign(s.update, env, ctx)) evalExpr(s.update, env, ctx);
          }
        }
        break;
      }
      case 'forPy': {
        const iterable = evalExpr(s.iterExpr, env, ctx);
        if (!Array.isArray(iterable)) throw new Error('Python for-loop requires an iterable sequence.');
        for (const item of iterable) {
          checkOps(ctx);
          env.set(s.varName, item);
          try {
            execBlock(s.body, env, ctx);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        break;
      }
    }
  }
}

// --- Entry Point Extraction ---
function extractMainBody(cleanCode: string): string {
  const mainMatch = cleanCode.match(/\bmain\s*\([^)]*\)\s*\{/);
  if (mainMatch && mainMatch.index !== undefined) {
    const braceStart = cleanCode.indexOf('{', mainMatch.index);
    const braceEnd = findMatching(cleanCode, braceStart, '{', '}');
    return cleanCode.slice(braceStart + 1, braceEnd);
  }
  return cleanCode;
}

function executeSingle(
  language: IdeLanguage,
  code: string,
  stdin: string
): { output: string; runtimeMs: number; verdict?: Verdict; error?: string } {
  const start = performance.now();
  const tokens = stdin.trim().split(/\s+/).filter(Boolean);
  const ctx: RuntimeCtx = {
    lang: language,
    tokens,
    tokenIdx: 0,
    outputs: [],
    ops: 0,
    functions: new Map(),
  };

  try {
    if (!code.trim()) {
      throw new SyntaxErr('Code editor is empty. Write your solution or load a template.');
    }

    if (language === 'python') {
      const stripped = stripPyComments(code);
      validateBrackets(stripped);
      const lines = stripped.split(/\r?\n/);
      extractPyFunctions(lines, ctx);
      const parsed = parsePyStmts(lines, 0, 0);
      const env = new Map<string, Val>();
      try {
        execBlock(parsed.stmts, env, ctx);
      } catch (sig) {
        if (!(sig instanceof ReturnSignal)) throw sig;
      }
    } else {
      const stripped = stripCComments(code);
      validateBrackets(stripped);
      const mainBody = extractMainBody(stripped);
      const stmts = parseCStmts(mainBody);
      const env = new Map<string, Val>();
      try {
        execBlock(stmts, env, ctx);
      } catch (sig) {
        if (!(sig instanceof ReturnSignal)) throw sig;
      }
    }

    const runtimeMs = Math.max(0.1, Number((performance.now() - start).toFixed(2)));
    return { output: ctx.outputs.join('\n').trim(), runtimeMs };
  } catch (err) {
    const runtimeMs = Math.max(0.1, Number((performance.now() - start).toFixed(2)));
    if (err instanceof TleError) {
      return { output: '', runtimeMs, verdict: 'TIME_LIMIT_EXCEEDED', error: err.message };
    }
    if (err instanceof SyntaxErr) {
      return { output: '', runtimeMs, verdict: 'SYNTAX_ERROR', error: err.message };
    }
    return {
      output: '',
      runtimeMs,
      verdict: 'RUNTIME_ERROR',
      error: err instanceof Error ? err.message : 'Runtime error while executing code.',
    };
  }
}

export function runAgainstTestCases(
  language: IdeLanguage,
  code: string,
  cases: IdeTestCase[]
): JudgeSummary {
  const results: TestCaseResult[] = [];
  let totalRuntimeMs = 0;
  let passedCount = 0;
  let overallVerdict: Verdict = 'ACCEPTED';
  let firstError: string | undefined;

  for (const tc of cases) {
    const expected = String(tc.expectedOutput);
    const exec = executeSingle(language, code, tc.stdin);
    totalRuntimeMs += exec.runtimeMs;

    if (exec.verdict) {
      if (overallVerdict === 'ACCEPTED') {
        overallVerdict = exec.verdict;
        firstError = exec.error;
      }
      results.push({
        testId: tc.id,
        label: tc.label,
        category: tc.category,
        isHidden: tc.isHidden,
        passed: false,
        verdict: exec.verdict,
        expected,
        actual: exec.output,
        runtimeMs: exec.runtimeMs,
        error: exec.error,
      });
      // Stop early on syntax errors so we don't spam 12 identical parse errors
      if (exec.verdict === 'SYNTAX_ERROR') break;
      continue;
    }

    const passed = exec.output === expected;
    if (passed) {
      passedCount++;
    } else if (overallVerdict === 'ACCEPTED') {
      overallVerdict = 'WRONG_ANSWER';
    }

    results.push({
      testId: tc.id,
      label: tc.label,
      category: tc.category,
      isHidden: tc.isHidden,
      passed,
      verdict: passed ? 'ACCEPTED' : 'WRONG_ANSWER',
      expected,
      actual: exec.output || '(no output)',
      runtimeMs: exec.runtimeMs,
    });
  }

  return {
    language,
    verdict: overallVerdict,
    passedCount,
    totalCount: cases.length,
    totalRuntimeMs: Number(totalRuntimeMs.toFixed(2)),
    results,
    errorMessage: firstError,
  };
}

export function runCustomStdin(
  language: IdeLanguage,
  code: string,
  stdin: string,
  expectedOptimal: number
): TestCaseResult {
  const exec = executeSingle(language, code, stdin);
  const expected = String(expectedOptimal);
  if (exec.verdict) {
    return {
      testId: 'CUSTOM',
      label: 'Custom Input',
      category: 'User Stdin',
      isHidden: false,
      passed: false,
      verdict: exec.verdict,
      expected,
      actual: exec.output,
      runtimeMs: exec.runtimeMs,
      error: exec.error,
    };
  }
  const passed = exec.output === expected;
  return {
    testId: 'CUSTOM',
    label: 'Custom Input',
    category: 'User Stdin',
    isHidden: false,
    passed,
    verdict: passed ? 'ACCEPTED' : 'WRONG_ANSWER',
    expected,
    actual: exec.output || '(no output)',
    runtimeMs: exec.runtimeMs,
  };
}
