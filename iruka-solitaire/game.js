/* 通信イルカのパズル 其の参 〜ソリティア〜  UI + rendering (DOM cards, CSS animations) */
(() => {
'use strict';
const { Game, generate, RANKS, SUITS, buildCards, STREAK_CARD, STREAK_WILD } = window.SolEngine; const LV = window.SOL_LEVELS, AREAS = window.SOL_AREAS;
const $ = id => document.getElementById(id);
const stampSrc = n => 'img/st/' + n + '.webp';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const wait = ms => new Promise(r => setTimeout(r, ms * SPD));

// ---------------------------------------------------------------- save
const SAVE_KEY = 'irukaSolitaire.v1';
const DEF = () => ({ stars: {}, best: {}, sound: true, bgm: true, bgmVol: 0.6, vib: true, fast: false, inv: { wild: 5, undo: 5, plus5: 5 }, got: { wild: 1, undo: 1, plus5: 1 }, chest: 0, bestStreak: 0, clears: 0, v102: 1, welcome: 1, fails: {} });
const VERSION = '1.0.2', IS_APP = location.protocol === 'file:';
if (IS_APP) document.documentElement.classList.add('app');
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY); if (!raw) return DEF();
    const j = JSON.parse(raw), v = Object.assign(DEF(), j); v.inv = v.inv || {}; v.got = v.got || {}; v.fails = v.fails || {};
    if (!j.v102) { // 1.0.1 -> 1.0.2: easier game. all items open from stage 1, +3 of each (one time)
      v.v102 = 1; v.welcome = 0; v.migGift = 1;
      for (const k of ['wild', 'undo', 'plus5']) { v.inv[k] = (v.inv[k] | 0) + 3; v.got[k] = 1; }
    }
    return v;
  } catch (e) { return DEF(); }
}
let SV = loadSave();
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SV)); } catch (e) {} }
const unlocked = () => { let n = 1; while (SV.stars[n] && n < LV.length) n++; return n; };
const starTotal = () => Object.values(SV.stars).reduce((a, b) => a + b, 0);
let SPD = SV.fast ? 0.7 : 1;
const setSpeedVar = () => document.documentElement.style.setProperty('--spd', (0.34 * SPD).toFixed(3) + 's');
setSpeedVar();

