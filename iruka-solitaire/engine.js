/* 通信イルカのパズル 其の参 〜ソリティア〜 — game logic (pure, Node-testable)
   TriPeaks rules: a tableau card is playable when nothing covers it and its rank is one above or below the
   waste card (K and A wrap). Draw from the stock when stuck. Clear every tableau card to win.
   Specials: 鍵 (lock: unplayable until the key card is cleared), 結束バンド (hp 2: the first hit cuts the band
   and counts as a play, the second hit clears the card), ワイルド (waste wild: any rank fits).
   Deals are built backwards from a solution (generate), so every stage can be cleared without boosters. */
(function (root) {
'use strict';
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUITS = ['♠', '♥', '♦', '♣'];
// layouts: rows of x positions in half-card units; a card is covered by the cards of the next row at x-1, x, x+1
const LAYOUTS = {
  two:     [[3, 9], [2, 4, 8, 10], [1, 3, 5, 7, 9, 11], [0, 2, 4, 6, 8, 10, 12]],
  tri:     [[2, 8, 14], [1, 3, 7, 9, 13, 15], [0, 2, 4, 6, 8, 10, 12, 14, 16]],
  pyramid: [[5], [4, 6], [3, 5, 7], [2, 4, 6, 8], [1, 3, 5, 7, 9], [0, 2, 4, 6, 8, 10]],
  wall:    [[1, 3, 5, 7, 9, 11, 13], [0, 2, 4, 6, 8, 10, 12, 14], [1, 3, 5, 7, 9, 11, 13]],
  diamond: [[6], [5, 7], [4, 6, 8], [3, 5, 7, 9], [2, 4, 6, 8, 10], [3, 5, 7, 9], [4, 6, 8]],
  bridge:  [[1, 13], [0, 2, 12, 14], [1, 3, 5, 7, 9, 11, 13], [0, 2, 4, 6, 8, 10, 12, 14]],
  valley:  [[0, 14], [1, 13], [0, 2, 12, 14], [1, 3, 5, 7, 9, 11, 13], [0, 2, 4, 6, 8, 10, 12, 14]],
  classic: [[3, 9, 15], [2, 4, 8, 10, 14, 16], [1, 3, 5, 7, 9, 11, 13, 15, 17], [0, 2, 4, 6, 8, 10, 12, 14, 16, 18]],
  castle:  [[3, 11], [2, 4, 10, 12], [1, 3, 5, 9, 11, 13], [0, 2, 4, 6, 8, 10, 12, 14], [1, 3, 5, 7, 9, 11, 13]],
};
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STREAK_CARD = 4, STREAK_WILD = 8; // 1.0.2 (1.0.1: 5 and 10)
const fits = (a, b) => { const d = Math.abs(a - b); return d === 1 || d === 12; };
function buildCards(name) {
  const rows = LAYOUTS[name], cards = [];
  rows.forEach((xs, r) => xs.forEach(x => cards.push({ id: cards.length, row: r, x, coveredBy: [] })));
  for (const c of cards) for (const d of cards) if (d.row === c.row + 1 && Math.abs(d.x - c.x) <= 1) c.coveredBy.push(d.id);
  const width = Math.max(...cards.map(c => c.x)) + 2;
  return { cards, width, rows: rows.length };
}
/* generate(spec, seed) -> deal { layout, cards:[{id,row,x,coveredBy,rank,suit,hp,lock,key}], stock:[{rank,suit}] (index 0 is drawn first), plan }
   spec: { layout, runMin, runMax, slack, locks, doubles, open } */
function generate(spec, seed) {
  const R = rng(seed), ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const { cards } = buildCards(spec.layout); const n = cards.length;
  const ancestors = id => { const s = new Set(), st = [id]; while (st.length) { const c = cards[st.pop()]; for (const d of c.coveredBy) if (!s.has(d)) { s.add(d); st.push(d); } } return s; };
  for (const c of cards) { c.hp = 1; c.lock = false; c.key = false; c.rank = -1; c.suit = 0; }
  // 鍵: the key sits in one of the two lowest rows; locks never sit on top of it (no deadlock)
  if (spec.locks) {
    const maxRow = Math.max(...cards.map(c => c.row));
    const kc = cards.filter(c => c.row >= maxRow - 1); const key = kc[ri(0, kc.length - 1)]; key.key = true;
    const anc = ancestors(key.id); const pool = cards.filter(c => c !== key && !anc.has(c.id));
    for (let i = 0; i < spec.locks && pool.length; i++) pool.splice(ri(0, pool.length - 1), 1)[0].lock = true;
  }
  if (spec.doubles) {
    const pool = cards.filter(c => !c.key && !c.lock);
    for (let i = 0; i < spec.doubles && pool.length; i++) pool.splice(ri(0, pool.length - 1), 1)[0].hp = 2;
  }
  const use = new Array(13).fill(0);
  const pickNear = w => { const a = (w + 1) % 13, b = (w + 12) % 13; if (use[a] !== use[b]) return use[a] < use[b] ? a : b; return R() < .5 ? a : b; };
  const pickAny = () => { let best = [], m = 99; for (let r = 0; r < 13; r++) { if (use[r] < m) { m = use[r]; best = [r]; } else if (use[r] === m) best.push(r); } return R() < .7 ? best[ri(0, best.length - 1)] : ri(0, 12); };
  const removed = new Array(n).fill(false), hp = cards.map(c => c.hp); let keyDone = !spec.locks, left = n;
  const exposed = c => !removed[c.id] && (!c.lock || keyDone) && c.coveredBy.every(d => removed[d]);
  const draws = [], plan = []; let w;
  const draw = r => { w = r; use[r]++; draws.push(r); plan.push('d'); };
  draw(pickAny());
  let guard = 0;
  while (left > 0 && guard++ < 999) {
    const L = ri(spec.runMin, spec.runMax);
    for (let i = 0; i < L && left > 0; i++) {
      const cand = cards.filter(c => exposed(c) && (c.rank < 0 || fits(c.rank, w)));
      if (!cand.length) break;
      // prefer cards that uncover something, a little, so runs open the peaks
      const c = cand[ri(0, cand.length - 1)];
      if (c.rank < 0) { c.rank = pickNear(w); use[c.rank]++; }
      w = c.rank; plan.push(c.id); hp[c.id]--;
      if (hp[c.id] <= 0) { removed[c.id] = true; left--; if (c.key) keyDone = true; }
    }
    if (left <= 0) break;
    // draw: usually a fresh rank; if only already-ranked cards (bands) are open, draw a neighbour of one of them
    const open = cards.filter(exposed), fresh = open.filter(c => c.rank < 0);
    if (!fresh.length && open.length) { const t = open[ri(0, open.length - 1)]; draw(R() < .5 ? (t.rank + 1) % 13 : (t.rank + 12) % 13); }
    else draw(pickAny());
  }
  // suits: spread copies of a rank over the four suits
  const cnt = new Array(13).fill(0), so = [...Array(13)].map(() => { const s = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = ri(0, i); [s[i], s[j]] = [s[j], s[i]]; } return s; });
  const suitOf = r => so[r][cnt[r]++ % 4];
  for (const c of cards) c.suit = suitOf(c.rank);
  // stock = planned draws with slack cards: half mixed in, half at the very end
  const stock = draws.map(r => ({ rank: r, suit: suitOf(r) }));
  const sl = spec.slack | 0, mid = Math.floor(sl / 2);
  for (let i = 0; i < sl; i++) { const r = pickAny(); use[r]++; const card = { rank: r, suit: suitOf(r) }; if (i < mid) stock.splice(ri(2, stock.length), 0, card); else stock.push(card); }
  return { layout: spec.layout, open: !!spec.open, cards: cards.map(c => ({ id: c.id, row: c.row, x: c.x, coveredBy: c.coveredBy.slice(), rank: c.rank, suit: c.suit, hp: c.hp, lock: c.lock, key: c.key })), stock, plan };
}
/* Game: mutable play state over a deal */
class Game {
  constructor(deal) {
    this.deal = deal; this.cards = deal.cards.map(c => Object.assign({}, c, { removed: false }));
    this.stock = deal.stock.slice().reverse(); // top = last element
    this.waste = []; this.streak = 0; this.best = 0; this.score = 0; this.plays = 0; this.keyDone = !this.cards.some(c => c.lock);
    this.status = 'play'; this.hist = []; this.bonus = 0;
    this.waste.push(this.stock.pop());
  }
  get top() { return this.waste[this.waste.length - 1]; }
  get left() { return this.cards.filter(c => !c.removed).length; }
  covered(c) { return c.coveredBy.some(d => !this.cards[d].removed); }
  faceUp(c) { return this.deal.open || !this.covered(c); }
  locked(c) { return c.lock && !this.keyDone; }
  free(c) { return !c.removed && !this.covered(c) && !this.locked(c); }
  playable(c) { const t = this.top; return this.status === 'play' && this.free(c) && (!!(t && t.wild) || (t && fits(c.rank, t.rank))); }
  moves() { return this.cards.filter(c => this.playable(c)); }
  snap() { return JSON.stringify({ r: this.cards.map(c => (c.removed ? 1 : 0) + (c.hp << 1)), s: this.stock, w: this.waste, k: this.keyDone, st: this.streak, b: this.best, sc: this.score, p: this.plays, bo: this.bonus }); }
  restore(j) { const o = JSON.parse(j); this.cards.forEach((c, i) => { c.removed = !!(o.r[i] & 1); c.hp = o.r[i] >> 1; }); this.stock = o.s; this.waste = o.w; this.keyDone = o.k; this.streak = o.st; this.best = o.b; this.score = o.sc; this.plays = o.p; this.bonus = o.bo; this.status = 'play'; }
  push() { this.hist.push(this.snap()); if (this.hist.length > 60) this.hist.shift(); }
  undo() { if (!this.hist.length) return false; this.restore(this.hist.pop()); return true; }
  // play(id) -> event { id, hit:'band'|'clear', streak, points, unlocked, reward } or null
  play(id) {
    const c = this.cards[id]; if (!c || !this.playable(c)) return null;
    this.push();
    const ev = { id, streak: 0, points: 0 };
    c.hp--; this.waste.push({ rank: c.rank, suit: c.suit, from: id });
    if (c.hp > 0) ev.hit = 'band'; else { c.removed = true; ev.hit = 'clear'; if (c.key) { this.keyDone = true; ev.unlocked = true; } }
    this.streak++; this.plays++; if (this.streak > this.best) this.best = this.streak; ev.streak = this.streak;
    ev.points = 100 + 50 * Math.min(this.streak - 1, 12); this.score += ev.points;
    // streak rewards: every STREAK_CARD (4) in a row adds a bonus card to the bottom of the stock; every STREAK_WILD (8) puts a wild card on the waste
    if (this.streak % STREAK_CARD === 0) { this.stock.unshift({ rank: (c.rank + 6) % 13, suit: (c.suit + 1) % 4, bonus: true }); this.bonus++; ev.reward = 'card'; }
    if (this.streak % STREAK_WILD === 0) { this.waste.push({ wild: true }); ev.reward = 'wild'; }
    if (this.left === 0) { this.status = 'won'; ev.won = true; this.score += 500 * this.stock.length; }
    return ev;
  }
  draw() {
    if (this.status !== 'play' || !this.stock.length) return null;
    this.push(); const k = this.stock.pop(); this.waste.push(k); this.streak = 0; return k;
  }
  // boosters: cannot be undone (history is cleared so an undo never takes a used booster back)
  addStock(list) { for (let i = list.length - 1; i >= 0; i--) this.stock.push(list[i]); this.hist = []; }
  wild() { if (this.status !== 'play') return false; this.waste.push({ wild: true }); this.hist = []; return true; }
  stuck() { return this.status === 'play' && !this.stock.length && !this.moves().length; }
}
/* solve(deal, cap): exact search (no boosters, no streak rewards). Returns { ok, best (most stock cards left at the clear), nodes } */
function solve(deal, cap) {
  cap = cap || 200000; const cards = deal.cards, n = cards.length, stock = deal.stock;
  const rem = new Array(n).fill(false), hp = cards.map(c => c.hp); let keyDone = !cards.some(c => c.lock), left = n;
  const seen = new Set(); let nodes = 0, best = -1;
  const free = c => !rem[c.id] && (!c.lock || keyDone) && c.coveredBy.every(d => rem[d]);
  function rec(si, w) {
    if (left === 0) { const l = stock.length - si; if (l > best) best = l; return; }
    if (nodes++ > cap) return; if (stock.length - si <= best) { /* cannot beat best */ }
    const key = rem.map((r, i) => r ? 2 : hp[i] - 1).join('') + si + '.' + w; if (seen.has(key)) return; seen.add(key);
    for (const c of cards) if (free(c) && fits(c.rank, w)) {
      const k0 = keyDone; hp[c.id]--; if (!hp[c.id]) { rem[c.id] = true; left--; if (c.key) keyDone = true; }
      rec(si, c.rank);
      if (rem[c.id]) { rem[c.id] = false; left++; } hp[c.id]++; keyDone = k0;
      if (best >= stock.length - si) return;
    }
    if (si < stock.length) rec(si + 1, stock[si].rank);
  }
  rec(1, stock[0].rank);
  return { ok: best >= 0, best, nodes };
}
/* solvePath(deal, cap): one winning sequence (card ids and 'd' for a draw) or null — used by the tests */
function solvePath(deal, cap) {
  cap = cap || 300000; const cards = deal.cards, n = cards.length, stock = deal.stock;
  const rem = new Array(n).fill(false), hp = cards.map(c => c.hp); let keyDone = !cards.some(c => c.lock), left = n, nodes = 0;
  const seen = new Set(), path = [];
  const free = c => !rem[c.id] && (!c.lock || keyDone) && c.coveredBy.every(d => rem[d]);
  function rec(si, w) {
    if (left === 0) return true; if (nodes++ > cap) return false;
    const key = rem.map((r, i) => r ? 2 : hp[i] - 1).join('') + si + '.' + w; if (seen.has(key)) return false; seen.add(key);
    for (const c of cards) if (free(c) && fits(c.rank, w)) {
      const k0 = keyDone; hp[c.id]--; if (!hp[c.id]) { rem[c.id] = true; left--; if (c.key) keyDone = true; }
      path.push(c.id); if (rec(si, c.rank)) return true; path.pop();
      if (rem[c.id]) { rem[c.id] = false; left++; } hp[c.id]++; keyDone = k0;
    }
    if (si < stock.length) { path.push('d'); if (rec(si + 1, stock[si].rank)) return true; path.pop(); }
    return false;
  }
  return rec(1, stock[0].rank) ? path.slice() : null;
}
/* bot(deal, seed): plays with only the information a player sees (face-down ranks unknown), no boosters */
function bot(deal, seed) {
  const R = rng(seed), g = new Game(deal);
  while (g.status === 'play') {
    const ms = g.moves();
    if (!ms.length) { if (!g.draw()) break; continue; }
    let bestM = null, bestS = -1;
    for (const m of ms) {
      const s0 = g.snap(); g.play(m.id);
      // greedy visible chain length after this move
      let len = 0, s1 = g.snap(), guard = 0;
      while (guard++ < 20) { const vis = g.moves().filter(c => !c.coveredBy.length || g.faceUp(c)); if (!vis.length) break; g.play(vis[0].id); len++; }
      g.restore(s1);
      const uncover = g.cards.filter(c => !c.removed && g.faceUp(c)).length;
      const sc = len * 2 + uncover * .3 + R() * .5; g.restore(s0); g.hist.pop();
      if (sc > bestS) { bestS = sc; bestM = m; }
    }
    g.play(bestM.id);
  }
  return { won: g.status === 'won' || g.left === 0, left: g.stock.length, cards: g.left, score: g.score };
}
const api = { STREAK_CARD, STREAK_WILD, RANKS, SUITS, LAYOUTS, buildCards, generate, Game, solve, solvePath, bot, fits, rng };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SolEngine = api;
})(typeof window !== 'undefined' ? window : this);
