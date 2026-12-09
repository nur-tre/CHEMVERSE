import { parseFormula } from './elements.js';

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const lcm = (a, b) => a / gcd(a, b) * b;
const rat = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
const add = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => rat(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => rat(a.n * b.n, a.d * b.d);
const div = (a, b) => rat(a.n * b.d, a.d * b.n);

export const balanceEquation = (input) => {
  const normalized = String(input).replace(/=>/g, '->').replace(/=/g, '->');
  const parts = normalized.split('->');
  if (parts.length !== 2) return null;
  const parseSide = (side) => side.split('+').map((s) => s.trim()).filter(Boolean).map((term) => {
    const atoms = parseFormula(term);
    if (!atoms) throw new Error(`Unknown formula: ${term}`);
    return { term, atoms };
  });
  const left = parseSide(parts[0]);
  const right = parseSide(parts[1]);
  if (!left.length || !right.length) return null;
  const terms = [...left, ...right];
  const elements = [...new Set(terms.flatMap((t) => t.atoms.map((a) => a.symbol)))];
  const n = terms.length;
  const m = elements.length;

  // Matrix A[m][n], reactants +count, products -count
  const A = elements.map((el, i) => terms.map((t, j) => {
    const atom = t.atoms.find((a) => a.symbol === el);
    const sign = j < left.length ? 1 : -1;
    return rat((atom ? atom.count : 0) * sign);
  }));

  // Gaussian eliminate to row-echelon (rational)
  let row = 0;
  const pivots = [];
  for (let col = 0; col < n && row < m; col++) {
    let pivot = row;
    while (pivot < m && A[pivot][col].n === 0) pivot++;
    if (pivot === m) continue;
    [A[row], A[pivot]] = [A[pivot], A[row]];
    const p = A[row][col];
    for (let c = col; c < n; c++) A[row][c] = div(A[row][c], p);
    for (let r = 0; r < m; r++) {
      if (r === row || A[r][col].n === 0) continue;
      const f = A[r][col];
      for (let c = col; c < n; c++) A[r][c] = sub(A[r][c], mul(f, A[row][c]));
    }
    pivots.push(col); row++;
  }

  const free = [...Array(n).keys()].filter((c) => !pivots.includes(c));
  if (free.length !== 1) return null;
  const x = Array(n).fill(rat(0));
  x[free[0]] = rat(1);
  for (let r = pivots.length - 1; r >= 0; r--) {
    const col = pivots[r];
    let sum = rat(0);
    for (let c = col + 1; c < n; c++) sum = add(sum, mul(A[r][c], x[c]));
    x[col] = sub(rat(0), sum);
  }
  let l = 1;
  for (const v of x) l = lcm(l, v.d);
  const coeffs = x.map((v) => (v.n / v.d) * l).map((v) => Math.round(v));
  if (coeffs.some((v) => v <= 0)) return null;
  let g = coeffs.reduce((a, b) => gcd(a, b), coeffs[0]);
  const final = coeffs.map((v) => v / g);

  const format = (list, from, to) => list.slice(from, to).map((t, i) => `${final[from + i] > 1 ? final[from + i] : ''}${t.term}`).join(' + ');
  return {
    coefficients: final,
    left: format(terms, 0, left.length),
    right: format(terms, left.length, n),
    equation: `${format(terms, 0, left.length)} → ${format(terms, left.length, n)}`,
  };
};