// ---------------------------------------------------------------- audio (BGM = MP3 via music.js, effects synthesized)
let AC = null, MG = null, NB = null;
// iPhone/iPad: Web Audio is "ambient" by default, so the silent switch mutes everything. Ask for a "playback" session
// (Safari 16.4+/17) or fall back to a tiny silent looping <audio> started inside a tap. Web only; every step guarded.
const IOS = location.protocol !== 'file:' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
const IOS_REAL = IOS && typeof navigator.standalone === 'boolean';
let iosEl = null, iosElFailed = false;
function iosSession() {
  if (!IOS) return;
  try { if (navigator.audioSession) { if (navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; return; } } catch (e) {}
  if (!IOS_REAL || iosElFailed || document.hidden) return;
  try {
    if (!iosEl) {
      const n = 2000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, s) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); };
      w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
      let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
      const el = document.createElement('audio'); el.setAttribute('playsinline', ''); el.setAttribute('x-webkit-airplay', 'deny');
      el.preload = 'none'; el.loop = true; el.muted = false; el.onerror = () => { iosElFailed = true; };
      el.src = 'data:audio/wav;base64,' + btoa(s); iosEl = el;
    }
    if (iosEl.paused) { const p = iosEl.play(); if (p && p.catch) p.catch(() => {}); }
  } catch (e) { iosElFailed = true; }
}
function iosSessionSleep() { try { if (iosEl && !iosEl.paused) iosEl.pause(); } catch (e) {} }
function unlockAudio() {
  iosSession();
  try {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); MG = AC.createGain(); MG.gain.value = 0.55; MG.connect(AC.destination);
      NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (AC.state !== 'running') { const pr = AC.resume(); if (pr && pr.catch) pr.catch(() => {}); }
    const b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.start(0);
  } catch (e) {}
}
const bgmWake = () => { if (BGM && AC) { bgmApply(); BGM.kick(); bgmFor(screen); } };
['touchend', 'pointerdown', 'keydown', 'click'].forEach(t => document.addEventListener(t, () => { try { if (BGM && SV.bgm) BGM.unlock(); } catch (e) {} if (!AC || AC.state !== 'running') { unlockAudio(); bgmWake(); if (AC && AC.resume) { const pr = AC.resume(); if (pr && pr.then) pr.then(bgmWake, () => {}); } } else if (IOS_REAL && !navigator.audioSession && !iosElFailed && (!iosEl || iosEl.paused)) iosSession(); }, { passive: true, capture: true }));
const sOK = () => SV.sound && AC && AC.state === 'running';
const BGM = window.IrukaMusic ? IrukaMusic.Player(() => AC) : null;
const BGM_ROT_KEY = 'iruka-solitaire-bgmrot';
let bgmRot = (() => { try { return JSON.parse(localStorage.getItem(BGM_ROT_KEY) || '{}') || {}; } catch (e) { return {}; } })(), bgmSong = null, bgmSongG = null;
function bgmSongFor(kind) {
  const list = BGM && BGM.ROTATION && BGM.ROTATION[kind]; if (!list) return kind;
  if (bgmSongG !== G || !bgmSong || list.indexOf(bgmSong) < 0) {
    const i = ((bgmRot[kind] | 0) % list.length + list.length) % list.length; bgmSong = list[i]; bgmSongG = G; bgmRot[kind] = (i + 1) % list.length;
    try { localStorage.setItem(BGM_ROT_KEY, JSON.stringify(bgmRot)); } catch (e) {}
  }
  return bgmSong;
}
// clearScreen: the clear song plays once from the win; it keeps playing on the start panel of the next stage / the map
// until it ends, then the song of the current scene takes over.
let clearBgm = false;
function bgmFor(name, force) {
  if (!BGM) return;
  if (clearBgm && !force) { if (name === 'game' && $('ovStart').hidden) clearBgm = false; else return; }
  if (name === 'game' && G) { const k = LV[LVN - 1].kind; BGM.play(bgmSongFor(k === 'boss' || k === 'bigboss' ? 'boss' : k === 'rest' ? 'rest' : 'level')); } else if (name === 'title' || name === 'map') BGM.play(bgmSongFor('map'));
}
// clear: short WebAudio sting (win jingle), then Dawn After the Show once with its natural ending, then the scene song
function bgmClearStart() { if (!BGM) return; clearBgm = true; BGM.playOnce('clear', () => { clearBgm = false; if (screen === 'game' && ended && $('ovStart').hidden) BGM.play('map'); else bgmFor(screen, true); }); }
function bgmApply() { if (!BGM) return; BGM.setVolume(SV.bgmVol); BGM.setOn(SV.bgm); }
function buzz(p) { if (!SV.vib || IS_APP || !navigator.vibrate) return; try { navigator.vibrate(p); } catch (e) {} }
function tone(f, dur, type = 'sine', vol = 0.3, when = 0, f2 = null) {
  if (!sOK()) return; const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(MG); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.3, type = 'lowpass', f = 1200, when = 0, f2 = null) {
  if (!sOK()) return; const t = AC.currentTime + when, s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(MG); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const SFX = {
  flick() { noise(0.07, 0.18, 'bandpass', 2400, 0, 5000); },
  play(n) { const f = 440 * Math.pow(2, SCALE[Math.min(n - 1, SCALE.length - 1)] / 12); tone(f, 0.16, 'triangle', 0.28); tone(f * 2, 0.1, 'sine', 0.08, 0.02); noise(0.05, 0.12, 'highpass', 3500); },
  draw() { noise(0.12, 0.22, 'bandpass', 1500, 0, 4200); tone(300, 0.08, 'sine', 0.08); },
  bonk() { tone(160, 0.12, 'square', 0.1, 0, 110); },
  band() { noise(0.1, 0.3, 'highpass', 2500); tone(900, 0.06, 'square', 0.08, 0.02, 500); },
  unlock() { tone(784, 0.1, 'square', 0.1); tone(1175, 0.12, 'square', 0.1, 0.08); tone(1568, 0.3, 'triangle', 0.18, 0.16); },
  wild() { [880, 1175, 1480, 1760, 2350].forEach((f, i) => tone(f, 0.18, 'triangle', 0.13, i * 0.05)); noise(0.5, 0.06, 'highpass', 6000); },
  bonus() { tone(1047, 0.1, 'triangle', 0.18); tone(1319, 0.1, 'triangle', 0.18, 0.08); tone(1568, 0.22, 'triangle', 0.2, 0.16); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i === 5 ? 0.5 : 0.16, 'triangle', 0.25, i * 0.12)); },
  lose() { [392, 349, 311, 262].forEach((f, i) => tone(f, 0.28, 'triangle', 0.22, i * 0.2)); },
  star(i) { tone(880 * Math.pow(1.26, i), 0.3, 'triangle', 0.25); tone(1760 * Math.pow(1.26, i), 0.2, 'sine', 0.1, 0.05); },
  tick() { tone(1200, 0.04, 'sine', 0.12); },
  coin() { tone(1568, 0.06, 'square', 0.07); tone(2093, 0.1, 'square', 0.07, 0.05); },
};
['gesturestart', 'gesturechange'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', e => e.preventDefault());

// ---------------------------------------------------------------- card art (drawn in code)
const svgUrl = s => 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")';
const BACK = svgUrl("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 50 70'><defs><pattern id='p' width='8' height='8' patternUnits='userSpaceOnUse'><circle cx='4' cy='4' r='1.1' fill='#3f78d6'/></pattern></defs>" +
  "<rect width='50' height='70' rx='5' fill='#1b4b9b'/><rect x='3' y='3' width='44' height='64' rx='3.5' fill='url(#p)' stroke='#ffd84d' stroke-width='1.3'/>" +
  "<path d='M3 52 Q25 44 47 52' stroke='#ff8a2a' stroke-width='2.4' fill='none'/><path d='M3 57 Q25 49 47 57' stroke='#fff' stroke-width='1' fill='none' opacity='.6'/>" +
  "<circle cx='25' cy='31' r='12.5' fill='#fff'/><ellipse cx='25' cy='34' rx='8.5' ry='7.5' fill='#6aa7e8'/><ellipse cx='25' cy='38.5' rx='4.6' ry='2.6' fill='#eaf4ff'/>" +
  "<circle cx='21.6' cy='32.6' r='1.3' fill='#1d2a3a'/><circle cx='28.4' cy='32.6' r='1.3' fill='#1d2a3a'/><path d='M15.5 29 a9.5 8.5 0 0 1 19 0 z' fill='#ffd84d'/><rect x='14' y='28.2' width='22' height='2.4' rx='1.2' fill='#f0b400'/>" +
  "<path d='M23.6 21.8 h2.8 v2.2 h2.2 v2.6 h-2.2 v2.2 h-2.8 v-2.2 h-2.2 v-2.6 h2.2 z' fill='#2a9a3a'/></svg>");
document.documentElement.style.setProperty('--back', BACK);
const KEY_SVG = "<svg viewBox='0 0 24 24'><circle cx='7' cy='12' r='4.6' fill='none' stroke='#b77400' stroke-width='3'/><circle cx='7' cy='12' r='4.6' fill='none' stroke='#ffd84d' stroke-width='1.6'/><path d='M11 12h10M17 12v4M20 12v3' stroke='#b77400' stroke-width='3' stroke-linecap='round'/><path d='M11 12h10M17 12v4M20 12v3' stroke='#ffd84d' stroke-width='1.4' stroke-linecap='round'/></svg>";
const LOCK_SVG = "<svg viewBox='0 0 24 24'><path d='M7 11V8a5 5 0 0 1 10 0v3' fill='none' stroke='#5b6680' stroke-width='2.6'/><rect x='4' y='10.5' width='16' height='11' rx='2.5' fill='#ffc928' stroke='#b77400' stroke-width='1.4'/><circle cx='12' cy='15' r='1.8' fill='#6b3d00'/><rect x='11.2' y='15.5' width='1.6' height='3.4' fill='#6b3d00'/></svg>";
const RED = s => s === 1 || s === 2;
function faceHTML(k) {
  if (k.wild) return '<div class="cin"><div class="cf wildf"><b class="wst">★</b><span class="wtx">ワイルド</span><small>なんでも<br>つながる</small></div><div class="cb"></div></div>';
  const r = RANKS[k.rank], s = SUITS[k.suit] + '\uFE0E';
  return '<div class="cin"><div class="cf"><span class="cn"><b>' + r + '</b><i>' + s + '</i></span><span class="pip">' + s + '</span><b class="rk2">' + r + '</b></div><div class="cb"></div></div>';
}

// ---------------------------------------------------------------- screens
let screen = 'title';
function show(name) {
  screen = name;
  for (const [n, id] of [['title', 'scTitle'], ['map', 'scMap'], ['game', 'scGame']]) $(id).hidden = n !== name;
  if (name === 'map') buildMap();
  if (name === 'game') requestAnimationFrame(() => fullRender());
  bgmFor(name);
}
const overlays = ['ovStart', 'ovPause', 'ovWin', 'ovLose', 'ovMenu', 'ovStuck'];
function closeOverlays() { overlays.forEach(o => $(o).hidden = true); }
// title decoration: falling cards
(function rain() {
  const box = $('rain'); for (let i = 0; i < 12; i++) {
    const d = document.createElement('div'); d.className = 'rcard' + (i % 3 === 0 ? ' back' : '');
    if (i % 3) { const s = i % 4, r = (i * 5) % 13; d.innerHTML = '<b>' + RANKS[r] + '</b><i>' + SUITS[s] + '\uFE0E</i>'; if (RED(s)) d.classList.add('red'); }
    d.style.left = (i * 8.3 + Math.random() * 4) + '%'; d.style.animationDuration = (9 + Math.random() * 8) + 's'; d.style.animationDelay = (-Math.random() * 16) + 's';
    box.appendChild(d);
  }
})();
$('tPlay').onclick = () => { SFX.tick(); show('map'); };

// ---------------------------------------------------------------- boosters (earned only, never sold)
const BOOST = {
  wild: { n: 'ワイルド', u: 1, d: '山札の上にワイルドカードを置く。次はどの数字でもつながる' },
  undo: { n: '1手戻す', u: 1, d: '直前の1手（カード・山札めくり）を取り消す' },
  plus5: { n: '山札+5', u: 1, d: '山札にカードを5枚たす（つながりやすいカード入り）' },
};
const ICON = {
  wild: "<svg viewBox='0 0 32 32'><rect x='6' y='3' width='20' height='26' rx='4' fill='url(#gw)' stroke='#fff' stroke-width='2'/><defs><linearGradient id='gw' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#ff6b9a'/><stop offset='.5' stop-color='#ffc928'/><stop offset='1' stop-color='#3fc4ff'/></linearGradient></defs><path d='M16 9l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z' fill='#fff'/></svg>",
  undo: "<svg viewBox='0 0 32 32'><path d='M10 9H5v-5' fill='none' stroke='#1b4b9b' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'/><path d='M5.6 9.2A11 11 0 1 1 6 22' fill='none' stroke='#1b4b9b' stroke-width='3.4' stroke-linecap='round'/></svg>",
  plus5: "<svg viewBox='0 0 32 32'><rect x='3' y='7' width='15' height='21' rx='3' fill='#1b4b9b' stroke='#fff' stroke-width='1.6'/><rect x='7' y='4' width='15' height='21' rx='3' fill='#2a66c9' stroke='#fff' stroke-width='1.6'/><circle cx='23' cy='22' r='8' fill='#28c040' stroke='#fff' stroke-width='2'/><text x='23' y='26.5' font-size='12' font-weight='900' text-anchor='middle' fill='#fff' font-family='sans-serif'>+5</text></svg>",
};
const inv = k => SV.inv[k] | 0;
function newUnlocks(cur) { const out = []; for (const [k, d] of Object.entries(BOOST)) if (cur >= d.u && !SV.got[k]) { SV.got[k] = 1; SV.inv[k] = inv(k) + 3; out.push([k, 3]); } return out; }
const giftQ = [];
function queueGift(title, msg, items) { giftQ.push({ title, msg, items }); }
function showGift() {
  const g = giftQ.shift(); if (!g) return; $('gTitle').textContent = g.title; $('gMsg').textContent = g.msg;
  $('gItems').innerHTML = g.items.map(([k, n]) => '<div class="goal gi"><span class="ico">' + ICON[k] + '</span><small>' + BOOST[k].n + '</small><b>+' + n + '</b></div>').join('');
  $('ovGift').hidden = false; SFX.bonus();
}
$('gOk').onclick = () => { SFX.tick(); $('ovGift').hidden = true; if (giftQ.length) setTimeout(showGift, 150); };

// ---------------------------------------------------------------- map
const MAP = { ROW: 104, TOP: 170, BOT: 140, W: 0, H: 0, cur: 1 };
const mapPos = i => { const N = LV.length, y = MAP.TOP + (N - 1 - i) * MAP.ROW, x = MAP.W / 2 + Math.sin(i * 0.95) * MAP.W * 0.28; return [x, y]; };
function buildMap() {
  const inner = $('mapInner'), N = LV.length, sc = $('mapScroll');
  MAP.W = sc.clientWidth || 360; MAP.H = MAP.TOP + (N - 1) * MAP.ROW + MAP.BOT; MAP.cur = unlocked();
  inner.innerHTML = ''; inner.style.height = MAP.H + 'px';
  for (let a = 0; a * 10 < N; a++) {
    const first = a * 10, last = Math.min(N - 1, a * 10 + 9), ar = AREAS[a];
    const yTop = last === N - 1 ? 0 : mapPos(last)[1] - MAP.ROW / 2, yBot = a === 0 ? MAP.H : mapPos(first)[1] + MAP.ROW / 2;
    const d = document.createElement('div'); d.className = 'area'; d.style.top = yTop + 'px'; d.style.height = (yBot - yTop) + 'px';
    d.style.background = 'linear-gradient(' + ar.top + ', ' + ar.bot + ')'; inner.appendChild(d);
    const ban = document.createElement('div'); ban.className = 'areaban'; ban.style.top = (mapPos(first)[1] + 62) + 'px';
    ban.innerHTML = '<small>エリア ' + (a + 1) + '（' + (first + 1) + '〜' + (last + 1) + '）</small>' + ar.name; inner.appendChild(ban);
  }
  let svg = '<svg style="position:absolute;left:0;top:0;pointer-events:none" width="' + MAP.W + '" height="' + MAP.H + '" xmlns="http://www.w3.org/2000/svg">';
  for (let i = 0; i < N - 1; i++) {
    const [x1, y1] = mapPos(i), [x2, y2] = mapPos(i + 1), mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 18, lit = SV.stars[i + 1] ? '#ff8a2a' : '#4a5670';
    svg += '<path d="M' + x1 + ' ' + y1 + ' Q' + mx + ' ' + my + ' ' + x2 + ' ' + y2 + '" stroke="#1b2a44" stroke-width="9" fill="none" stroke-linecap="round" opacity=".3"/><path d="M' + x1 + ' ' + y1 + ' Q' + mx + ' ' + my + ' ' + x2 + ' ' + y2 + '" stroke="' + lit + '" stroke-width="6" fill="none" stroke-linecap="round"/>';
  }
  for (let i = 0; i < N; i += 2) { const [x, y] = mapPos(i), px = x < MAP.W / 2 ? x + 62 : x - 62; svg += '<g opacity=".5"><rect x="' + (px - 3) + '" y="' + (y - 50) + '" width="6" height="64" fill="#6b4a2a"/><rect x="' + (px - 14) + '" y="' + (y - 44) + '" width="28" height="4" fill="#6b4a2a"/></g>'; }
  inner.insertAdjacentHTML('beforeend', svg + '</svg>');
  const cur = MAP.cur;
  for (let i = 0; i < N; i++) {
    const n = i + 1, [x, y] = mapPos(i), b = document.createElement('button'), kd = LV[i].kind, boss = kd === 'boss' || kd === 'bigboss';
    b.className = 'node' + (n > cur ? ' locked' : '') + (n === cur ? ' cur' : '') + (boss ? ' boss' : kd === 'rest' ? ' breather' : '') + (kd === 'bigboss' ? ' big' : '');
    b.style.left = x + 'px'; b.style.top = y + 'px'; b.dataset.lv = n;
    const st = SV.stars[n] || 0;
    b.innerHTML = n > cur ? (boss ? '👑' : kd === 'rest' ? '☕' : '🔒') : n + '<span class="st">' + '★'.repeat(st) + '<i>' + '★'.repeat(3 - st) + '</i></span>';
    b.onclick = () => { if (n <= cur) { SFX.tick(); openStart(n); } else SFX.bonk(); };
    inner.appendChild(b);
  }
  const av = new Image(); av.id = 'mapAvatar'; av.src = stampSrc('shinkochu'); av.alt = ''; const [ax, ay] = mapPos(cur - 1); av.style.left = ax + 'px'; av.style.top = ay + 'px'; inner.appendChild(av);
  $('starSum').textContent = starTotal();
  const nu = newUnlocks(cur); if (nu.length) { persist(); queueGift('新しいアイテム！', 'これから使えるよ。3個プレゼント！', nu); if ($('ovGift').hidden) showGift(); }
  if (SV.migGift) { SV.migGift = 0; persist(); queueGift('やさしくなりました！', 'アップデートのおくりもの。アイテムを3個ずつプレゼント！山札も増えて、星も取りやすくなったよ', Object.keys(BOOST).map(k => [k, 3])); if ($('ovGift').hidden) showGift(); }
  else if (SV.welcome) { SV.welcome = 0; persist(); queueGift('はじめのプレゼント！', 'アイテムを5個ずつ。つまったときに使ってね', Object.keys(BOOST).map(k => [k, 5])); if ($('ovGift').hidden) showGift(); }
  $('mSound').textContent = SV.sound ? '🔊' : '🔈';
  sc.scrollTop = clamp(ay - sc.clientHeight * 0.6, 0, MAP.H);
  jumpCheck();
}
function jumpCheck() { const sc = $('mapScroll'), [, cy] = mapPos(MAP.cur - 1); $('mJump').hidden = cy > sc.scrollTop - 40 && cy < sc.scrollTop + sc.clientHeight + 40; }
$('mapScroll').addEventListener('scroll', jumpCheck, { passive: true });
$('mJump').onclick = () => { SFX.tick(); const sc = $('mapScroll'), [, ay] = mapPos(MAP.cur - 1); sc.scrollTo({ top: clamp(ay - sc.clientHeight * 0.6, 0, MAP.H), behavior: 'smooth' }); };
$('mBack').onclick = () => { SFX.tick(); show('title'); };
$('mSound').onclick = () => { SV.sound = !SV.sound; SV.bgm = SV.sound; persist(); bgmApply(); $('mSound').textContent = SV.sound ? '🔊' : '🔈'; SFX.tick(); };

// ---------------------------------------------------------------- stage start
let LVN = 1;
const kindLabel = L => L.kind === 'bigboss' ? '大ボス現場！' : L.kind === 'boss' ? 'ボス現場！' : L.kind === 'rest' ? 'ひと休み' : '';
const firstLock = () => (LV.find(l => l.spec.locks) || { n: 99 }).n, firstBand = () => (LV.find(l => l.spec.doubles) || { n: 99 }).n;
const failBonus = n => Math.min(6, 2 * ((SV.fails && SV.fails[n]) | 0));
function stageTips(L) {
  const t = [];
  if (LVN === 1) t.push('山札の上のカードと「1つちがい」の数字をタップ！KとAもつながるよ');
  if (L.spec.open) t.push('カードが全部見えているよ。じっくり作戦を立てよう');
  if (L.spec.locks && L.n === firstLock()) t.push('🔒 はじめての鍵つきカード！🔑のカードを取ると開くよ');
  else if (L.spec.locks) t.push('🔒 鍵つきカードは、🔑のカードを取るまで取れないよ');
  if (L.spec.doubles && L.n === firstBand()) t.push('🟧 はじめての結束バンド！2回当てると取れる（1回目でバンドが切れる）');
  else if (L.spec.doubles) t.push('🟧 結束バンドのカードは2回当てると取れる');
  if (L.kind === 'boss' || L.kind === 'bigboss') t.push('ボス現場！アイテムも使って、あわてずに');
  if (failBonus(L.n)) t.push('💝 前回のざんねんな結果を考えて、山札を ' + failBonus(L.n) + ' 枚サービス！');
  return t.join('\n');
}
function openStart(n) {
  LVN = n; const L = LV[n - 1];
  closeOverlays(); $('ovStart').hidden = false;
  $('sTitle').textContent = (kindLabel(L) ? kindLabel(L) + ' ' : '') + 'ステージ ' + n;
  $('sName').textContent = AREAS[L.area].name + '・' + L.name;
  $('sInfo').innerHTML = 'カード <b>' + L.cards + '</b> 枚・山札 <b>' + (L.stock - 1) + '</b> 枚' + (failBonus(L.n) ? '（+' + failBonus(L.n) + '）' : '');
  $('sTip').textContent = stageTips(L);
  $('sStamp').src = stampSrc(L.kind === 'rest' ? 'kyukei' : L.kind === 'boss' || L.kind === 'bigboss' ? 'anzendaiichi' : 'shuppatsu');
  const st = SV.stars[n] || 0; $('sStars').innerHTML = [0, 1, 2].map(i => '<i class="' + (i < st ? 'on' : '') + '"></i>').join('');
  $('sGoal').innerHTML = 'クリアで★1・山札を <b>' + L.t2 + '</b> 枚のこして★2・<b>' + L.t3 + '</b> 枚のこして★3';
}
$('sGo').onclick = () => { SFX.tick(); closeOverlays(); startLevel(LVN); };
$('sBack').onclick = () => { SFX.tick(); closeOverlays(); };

// ---------------------------------------------------------------- game
let rescueUsed = false;
let G = null, paused = false, busy = false, M = null, idleT = 0, ended = false;
const tabEls = new Map(); let wasteEls = [], pile = null, dock = null, streakEl = null, sayEl = null, sayT = 0;
const T = () => $('table');
function startLevel(n, seed) {
  clearBgm = false;
  LVN = n; const L = LV[n - 1];
  const deal = generate(L.spec, seed != null ? seed : L.seed);
  G = new Game(deal); paused = false; busy = false; ended = false; rescueUsed = false;
  { const fb = failBonus(n); if (fb) G.addStock(helpCards(fb)); }
  $('lvlNo').textContent = (kindLabel(L) ? kindLabel(L) + ' ' : '') + 'ステージ ' + n; $('lvlName').textContent = L.name;
  $('scGame').className = 'screen area' + L.area + (L.kind === 'boss' || L.kind === 'bigboss' ? ' bossbg' : '');
  show('game');
  buildBoostBar();
  setTimeout(() => { if (G && LVN === 1 && G.plays === 0) say('山札の上と1つちがいの数字をタップしてね！', 'yoroshiku', 4200); else say(L.kind === 'rest' ? 'ひと休み現場だよ' : L.kind === 'boss' || L.kind === 'bigboss' ? 'ボス現場！安全第一で！' : 'よろしくお願いします！', null, 2200); }, 450);
  armIdle();
}
// layout metrics
function metrics() {
  const t = T(), W = t.clientWidth || 360, H = t.clientHeight || 560, lay = buildCards(G.deal.layout);
  const dw = clamp(Math.min(W * 0.2, H * 0.15), 54, 92), dh = dw * 1.4, dockH = dh + 34;
  const cols = lay.width / 2, gap = 0.06, step = 0.5;
  const cwW = (W - 14) / (cols * (1 + gap) - gap), availH = H - dockH - 18;
  const cwH = availH / (1.4 * (1 + (lay.rows - 1) * step));
  const cw = Math.floor(Math.min(cwW, cwH, 104)), ch = Math.round(cw * 1.4);
  const tabW = cols * cw * (1 + gap) - cw * gap, tabH = ch * (1 + (lay.rows - 1) * step);
  const ox = (W - tabW) / 2, oy = 10 + Math.max(0, (availH - tabH) * 0.4);
  const s = dw / cw, dy = H - dockH + 6;
  // dock: [stock] [waste] [mascot] as one centred group
  const mw = clamp(Math.min(W * 0.27, dh * 1.2), 70, 130), gx = Math.max(8, (W - (dw * 2.35 + 14 + mw)) / 2);
  return { W, H, cw, ch, gap, step, ox, oy, s, dw, dh, dy, mw, sx: gx + 6, wx: gx + dw * 1.35, mx: gx + dw * 2.35 + 14, half: cw * (1 + gap) / 2 };
}
const posOf = c => [M.ox + c.x * M.half, M.oy + c.row * M.ch * M.step];
function place(el, x, y, sc, z) { el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)' + (sc && sc !== 1 ? ' scale(' + sc.toFixed(3) + ')' : ''); if (z != null) el.style.zIndex = z; }
function mkCard(k) {
  const el = document.createElement('div'); el.className = 'card' + (k.wild ? ' wild' : RED(k.suit) ? ' red' : '');
  el.style.width = M.cw + 'px'; el.style.height = M.ch + 'px'; el.style.fontSize = M.cw + 'px'; el.innerHTML = faceHTML(k); return el;
}
function fullRender() {
  if (!G || screen !== 'game') return;
  const t = T(); t.innerHTML = ''; tabEls.clear(); wasteEls = [];
  M = metrics();
  for (const c of G.cards) {
    if (c.removed) continue;
    const el = mkCard(c); el.dataset.id = c.id; if (c.lock) el.insertAdjacentHTML('beforeend', '<em class="lockv">' + LOCK_SVG + '</em>'); if (c.key) el.insertAdjacentHTML('beforeend', '<em class="keyv">' + KEY_SVG + '</em>');
    if (c.hp > 1) el.insertAdjacentHTML('beforeend', '<em class="bandv"></em>');
    const [x, y] = posOf(c); place(el, x, y, 1, 10 + c.row * 20 + c.x); el.classList.add('tab', 'noanim'); t.appendChild(el); tabEls.set(c.id, el);
  }
  // dock: stock pile, waste, streak meter, mascot
  dock = document.createElement('div'); dock.className = 'dock'; dock.style.top = (M.dy - 8) + 'px'; t.appendChild(dock);
  pile = document.createElement('button'); pile.className = 'pile'; pile.setAttribute('aria-label', '山札をめくる');
  pile.style.left = M.sx + 'px'; pile.style.top = M.dy + 'px'; pile.style.width = M.dw + 'px'; pile.style.height = M.dh + 'px';
  t.appendChild(pile);
  const wk = G.waste.slice(-2);
  wk.forEach((k, i) => { const el = mkCard(k); el.classList.add('noanim'); place(el, M.wx, M.dy, M.s, 300 + i); t.appendChild(el); wasteEls.push(el); });
  streakEl = document.createElement('div'); streakEl.className = 'streak'; streakEl.style.left = (M.wx - 6) + 'px'; streakEl.style.top = (M.dy + M.dh + 4) + 'px'; streakEl.style.width = (M.dw + 12) + 'px'; t.appendChild(streakEl);
  const mas = document.createElement('div'); mas.className = 'mascot'; const mw = M.mw;
  mas.style.left = M.mx + 'px'; mas.style.top = (M.dy + M.dh - mw * 1.0 + 6) + 'px'; mas.style.width = mw + 'px';
  mas.innerHTML = '<div class="say" id="say"></div><img src="img/mascot.webp" alt="イルカ">'; t.appendChild(mas); sayEl = mas.querySelector('.say');
  mas.onclick = () => { SFX.tick(); cheer('tap'); };
  requestAnimationFrame(() => t.querySelectorAll('.noanim').forEach(e => e.classList.remove('noanim')));
  refresh();
}
function refresh() {
  if (!G || !M) return;
  for (const [id, el] of tabEls) {
    const c = G.cards[id]; const up = G.faceUp(c), fr = G.free(c);
    el.classList.toggle('down', !up); el.classList.toggle('free', fr && !G.locked(c)); el.classList.toggle('locked', G.locked(c));
    el.classList.toggle('hint', false);
    const b = el.querySelector('.bandv'); if (b && c.hp <= 1) { b.classList.add('cut'); setTimeout(() => b.remove(), 500); }
    const l = el.querySelector('.lockv'); if (l && !G.locked(c)) { l.classList.add('open'); setTimeout(() => l.remove(), 600); }
  }
  const n = G.stock.length; pile.innerHTML = (n ? '<span class="pb"></span>'.repeat(Math.min(3, n)) : '<span class="empty">からっぽ</span>') + '<b class="cnt">' + n + '</b>';
  pile.classList.toggle('none', !n);
  const SCN = STREAK_CARD, k = G.streak % SCN, lv = G.streak >= SCN ? Math.floor(G.streak / SCN) : 0;
  streakEl.innerHTML = '<span>' + (G.streak ? '連続 <b>' + G.streak + '</b>' : '連続 0') + '</span><i>' + [...Array(SCN).keys()].map(i => '<u class="' + (i < k || (G.streak && k === 0) ? 'on' : '') + '"></u>').join('') + '</i>';
  streakEl.classList.toggle('hot', G.streak >= SCN); streakEl.dataset.lv = lv;
  $('leftN').textContent = G.left; $('score').textContent = G.score.toLocaleString();
  buildBoostBar();
}
function say(text, stamp, ms) {
  if (!sayEl) return; sayEl.textContent = text; sayEl.classList.remove('show'); void sayEl.offsetWidth; sayEl.classList.add('show');
  clearTimeout(sayT); sayT = setTimeout(() => sayEl && sayEl.classList.remove('show'), ms || 1800);
  const m = sayEl.parentNode; m.classList.remove('hop'); void m.offsetWidth; m.classList.add('hop');
  if (stamp) popStamp(stamp);
}
function popStamp(name) {
  const t = T(); const im = new Image(); im.className = 'spop'; im.src = stampSrc(name); im.alt = ''; t.appendChild(im); setTimeout(() => im.remove(), 1700 * SPD);
}
function banner(big, small) { const b = $('banner'); b.innerHTML = big + (small ? '<small>' + small + '</small>' : ''); b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }
function cheer(kind) {
  const lines = { tap: ['安全第一でいこう！', 'つながる数字を探そう', 'がんばって！', '山札も使ってね'] };
  const l = lines[kind] || lines.tap; say(l[Math.floor(Math.random() * l.length)]);
}
function floatText(x, y, txt, cls) { const d = document.createElement('div'); d.className = 'ftx ' + (cls || ''); d.textContent = txt; d.style.left = x + 'px'; d.style.top = y + 'px'; T().appendChild(d); setTimeout(() => d.remove(), 1000); }
function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function topWasteZ() { return 300 + G.waste.length; }
function trimWaste() { while (wasteEls.length > 3) { const e = wasteEls.shift(); e.remove(); } }
function armIdle() { clearTimeout(idleT); idleT = setTimeout(hint, 9000); }
function hint() {
  if (!G || G.status !== 'play' || paused || screen !== 'game') return;
  const ms = G.moves(); if (ms.length) ms.forEach(c => { const e = tabEls.get(c.id); if (e) e.classList.add('hint'); });
  else if (G.stock.length) { pile.classList.remove('hint'); void pile.offsetWidth; pile.classList.add('hint'); }
}
function tapCard(id) {
  if (!G || G.status !== 'play' || paused || ended) return;
  armIdle(); const c = G.cards[id], el = tabEls.get(id); if (!c || !el) return;
  if (!G.free(c)) { if (G.locked(c)) { SFX.bonk(); shake(el); say('鍵がかかってる！🔑のカードを先に取ろう', null, 2200); } return; }
  const ev = G.play(id);
  if (!ev) { SFX.bonk(); shake(el); if (Math.random() < .35) say('1つちがいの数字だけ置けるよ'); return; }
  const [x, y] = posOf(c);
  if (ev.hit === 'band') {
    // the card stays (band cut); a copy flies to the waste
    const cp = mkCard(c); place(cp, x, y, 1, topWasteZ()); cp.classList.add('noanim'); T().appendChild(cp); void cp.offsetWidth; cp.classList.remove('noanim');
    place(cp, M.wx, M.dy, M.s, topWasteZ()); wasteEls.push(cp); SFX.band(); floatText(x + M.cw / 2, y, 'バンド切断！', 'band');
  } else {
    tabEls.delete(id); el.classList.remove('tab', 'free', 'hint', 'down'); el.querySelectorAll('em').forEach(e => e.remove());
    place(el, M.wx, M.dy, M.s, topWasteZ() - (ev.reward === 'wild' ? 1 : 0)); el.classList.add('flying'); setTimeout(() => el.classList.remove('flying'), 400 * SPD); wasteEls.push(el);
  }
  trimWaste();
  SFX.play(ev.streak); buzz(8);
  floatText(x + M.cw / 2, y + 6, '+' + ev.points, ev.streak >= 5 ? 'hot' : '');
  if (ev.unlocked) { setTimeout(() => { SFX.unlock(); banner('解錠！', '鍵つきカードが取れるようになった'); say('鍵、開きました！', 'kakunin'); }, 250); }
  if (ev.reward === 'card') { setTimeout(() => { SFX.bonus(); floatText(M.sx + M.dw / 2, M.dy, '山札+1', 'bonus'); }, 200); }
  if (ev.reward === 'wild') { setTimeout(() => spawnWild('連続ボーナス'), 320 * SPD); }
  if (ev.streak > SV.bestStreak) SV.bestStreak = ev.streak;
  streakTalk(ev.streak, ev.reward);
  refresh();
  if (ev.won) { winSeq(); return; }
  checkStuck();
}
function streakTalk(n, reward) {
  if (reward === 'wild') { banner(n + '連続！', 'ワイルドカード出動！'); say('ワイルドカード、出します！', 'hokoku'); return; }
  if (reward === 'card') { banner(n + '連続！', 'ボーナス：山札+1'); say(n >= 15 ? '止まらない！' : 'その調子！', n >= 15 ? 'taio' : 'shochi'); return; }
  if (n === 3) say('いい調子！'); else if (n === 7) say('すごい連続！'); else if (n === 12) say('神ワザ！', 'ryokai');
}
function spawnWild(why) {
  const el = mkCard({ wild: true }); const mas = T().querySelector('.mascot'); const r0 = mas ? [parseFloat(mas.style.left), parseFloat(mas.style.top)] : [M.W, M.dy];
  place(el, r0[0], r0[1], M.s * 0.6, topWasteZ() + 1); el.classList.add('noanim'); T().appendChild(el); void el.offsetWidth; el.classList.remove('noanim');
  place(el, M.wx, M.dy, M.s, topWasteZ() + 1); wasteEls.push(el); trimWaste(); SFX.wild();
}
function drawCard() {
  if (!G || G.status !== 'play' || paused || ended) return; armIdle();
  if (!G.stock.length) { SFX.bonk(); shake(pile); checkStuck(true); return; }
  const k = G.draw(); if (!k) return;
  const el = mkCard(k); el.classList.add('down', 'noanim'); place(el, M.sx, M.dy, M.s, topWasteZ()); T().appendChild(el); void el.offsetWidth;
  el.classList.remove('noanim'); place(el, M.wx, M.dy, M.s, topWasteZ()); requestAnimationFrame(() => el.classList.remove('down'));
  wasteEls.push(el); trimWaste(); SFX.draw(); if (k.bonus) floatText(M.wx + M.dw / 2, M.dy - 6, 'ボーナス', 'bonus');
  refresh(); checkStuck();
}
// helpful stock cards (shared by 山札+5, the free rescue and the retry service). aid:true = not counted for stars.
function helpCards(n) {
  const open = G.cards.filter(c => G.free(c)), list = [];
  for (let i = 0; i < n; i++) { const o = open[(i * 3 + G.plays) % Math.max(1, open.length)]; const r = o && i < 3 ? (o.rank + (i % 2 ? 1 : 12)) % 13 : (G.plays * 7 + i * 5) % 13; list.push({ rank: r, suit: (i + G.plays) % 4, bonus: true, aid: true }); }
  return list;
}
function checkStuck(now) {
  if (!G || !G.stuck()) return;
  busy = true;
  setTimeout(() => {
    busy = false; if (!G || !G.stuck() || screen !== 'game') return;
    const opts = [];
    if (!rescueUsed) opts.push('free');
    if (cur() >= BOOST.plus5.u && inv('plus5')) opts.push('plus5');
    if (cur() >= BOOST.wild.u && inv('wild') && G.cards.some(c => G.free(c))) opts.push('wild');
    if (cur() >= BOOST.undo.u && inv('undo') && G.hist.length) opts.push('undo');
    if (!opts.length) { loseSeq(); return; }
    $('kLeft').textContent = G.left;
    $('kBtns').innerHTML = opts.map(k => k === 'free' ? '<button class="big green kbtn" data-k="free"><span class="ico">' + ICON.plus5 + '</span>山札+5 で続ける（無料・1回だけ）</button>' : '<button class="big orange kbtn" data-k="' + k + '"><span class="ico">' + ICON[k] + '</span>' + BOOST[k].n + 'を使う（のこり' + inv(k) + '）</button>').join('');
    $('kBtns').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { $('ovStuck').hidden = true; if (b.dataset.k === 'free') freeRescue(); else useBoost(b.dataset.k); });
    $('ovStuck').hidden = false; say('山札がなくなりました…', 'chui');
  }, now ? 50 : 700 * SPD);
}
$('kGive').onclick = () => { SFX.tick(); $('ovStuck').hidden = true; loseSeq(); };
const cur = () => unlocked();
// boosters
function buildBoostBar() {
  const bar = $('boostBar'), c = cur(); let h = '';
  for (const [k, d] of Object.entries(BOOST)) {
    const lock = c < d.u, n = inv(k);
    h += '<button class="bst' + (lock ? ' lock' : '') + (!lock && !n ? ' zero' : '') + '" data-k="' + k + '" aria-label="' + d.n + '"><span class="ico">' + ICON[k] + '</span><small>' + d.n + '</small><b class="n">' + (lock ? '🔒' : n) + '</b></button>';
  }
  if (bar.innerHTML !== h) bar.innerHTML = h;
}
$('boostBar').addEventListener('click', e => { const b = e.target.closest('.bst'); if (b) useBoost(b.dataset.k); });
function useBoost(k) {
  if (!G || G.status !== 'play' || paused || ended) return; const d = BOOST[k];
  if (cur() < d.u) { SFX.bonk(); say('ステージ' + d.u + 'で使えるようになるよ'); return; }
  if (!inv(k)) { SFX.bonk(); say(d.n + 'はもうないよ。ボスや宝箱でもらえる！', null, 2400); return; }
  if (k === 'undo') {
    if (!G.hist.length) { SFX.bonk(); say('戻せる手がないよ'); return; }
    G.undo(); SV.inv[k]--; persist(); SFX.tick(); fullRender(); say('1手戻しました！', 'modorimashita'); armIdle(); return;
  }
  if (k === 'wild') { G.wild(); SV.inv[k]--; persist(); spawnWild('アイテム'); refresh(); say('ワイルドカード！どれでもつながるよ', 'hokoku'); armIdle(); return; }
  if (k === 'plus5') {
    const list = helpCards(5);
    G.addStock(list); SV.inv[k]--; persist(); SFX.bonus(); refresh(); floatText(M.sx + M.dw / 2, M.dy - 4, '山札+5', 'bonus'); say('カード、追加しました！', 'tochaku'); armIdle();
  }
}
function freeRescue() {
  if (!G || G.status !== 'play' || rescueUsed) return; rescueUsed = true;
  G.addStock(helpCards(5)); SFX.bonus(); refresh(); floatText(M.sx + M.dw / 2, M.dy - 4, '山札+5', 'bonus'); say('サービスでカードを追加！がんばろう！', 'tochaku'); armIdle();
}
// clear / fail
async function winSeq() {
  ended = true; busy = true; clearTimeout(idleT);
  const L = LV[LVN - 1], left = G.stock.length, natural = G.stock.filter(k => !k.aid).length, stars = natural >= L.t3 ? 3 : natural >= L.t2 ? 2 : 1; // service/item cards do not count for stars
  if (SV.fails && SV.fails[LVN]) delete SV.fails[LVN];
  say('完了しました！', 'kanryo', 2400); SFX.win(); setTimeout(bgmClearStart, 1300); banner('開通！', 'ステージクリア');
  await wait(900);
  // leftover stock -> bonus points, one card at a time
  for (let i = 0; i < left && screen === 'game'; i++) { floatText(M.sx + M.dw / 2, M.dy - 10, '+500', 'bonus'); SFX.coin(); const n = left - i - 1; pile.querySelector('.cnt').textContent = n; await wait(i < 12 ? 140 : 40); }
  $('score').textContent = G.score.toLocaleString();
  const first = !SV.stars[LVN]; const prevBest = SV.best[LVN] || 0;
  SV.stars[LVN] = Math.max(SV.stars[LVN] || 0, stars); SV.best[LVN] = Math.max(prevBest, G.score); SV.clears = (SV.clears | 0) + 1;
  const gifts = [];
  if (first && (L.kind === 'boss' || L.kind === 'bigboss')) { const n = L.kind === 'bigboss' ? 5 : 2; for (const [k, d] of Object.entries(BOOST)) if (LVN >= d.u) { SV.inv[k] = inv(k) + n; gifts.push([k, n]); } }
  const chests = Math.floor(starTotal() / 20); let chestGot = false;
  if (chests > (SV.chest | 0)) { SV.chest = chests; chestGot = true; for (const [k, d] of Object.entries(BOOST)) if (unlocked() >= d.u) { SV.inv[k] = inv(k) + 2; gifts.push([k, 2]); } }
  persist();
  await wait(300); if (screen !== 'game') return;
  $('wTitle').textContent = L.kind === 'boss' || L.kind === 'bigboss' ? 'ボス現場 開通！' : 'ステージ ' + LVN + ' 開通！';
  $('wScore').textContent = G.score.toLocaleString(); $('wBest').textContent = G.score > prevBest && prevBest ? 'ベスト更新！' : prevBest ? 'ベスト ' + prevBest.toLocaleString() : '';
  $('wSub').textContent = '山札のこり ' + left + ' 枚・最大連続 ' + G.best;
  $('wGift').innerHTML = gifts.length ? (chestGot ? '★宝箱！ ' : 'ボス初クリア！ ') + gifts.map(([k, n]) => BOOST[k].n + '+' + n).join('・') : '';
  $('wNext').hidden = LVN >= LV.length; $('wNext').textContent = LVN >= LV.length ? '全ステージ開通！' : '次のステージへ';
  const si = $('wStars').children; for (let i = 0; i < 3; i++) si[i].className = '';
  $('ovWin').hidden = false; busy = false;
  for (let i = 0; i < stars; i++) setTimeout(() => { si[i].className = 'on'; SFX.star(i); }, 250 + i * 320);
}
function loseSeq() {
  if (!G) return; SV.fails = SV.fails || {}; SV.fails[LVN] = (SV.fails[LVN] | 0) + 1; persist();
  ended = true; G.status = 'lost'; clearTimeout(idleT); SFX.lose();
  $('lLeft').textContent = G.left; $('ovLose').hidden = false;
}
$('wNext').onclick = () => { SFX.tick(); closeOverlays(); if (LVN < LV.length) openStart(LVN + 1); else show('map'); };
$('wMap').onclick = () => { SFX.tick(); closeOverlays(); show('map'); };
$('lRetry').onclick = () => { SFX.tick(); closeOverlays(); startLevel(LVN); };
$('lMap').onclick = () => { SFX.tick(); closeOverlays(); show('map'); };
// pause
function pause() { if (screen !== 'game' || !G || ended) return; paused = true; $('pSound').checked = SV.sound; $('ovPause').hidden = false; }
function resume() { paused = false; $('ovPause').hidden = true; armIdle(); }
$('gPause').onclick = () => { SFX.tick(); pause(); };
$('pResume').onclick = () => { SFX.tick(); resume(); };
$('pRetry').onclick = () => { SFX.tick(); closeOverlays(); startLevel(LVN); };
$('pMap').onclick = () => { SFX.tick(); paused = false; closeOverlays(); show('map'); };
$('pSound').onchange = e => { SV.sound = e.target.checked; persist(); };
function appSleep(v) { try { if (v) iosSessionSleep(); if (BGM) BGM.pause(v || false, v); if (AC) { if (v) AC.suspend(); else AC.resume().then(() => { if (BGM) { BGM.kick(); BGM.pause(false); } }, () => {}); } } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (screen === 'game' && !ended) pause(); persist(); appSleep(true); } else appSleep(false); });
// input: cards react on press (fast), the stock too
T().addEventListener('pointerdown', e => {
  if (e.button > 0) return; const el = e.target.closest('.card.tab, .pile, .mascot'); if (!el) return;
  if (el.classList.contains('pile')) { drawCard(); return; }
  if (el.classList.contains('mascot')) return;
  tapCard(+el.dataset.id);
});
document.addEventListener('keydown', e => { if (screen !== 'game') return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); drawCard(); } else if (e.key === 'z' && (e.ctrlKey || e.metaKey)) useBoost('undo'); });
let rzT = 0; const onResize = () => { clearTimeout(rzT); rzT = setTimeout(() => { if (screen === 'game') fullRender(); else if (screen === 'map') buildMap(); }, 120); };
window.addEventListener('resize', onResize); if (window.visualViewport) visualViewport.addEventListener('resize', onResize);
if (window.ResizeObserver) { let lastS = ''; new ResizeObserver(() => { const t = T(), s = t.clientWidth + 'x' + t.clientHeight; if (s !== lastS) { lastS = s; onResize(); } }).observe(T()); }

