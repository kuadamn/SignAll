export type Token = string;

export function compressConsecutive(tokens: Token[]): Token[] {
  const out: Token[] = [];
  let prev = '';
  for (const t of tokens) {
    if (!t) continue;
    if (t !== prev) out.push(t);
    prev = t;
  }
  return out;
}

// Classic DTW for symbolic sequences with 0/1 cost (match/mismatch)
export function dtwDistance(a: Token[], b: Token[]): number {
  const n = a.length;
  const m = b.length;
  if (n === 0 && m === 0) return 0;
  if (n === 0 || m === 0) return Math.max(n, m);

  const dp = new Array(n + 1).fill(0).map(() => new Array(m + 1).fill(Infinity));
  dp[0][0] = 0;
  for (let i = 1; i <= n; i++) dp[i][0] = Infinity;
  for (let j = 1; j <= m; j++) dp[0][j] = Infinity;

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const bestPrev = Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      dp[i][j] = cost + bestPrev;
    }
  }
  return dp[n][m];
}

export function similarityScore(a: Token[], b: Token[]): number {
  const ca = compressConsecutive(a);
  const cb = compressConsecutive(b);
  const d = dtwDistance(ca, cb);
  const normalizer = Math.max(ca.length, cb.length) || 1;
  const sim = 1 - d / normalizer; // 1.0 perfect, 0 worst
  return Math.max(0, Math.min(1, sim));
}

export type PhraseTemplate = {
  name: string;
  attempts: Token[][]; // each attempt is a sequence of tokens
  createdAt: number;
};

export function bestMatch(tokens: Token[], templates: PhraseTemplate[]): { name: string; score: number } | null {
  if (templates.length === 0) return null;
  let best = { name: '', score: 0 };
  for (const t of templates) {
    let bestForTemplate = 0;
    for (const attempt of t.attempts) {
      const s = similarityScore(tokens, attempt);
      if (s > bestForTemplate) bestForTemplate = s;
    }
    if (bestForTemplate > best.score) best = { name: t.name, score: bestForTemplate };
  }
  return best.name ? best : null;
}