// ---------------------------------------------------------------- diagnostics (errors + input log, hidden debug panel)
const DBG = { ev: [], err: [], t0: Date.now() };
function dbgPush(list, item, max) { list.push(item); if (list.length > max) list.shift(); }
function dbgDesc(t) { if (!t || !t.tagName) return String(t); return t.tagName.toLowerCase() + (t.id ? '#' + t.id : '') + (t.className && typeof t.className === 'string' ? '.' + t.className.split(' ')[0] : ''); }
['pointerdown', 'pointerup', 'pointercancel', 'touchstart', 'touchend', 'click'].forEach(type => document.addEventListener(type, e => {
  const p = e.touches ? (e.changedTouches && e.changedTouches[0]) : e;
  dbgPush(DBG.ev, ((Date.now() - DBG.t0) / 1000).toFixed(2) + ' ' + type + (e.pointerType ? '(' + e.pointerType + ')' : '') + ' ' + dbgDesc(e.target) + ' ' + (p && p.clientX != null ? Math.round(p.clientX) + ',' + Math.round(p.clientY) : ''), 40);
}, { capture: true, passive: true }));
function showErr(msg) {
  dbgPush(DBG.err, ((Date.now() - DBG.t0) / 1000).toFixed(1) + ' ' + msg, 20);
  try { const t = $('errToast'); if (t) { t.textContent = '⚠ エラー: ' + String(msg).slice(0, 140); t.hidden = false; clearTimeout(showErr.t); showErr.t = setTimeout(() => { t.hidden = true; }, 6000); } } catch (e) {}
}
window.addEventListener('error', e => showErr((e.message || 'error') + (e.filename ? ' @' + String(e.filename).split('/').pop() + ':' + e.lineno : '')));
window.addEventListener('unhandledrejection', e => showErr('promise: ' + (e.reason && (e.reason.message || e.reason))));
function dbgReport() {
  const lines = [], add = s => lines.push(s);
  add('v' + VERSION + ' ' + (IS_APP ? 'APP(file:)' : 'WEB') + ' ' + location.protocol);
  try { if (BGM && BGM.info) add('bgm want ' + BGM.current + ' ' + JSON.stringify(BGM.info())); } catch (e) {}
  add(navigator.userAgent);
  add('view ' + innerWidth + 'x' + innerHeight + ' dpr ' + devicePixelRatio + ' touch ' + (navigator.maxTouchPoints || 0) + ' PE ' + ('PointerEvent' in window));
  add('screen ' + screen + ' stage ' + LVN + ' paused ' + paused + ' status ' + (G ? G.status : '-') + ' ls ' + (() => { try { localStorage.setItem('__t', '1'); return 'ok'; } catch (e) { return 'NO'; } })());
  if (G && M) add('cards left ' + G.left + ' stock ' + G.stock.length + ' streak ' + G.streak + ' card ' + M.cw + 'x' + M.ch + ' table ' + Math.round(M.W) + 'x' + Math.round(M.H));
  add('--- errors'); DBG.err.forEach(add); add('--- input (latest last)'); DBG.ev.forEach(add);
  return lines.join('\n');
}
function openDebug() { $('dbgText').textContent = dbgReport(); $('ovDebug').hidden = false; }
let verTaps = [];
function verTap() { const n = Date.now(); verTaps = verTaps.filter(t => n - t < 2500); verTaps.push(n); if (verTaps.length >= 5) { verTaps = []; openDebug(); } }

// ---------------------------------------------------------------- menu
let menuTab = 'set';
function openMenu(tab) { if (tab) menuTab = tab; SFX.tick(); renderMenu(); $('ovMenu').hidden = false; }
function closeMenu() { $('ovMenu').hidden = true; }
function swRow(label, sub, key, dis) { return '<div class="mrow"><span>' + label + (sub ? '<small>' + sub + '</small>' : '') + '</span><button class="sw' + (SV[key] ? ' on' : '') + '" data-sw="' + key + '" ' + (dis ? 'disabled' : '') + ' aria-label="' + label + '"></button></div>'; }
function segRow(label, sub, key, opts) { return '<div class="mrow"><span>' + label + (sub ? '<small>' + sub + '</small>' : '') + '</span><div class="seg">' + opts.map(([v, t]) => '<button data-seg="' + key + '" data-v="' + v + '" class="' + (String(SV[key]) === String(v) ? 'on' : '') + '">' + t + '</button>').join('') + '</div></div>'; }
function renderMenu() {
  document.querySelectorAll('#muTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === menuTab));
  const c = cur(), B = $('muBody'); let h = '';
  if (menuTab === 'set') {
    h += swRow('効果音', 'カードをめくる音など', 'sound');
    h += swRow('BGM', 'オリジナルのオールドジャズ', 'bgm');
    h += '<div class="mrow"><span>BGMの音量</span><input type="range" id="muVol" min="0" max="100" value="' + Math.round(SV.bgmVol * 100) + '" style="width:46%"></div>';
    h += swRow('バイブ', IS_APP ? 'アプリ版では使えません（権限なしのため）' : 'カードを取るとブルッ（対応端末のみ）', 'vib', IS_APP);
    h += segRow('アニメの速さ', '', 'fast', [[false, 'ふつう'], [true, 'はやい']]);
    if (BGM) h += '<h4>BGM一覧</h4>' + Object.values(BGM.TRACKS).map(t => '<div class="mrow"><span>♪ ' + t.title + '<small>' + t.scene + '</small></span></div>').join('');
  } else if (menuTab === 'how') {
    h += '<h4>🃏 ルール（トライピークス）</h4><p>下の山札の一番上のカードと<b>数字が1つちがい</b>のカードをタップすると取れるよ（例：7なら6か8）。<b>KとAもつながる</b>。マークは関係なし。</p>';
    h += '<p>上にカードが重なっていないカードだけ取れる。重なりがなくなると裏向きのカードが表になるよ。</p>';
    h += '<p>置けるカードがないときは<b>山札をタップ</b>して1枚めくろう（連続はリセット）。場のカードを全部取ったら開通！</p>';
    h += '<h4>⭐ 星</h4><p>クリアで★1。山札を多くのこしてクリアすると★2・★3（アイテムやサービスで足した山札は数えないよ）。のこった山札は1枚500点のボーナス。</p>';
    h += '<h4>💝 つまったら</h4><p>山札がなくなっても、1回のチャレンジにつき1回だけ<b>無料で山札+5</b>で続けられるよ。失敗するたびに次の挑戦で山札が+2枚（最大+6）サービスされ、クリアするとリセット。';
    h += '<h4>🔥 連続ボーナス</h4><p>山札をめくらずに続けて取ると連続アップ。' + STREAK_CARD + '連続ごとに山札+1枚、' + STREAK_WILD + '連続でワイルドカード！</p>';
    h += '<h4>🚧 とくべつなカード</h4>';
    h += '<div class="mrow"><span class="ico">' + LOCK_SVG + '</span><span>鍵つきカード<small>🔑のカードを取ると開く。それまでは取れない（ステージ' + firstLock() + '〜）</small></span></div>';
    h += '<div class="mrow"><span class="ico">' + KEY_SVG + '</span><span>鍵のカード<small>取ると、そのステージの鍵が全部開く</small></span></div>';
    h += '<div class="mrow"><span class="ico bandico"></span><span>結束バンド<small>1回目でバンドが切れて、2回目で取れる（ステージ' + firstBand() + '〜）</small></span></div>';
    h += '<div class="mrow"><span class="ico">👑</span><span>ボス現場<small>10ステージごと。初クリアでアイテムがもらえる</small></span></div>';
    h += '<div class="mrow"><span class="ico">☕</span><span>ひと休み<small>カードが全部見えているやさしいステージ</small></span></div>';
  } else if (menuTab === 'item') {
    h += '<p>アイテムは買えません。遊んでもらおう！<br>・はじめから5個ずつ持っているよ<br>・ボス初クリアで+2、大ボス初クリアで+5<br>・★を20個集めるごとに宝箱で+2</p>';
    h += Object.entries(BOOST).map(([k, d]) => '<div class="mrow' + (c >= d.u ? '' : ' lock') + '"><span class="ico">' + ICON[k] + '</span><span>' + d.n + '<small>' + d.d + (c >= d.u ? '' : '（ステージ' + d.u + 'で解放）') + '</small></span><b class="cnt">' + (c >= d.u ? '×' + inv(k) : '🔒') + '</b></div>').join('');
    h += '<p style="font-size:12px;opacity:.8">※ワイルド・山札+5を使ったあとは、それより前には戻せません。</p>';
  } else if (menuTab === 'rec') {
    const cleared = Object.keys(SV.stars).filter(k => SV.stars[k] > 0).length, three = Object.values(SV.stars).filter(v => v >= 3).length;
    let boss = 0; for (const k in SV.stars) { const l = LV[k - 1]; if (l && SV.stars[k] && (l.kind === 'boss' || l.kind === 'bigboss')) boss++; }
    const nB = LV.filter(l => l.kind === 'boss' || l.kind === 'bigboss').length, best = Object.values(SV.best).reduce((a, b) => a + b, 0);
    h += '<div class="stat"><div><b>★' + starTotal() + '</b><small>/ ' + LV.length * 3 + '</small></div><div><b>' + cleared + '</b><small>クリア / ' + LV.length + '</small></div><div><b>' + three + '</b><small>★3つのステージ</small></div><div><b>' + boss + '</b><small>ボス撃破 / ' + nB + '</small></div><div><b>' + (SV.bestStreak | 0) + '</b><small>最大連続</small></div><div><b>' + best.toLocaleString() + '</b><small>ベストスコア合計</small></div></div>';
    h += '<p style="text-align:center;margin-top:10px">いまの現場：<b>' + AREAS[Math.min(AREAS.length - 1, Math.floor((c - 1) / 10))].name + '</b>（ステージ' + c + '）<br>次の宝箱まで ★あと' + (30 - starTotal() % 30) + '</p>';
  } else if (menuTab === 'area') {
    h += AREAS.map((a, i) => { const f = i * 10 + 1, ok = f <= c; return '<button class="abtn" data-area="' + i + '" ' + (ok ? '' : 'disabled') + ' style="background:linear-gradient(90deg,' + a.top + ',' + a.bot + ')">' + (ok ? '📍' : '🔒') + ' ' + a.name + '<small>ステージ' + f + '〜' + Math.min(LV.length, f + 9) + '</small></button>'; }).join('');
  }
  B.innerHTML = h; B.scrollTop = 0;
  B.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => { const k = b.dataset.sw; SV[k] = !SV[k]; persist(); if (k === 'bgm' || k === 'sound') bgmApply(); if (k === 'sound') $('mSound').textContent = SV.sound ? '🔊' : '🔈'; if (k === 'vib' && SV.vib) buzz(30); SFX.tick(); renderMenu(); });
  B.querySelectorAll('[data-seg]').forEach(b => b.onclick = () => { const k = b.dataset.seg, v = b.dataset.v; SV[k] = v === 'true' ? true : v === 'false' ? false : v; if (k === 'fast') { SPD = SV.fast ? 0.7 : 1; setSpeedVar(); } persist(); SFX.tick(); renderMenu(); });
  const vol = $('muVol'); if (vol) { vol.oninput = () => { SV.bgmVol = vol.value / 100; bgmApply(); }; vol.onchange = () => persist(); }
  B.querySelectorAll('[data-area]').forEach(b => b.onclick = () => { SFX.tick(); closeMenu(); const sc = $('mapScroll'), [, y] = mapPos(+b.dataset.area * 10); sc.scrollTo({ top: clamp(y - sc.clientHeight * 0.6, 0, MAP.H), behavior: 'auto' }); });
}
$('mMenu').onclick = () => openMenu();
$('muClose').onclick = () => { SFX.tick(); closeMenu(); };
$('muTabs').onclick = e => { const b = e.target.closest('button'); if (b) { menuTab = b.dataset.t; SFX.tick(); renderMenu(); } };
$('muJump').onclick = () => { closeMenu(); $('mJump').onclick(); };
$('muTitle').onclick = () => { SFX.tick(); closeMenu(); show('title'); };
$('muVer').textContent = 'イルカのソリティア v' + VERSION + (IS_APP ? '（アプリ版）' : '（WEB版）') + '・広告なし・通信なし';
$('tVer').addEventListener('click', verTap); $('muVer').addEventListener('click', verTap);
$('dbgClose').onclick = () => { $('ovDebug').hidden = true; };
$('dbgRefresh').onclick = () => { $('dbgText').textContent = dbgReport(); };
$('tVer').textContent = 'v' + VERSION + (IS_APP ? ' アプリ版' : '') + '・60ステージ・通信イルカのパズル 第3弾';

// ---------------------------------------------------------------- API (Android back button, app pause/resume, tests)
window.__solitaire = {
  get G() { return G; }, get screen() { return screen; }, get paused() { return paused; }, get level() { return LVN; }, get busy() { return busy; }, get ended() { return ended; },
  set speed(v) { SPD = v; setSpeedVar(); }, get speed() { return SPD; },
  start: (n, seed) => { closeOverlays(); startLevel(n, seed); }, tap: tapCard, draw: drawCard, boost: useBoost, pause, resume, save: persist, get inv() { return SV.inv; }, get save_() { return SV; },
  cardCenter(id) { const el = tabEls.get(id); if (!el) return null; const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.2]; },
  pileCenter() { const r = pile.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; },
  back() { // returns true if handled
    if (!$('ovGift').hidden) { $('gOk').click(); return true; }
    if (!$('ovDebug').hidden) { $('ovDebug').hidden = true; return true; }
    if (!$('ovMenu').hidden) { closeMenu(); return true; }
    if (!$('ovStuck').hidden) { $('kGive').click(); return true; }
    if (!$('ovPause').hidden) { resume(); return true; }
    if (!$('ovStart').hidden) { $('sBack').click(); return true; }
    if (!$('ovWin').hidden) { $('wMap').click(); return true; }
    if (!$('ovLose').hidden) { $('lMap').click(); return true; }
    if (screen === 'game') { pause(); return true; }
    if (screen === 'map') { show('title'); return true; }
    return false;
  },
  reset() { const snd = SV.sound; SV = DEF(); SV.sound = snd; persist(); },
  unlockTo(n) { for (let i = 1; i < n; i++) SV.stars[i] = SV.stars[i] || 1; persist(); },
  setInv(o) { Object.assign(SV.inv, o); for (const k in o) SV.got[k] = 1; persist(); if (G) buildBoostBar(); },
  open(n) { openStart(n); }, show,
  version: VERSION, debug: () => dbgReport(), openDebug, get bgm() { return BGM && BGM.current; }, get bgmInfo() { return BGM && BGM.info ? BGM.info() : null; },
  appPause() { pause(); persist(); appSleep(true); }, appResume() { appSleep(false); },
};
show('title');
})();
