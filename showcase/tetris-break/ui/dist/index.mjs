import { jsxs as p, jsx as u, Fragment as oe } from "react/jsx-runtime";
import { PageHeader as rt, Btn as C, Card as ce, CardTitle as ye } from "@kirocrew/app-sdk/ui";
import { Play as le, Loader2 as it, RotateCcw as ve, Pause as at, Volume2 as ot, VolumeX as ct, Music as lt } from "lucide-react";
import { useRef as k, useState as E, useCallback as P, useEffect as x } from "react";
const xe = "tetris-break:sound", we = "tetris-break:music", be = 0.5, ut = 0.6, dt = 0.16, ht = 0.25, ft = 50;
function Se(t, e) {
  try {
    const n = window.localStorage.getItem(t);
    return n === null ? e : n === "1";
  } catch {
    return e;
  }
}
function Te(t, e) {
  try {
    window.localStorage.setItem(t, e ? "1" : "0");
  } catch {
  }
}
function G(t) {
  return 440 * Math.pow(2, (t - 69) / 12);
}
const mt = [
  [76, 1],
  [71, 0.5],
  [72, 0.5],
  [74, 1],
  [72, 0.5],
  [71, 0.5],
  [69, 1],
  [69, 0.5],
  [72, 0.5],
  [76, 1],
  [74, 0.5],
  [72, 0.5],
  [71, 1.5],
  [72, 0.5],
  [74, 1],
  [76, 1],
  [72, 1],
  [69, 1],
  [69, 1],
  [0, 1],
  [0, 0.5],
  [74, 1],
  [77, 0.5],
  [81, 1],
  [79, 0.5],
  [77, 0.5],
  [76, 1.5],
  [72, 0.5],
  [76, 1],
  [74, 0.5],
  [72, 0.5],
  [71, 1],
  [71, 0.5],
  [72, 0.5],
  [74, 1],
  [76, 1],
  [72, 1],
  [69, 1],
  [69, 1],
  [0, 1]
], pt = [40, 45, 40, 45, 38, 36, 40, 45];
function gt() {
  const t = [];
  let e = 0;
  for (const [n, i] of mt)
    n > 0 && t.push({ beat: e, midi: n, len: i, voice: "lead" }), e += i;
  return pt.forEach((n, i) => {
    for (let a = 0; a < 8; a++)
      t.push({ beat: i * 4 + a * 0.5, midi: a % 2 === 0 ? n : n + 12, len: 0.5, voice: "bass" });
  }), t.sort((n, i) => n.beat - i.beat), { notes: t, beats: e };
}
const H = gt();
class yt {
  constructor() {
    this.soundOn = Se(xe, !0), this.musicOn = Se(we, !0), this.ctx = null, this.master = null, this.sfx = null, this.music = null, this.timer = 0, this.pos = 0, this.loops = 0, this.anchorBeat = 0, this.anchorTime = 0, this.beatSec = 60 / 140, this.tick = () => {
      const e = this.ctx, n = this.music;
      if (!e || !n) return;
      const i = e.currentTime + ht;
      for (; ; ) {
        const a = H.notes[this.pos], c = this.timeOf(this.loops * H.beats + a.beat);
        if (c > i) break;
        c >= e.currentTime - 0.05 && this.note(e, n, a, c), this.pos += 1, this.pos >= H.notes.length && (this.pos = 0, this.loops += 1);
      }
    };
  }
  // Create or wake the audio context. Call it from a key press or click.
  unlock() {
    if (!this.ctx) {
      const e = window.AudioContext ?? window.webkitAudioContext;
      if (!e) return;
      try {
        this.ctx = new e();
      } catch {
        return;
      }
      this.master = this.ctx.createGain(), this.master.gain.value = this.soundOn ? be : 0, this.master.connect(this.ctx.destination), this.sfx = this.ctx.createGain(), this.sfx.gain.value = ut, this.sfx.connect(this.master);
    }
    this.ctx.state === "suspended" && this.ctx.resume().catch(() => {
    });
  }
  setSoundOn(e) {
    this.soundOn = e, Te(xe, e), this.ctx && this.master && this.master.gain.setValueAtTime(e ? be : 0, this.ctx.currentTime), e || this.stopMusic();
  }
  setMusicOn(e) {
    this.musicOn = e, Te(we, e), e || this.stopMusic();
  }
  // Music speeds up a little with each level.
  setLevel(e) {
    const i = 60 / Math.min(200, 140 + (Math.max(1, e) - 1) * 6);
    if (i !== this.beatSec) {
      if (this.music) {
        const a = this.loops * H.beats + H.notes[this.pos].beat;
        this.anchorTime = this.timeOf(a), this.anchorBeat = a;
      }
      this.beatSec = i;
    }
  }
  startMusic() {
    if (this.music || !this.soundOn || !this.musicOn) return;
    const e = this.ctx;
    !e || !this.master || (this.music = e.createGain(), this.music.gain.value = dt, this.music.connect(this.master), this.pos = 0, this.loops = 0, this.anchorBeat = 0, this.anchorTime = e.currentTime + 0.05, this.timer = window.setInterval(this.tick, ft), this.tick());
  }
  stopMusic() {
    this.timer && window.clearInterval(this.timer), this.timer = 0;
    const e = this.music;
    if (this.music = null, !e || !this.ctx) return;
    const n = this.ctx.currentTime;
    e.gain.cancelScheduledValues(n), e.gain.setValueAtTime(e.gain.value, n), e.gain.linearRampToValueAtTime(0, n + 0.05), window.setTimeout(() => e.disconnect(), 400);
  }
  move() {
    this.tone(220, 0.04, { type: "square", vol: 0.05 });
  }
  turn() {
    this.tone(440, 0.06, { type: "square", vol: 0.06, slide: 660 });
  }
  soft() {
    this.tone(150, 0.03, { type: "triangle", vol: 0.06 });
  }
  land() {
    this.tone(160, 0.08, { type: "triangle", vol: 0.18, slide: 90 });
  }
  hardDrop() {
    this.noise(0.12, 0.3, 900), this.tone(110, 0.15, { type: "sine", vol: 0.35, slide: 50 });
  }
  // More lines, more notes: 2 for a single up to a full arpeggio and a sparkle for four.
  clear(e) {
    [72, 76, 79, 84].slice(0, Math.min(4, e + 1)).forEach((i, a) => this.tone(G(i), 0.18, { type: "square", vol: 0.08, delay: a * 0.06 })), e >= 4 && this.tone(G(96), 0.3, { type: "triangle", vol: 0.1, delay: 0.3 });
  }
  levelUp() {
    [67, 71, 74, 79].forEach((e, n) => this.tone(G(e), 0.16, { type: "triangle", vol: 0.14, delay: 0.25 + n * 0.07 }));
  }
  gameOver() {
    [64, 60, 57, 52].forEach((e, n) => this.tone(G(e), n === 3 ? 0.6 : 0.25, { type: "triangle", vol: 0.16, delay: n * 0.18 }));
  }
  timeOf(e) {
    return this.anchorTime + (e - this.anchorBeat) * this.beatSec;
  }
  note(e, n, i, a) {
    const c = i.len * this.beatSec * 0.9, o = e.createOscillator(), h = e.createGain();
    o.type = i.voice === "lead" ? "square" : "triangle", o.frequency.setValueAtTime(G(i.midi), a);
    const N = i.voice === "lead" ? 0.35 : 0.5;
    h.gain.setValueAtTime(1e-4, a), h.gain.exponentialRampToValueAtTime(N, a + 0.01), h.gain.exponentialRampToValueAtTime(1e-4, a + c), o.connect(h), h.connect(n), o.start(a), o.stop(a + c + 0.02);
  }
  tone(e, n, i = {}) {
    const a = this.ctx;
    if (!a || !this.sfx || !this.soundOn) return;
    const c = a.currentTime + (i.delay ?? 0), o = a.createOscillator(), h = a.createGain();
    o.type = i.type ?? "square", o.frequency.setValueAtTime(e, c), i.slide && o.frequency.exponentialRampToValueAtTime(i.slide, c + n), h.gain.setValueAtTime(1e-4, c), h.gain.exponentialRampToValueAtTime(i.vol ?? 0.1, c + 5e-3), h.gain.exponentialRampToValueAtTime(1e-4, c + n), o.connect(h), h.connect(this.sfx), o.start(c), o.stop(c + n + 0.02);
  }
  noise(e, n, i) {
    const a = this.ctx;
    if (!a || !this.sfx || !this.soundOn) return;
    const c = a.currentTime, o = Math.max(1, Math.floor(a.sampleRate * e)), h = a.createBuffer(1, o, a.sampleRate), N = h.getChannelData(0);
    for (let b = 0; b < o; b++) N[b] = Math.random() * 2 - 1;
    const O = a.createBufferSource();
    O.buffer = h;
    const w = a.createBiquadFilter();
    w.type = "lowpass", w.frequency.value = i;
    const R = a.createGain();
    R.gain.setValueAtTime(n, c), R.gain.exponentialRampToValueAtTime(1e-4, c + e), O.connect(w), w.connect(R), R.connect(this.sfx), O.start(c), O.stop(c + e + 0.02);
  }
}
const y = new yt(), Ee = "/apps/tetris-break/api/scores", W = "/apps/tetris-break/api/game";
async function J(t, e, n) {
  let i;
  try {
    i = await fetch(e, {
      method: t,
      credentials: "same-origin",
      headers: n === void 0 ? { Accept: "application/json" } : { Accept: "application/json", "Content-Type": "application/json" },
      body: n === void 0 ? void 0 : JSON.stringify(n)
    });
  } catch (o) {
    throw { message: o instanceof Error ? o.message : "Failed to fetch", status: 0, body: null };
  }
  const a = await i.text();
  let c = null;
  if (a)
    try {
      c = JSON.parse(a);
    } catch {
      c = a;
    }
  if (!i.ok)
    throw { message: `HTTP ${i.status}`, status: i.status, body: c };
  return c;
}
const vt = {
  get: (t) => J("GET", t),
  post: (t, e) => J("POST", t, e),
  put: (t, e) => J("PUT", t, e),
  del: (t) => J("DELETE", t)
}, xt = 1500, wt = 400, bt = 4, St = 1e3, M = 10, A = 20, Tt = 10, ke = 14, Et = 72;
function Me(t) {
  return Math.max(230, Math.min(420, Math.round(t * 8)));
}
function kt(t) {
  return Math.max(13, Math.min(22, Math.round(t * 0.5)));
}
const Mt = [
  { keys: ["←", "→"], does: "Move the piece left or right" },
  { keys: ["↓"], does: "Drop faster (1 point a row)" },
  { keys: ["↑", "X"], does: "Turn the piece right" },
  { keys: ["Z"], does: "Turn the piece left" },
  { keys: ["Space"], does: "Drop to the bottom (2 points a row)" },
  { keys: ["P", "Esc"], does: "Pause or resume" },
  { keys: ["M"], does: "Sound on or off" },
  { keys: ["Enter"], does: "Start or play again" }
];
function At({ label: t }) {
  return /* @__PURE__ */ u(
    "kbd",
    {
      style: {
        display: "inline-block",
        minWidth: "1.7em",
        padding: "0 0.35em",
        textAlign: "center",
        fontFamily: "inherit",
        fontSize: "0.9em",
        lineHeight: 1.5,
        borderRadius: 4,
        border: "1px solid rgba(128,128,128,0.45)",
        borderBottomWidth: 2
      },
      children: t
    }
  );
}
const Q = {
  I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
  O: [[1, 1], [1, 1]],
  T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
  S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
  Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
  J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
  L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]]
}, Nt = Object.keys(Q), X = {
  I: "#38bdf8",
  O: "#facc15",
  T: "#a855f7",
  S: "#4ade80",
  Z: "#f87171",
  J: "#60a5fa",
  L: "#fb923c"
}, Ot = [0, 100, 300, 500, 800];
function Lt(t) {
  const e = [...t];
  for (let n = e.length - 1; n > 0; n--) {
    const i = Math.floor(Math.random() * (n + 1));
    [e[n], e[i]] = [e[i], e[n]];
  }
  return e;
}
function _e(t) {
  return t.bag.length === 0 && (t.bag = Lt(Nt)), t.bag.pop();
}
function Rt() {
  return Array.from({ length: A }, () => Array(M).fill(null));
}
function Ae(t = "idle") {
  const e = {
    board: Rt(),
    piece: null,
    next: "T",
    bag: [],
    score: 0,
    lines: 0,
    level: 1,
    status: t,
    acc: 0
  };
  return e.next = _e(e), e;
}
function Ct(t, e) {
  const n = t.length;
  return t.map((i, a) => t.map((c, o) => e === 1 ? t[n - 1 - o][a] : t[o][n - 1 - a]));
}
function q(t, e, n, i) {
  for (let a = 0; a < e.length; a++)
    for (let c = 0; c < e[a].length; c++) {
      if (!e[a][c]) continue;
      const o = n + c, h = i + a;
      if (o < 0 || o >= M || h >= A || h >= 0 && t[h][o]) return !0;
    }
  return !1;
}
function Pt(t) {
  return Math.max(70, 800 - (t - 1) * 75);
}
function Ie(t) {
  const e = t.next;
  t.next = _e(t);
  const n = Q[e].map((a) => [...a]), i = { type: e, m: n, x: Math.floor((M - n.length) / 2), y: e === "I" ? -1 : 0 };
  t.piece = i, q(t.board, i.m, i.x, i.y) && (t.status = "over");
}
function Ve(t, e = !1) {
  const n = t.piece;
  if (!n) return;
  e || y.land();
  const i = t.level;
  for (let o = 0; o < n.m.length; o++)
    for (let h = 0; h < n.m[o].length; h++) {
      if (!n.m[o][h]) continue;
      const N = n.y + o, O = n.x + h;
      if (N < 0) {
        t.status = "over", t.piece = null;
        return;
      }
      t.board[N][O] = n.type;
    }
  const a = t.board.filter((o) => o.some((h) => !h)), c = A - a.length;
  if (c > 0) {
    const o = Array.from({ length: c }, () => Array(M).fill(null));
    t.board = [...o, ...a], t.score += Ot[c] * t.level, t.lines += c, t.level = 1 + Math.floor(t.lines / 10), y.clear(c), t.level > i && y.levelUp();
  }
  Ie(t);
}
function Ne(t, e = !1) {
  const n = t.piece;
  return n ? q(t.board, n.m, n.x, n.y + 1) ? (Ve(t), !1) : (n.y += 1, e && (t.score += 1, y.soft()), !0) : !1;
}
function Oe(t, e) {
  const n = t.piece;
  n && !q(t.board, n.m, n.x + e, n.y) && (n.x += e, y.move());
}
function Le(t, e) {
  const n = t.piece;
  if (!n) return;
  const i = Ct(n.m, e);
  for (const a of [0, -1, 1, -2, 2])
    if (!q(t.board, i, n.x + a, n.y)) {
      n.m = i, n.x += a, y.turn();
      return;
    }
}
function _t(t) {
  const e = t.piece;
  if (e) {
    for (; !q(t.board, e.m, e.x, e.y + 1); )
      e.y += 1, t.score += 2;
    y.hardDrop(), Ve(t, !0);
  }
}
function It(t) {
  const e = t.piece;
  if (!e) return 0;
  let n = e.y;
  for (; !q(t.board, e.m, e.x, n + 1); ) n += 1;
  return n;
}
function $(t, e, n, i, a, c = 1) {
  t.globalAlpha = c, t.fillStyle = a, t.fillRect(e * i + 1, n * i + 1, i - 2, i - 2), t.globalAlpha = 1;
}
function ze(t) {
  return { board: t.board, piece: t.piece, next: t.next, bag: t.bag, score: t.score, lines: t.lines, level: t.level };
}
function Be(t) {
  const e = t;
  return !!e && Array.isArray(e.board) && e.board.length === A && !!e.piece && typeof e.next == "string" && Q[e.next] !== void 0 && Array.isArray(e.bag);
}
function Vt(t) {
  var i;
  const e = t, n = (e == null ? void 0 : e.game) ?? ((i = e == null ? void 0 : e.data) == null ? void 0 : i.game);
  return Be(n) ? n : null;
}
const ue = "tetris-break:game";
let de = null;
function Z(t) {
  if (!t.piece || t.status !== "playing" && t.status !== "paused") return;
  const e = JSON.stringify(ze(t));
  de = e;
  try {
    window.localStorage.setItem(ue, e);
  } catch {
  }
}
function Re() {
  de = null;
  try {
    window.localStorage.removeItem(ue);
  } catch {
  }
}
function zt() {
  let t = de;
  if (!t)
    try {
      t = window.localStorage.getItem(ue);
    } catch {
      t = null;
    }
  if (!t) return null;
  try {
    const e = JSON.parse(t);
    return Be(e) ? e : null;
  } catch {
    return null;
  }
}
function Ce(t) {
  var i;
  const e = t, n = (e == null ? void 0 : e.scores) ?? ((i = e == null ? void 0 : e.data) == null ? void 0 : i.scores);
  return Array.isArray(n) ? n : [];
}
const Pe = 2, Bt = 700;
function Dt(t) {
  const e = t, n = e == null ? void 0 : e.body, i = typeof n == "string" ? n : typeof (n == null ? void 0 : n.error) == "string" ? n.error : "", a = typeof (e == null ? void 0 : e.message) == "string" ? e.message : typeof (e == null ? void 0 : e.error) == "string" ? e.error : "", c = typeof (e == null ? void 0 : e.status) == "number" ? e.status : 0, o = (i || a).trim(), h = o.toLowerCase();
  return c === 401 || h.includes("unsigned") ? "the game server refused the request. Restart the app in Apps > Library" : c === 403 || h.includes("scope") || h.includes("permission") || h.includes("not allowed") ? "Crew blocked the request. Update or reinstall the app so its permissions apply" : c === 502 || c === 503 || c === 504 || h.includes("failed to fetch") || h.includes("network") ? "the game server is not answering. Make sure the app is enabled" : o ? o.length > 120 ? `${o.slice(0, 117)}...` : o : "an unknown error happened";
}
function Kt() {
  const t = vt, e = k(Ae()), n = k(null), i = k(null), a = k(null), c = k(24), o = k(t);
  o.current = t;
  const h = k(!1), N = k(!1), O = k(!1), w = k(!1), R = k(null), [b, De] = E(24), K = Math.max(16, Math.round(b * 0.8)), [v, qe] = E("idle"), [S, Ue] = E({ score: 0, lines: 0, level: 1 }), [ee, Ge] = E(e.current.next), [_, he] = E([]), [fe, te] = E(!1), [me, He] = E("Player"), [I, j] = E("idle"), [Ke, se] = E(""), [je, ne] = E(!1), [V, Fe] = E(y.soundOn), [F, Ye] = E(y.musicOn), re = P(() => {
    y.unlock();
    const s = !y.soundOn;
    y.setSoundOn(s), Fe(s);
  }, []), We = P(() => {
    y.unlock();
    const s = !y.musicOn;
    y.setMusicOn(s), Ye(s);
  }, []);
  x(() => {
    const s = () => y.unlock();
    return window.addEventListener("pointerdown", s), () => window.removeEventListener("pointerdown", s);
  }, []), x(() => {
    v === "playing" && V && F ? y.startMusic() : y.stopMusic();
  }, [v, V, F]), x(() => () => y.stopMusic(), []), x(() => {
    y.setLevel(S.level);
  }, [S.level]), x(() => {
    v === "over" && y.gameOver();
  }, [v]);
  const T = P(() => {
    const s = e.current;
    s.piece !== R.current && (R.current = s.piece, Z(s)), s.status === "over" && Re(), qe((r) => r === s.status ? r : s.status), Ue((r) => r.score === s.score && r.lines === s.lines && r.level === s.level ? r : { score: s.score, lines: s.lines, level: s.level }), Ge((r) => r === s.next ? r : s.next);
  }, []), ie = P(async () => {
    try {
      const s = await t.get(Ee);
      he(Ce(s)), te(!1);
    } catch {
      te(!0);
    }
  }, [t]);
  x(() => {
    ie();
  }, [ie]), x(() => {
    let s = !0;
    const r = (f) => {
      e.current = { ...f, status: "paused", acc: 0 }, R.current = e.current.piece, w.current = !0, ne(!0), T();
    };
    return (async () => {
      const f = zt();
      if (f && e.current.status === "idle") {
        r(f), h.current = !0;
        return;
      }
      for (let m = 0; m < bt && s; m++)
        try {
          const l = Vt(await o.current.get(W));
          s && l && e.current.status === "idle" && r(l);
          break;
        } catch {
          await new Promise((l) => window.setTimeout(l, St));
        }
      s && (h.current = !0);
    })(), () => {
      s = !1;
    };
  }, [T]);
  const B = P(async () => {
    if (h.current) {
      if (N.current) {
        O.current = !0;
        return;
      }
      N.current = !0;
      try {
        do {
          O.current = !1;
          const s = e.current;
          if (s.status === "playing" || s.status === "paused") {
            if (s.piece)
              try {
                await o.current.put(W, { game: ze(s) });
              } catch {
              }
          } else if (s.status === "over" && w.current) {
            w.current = !1;
            try {
              await o.current.del(W);
            } catch {
              w.current = !0;
            }
          }
        } while (O.current);
      } finally {
        N.current = !1;
      }
    }
  }, []);
  x(() => {
    const s = window.setInterval(() => {
      const r = e.current.status;
      r === "playing" && (w.current = !0), (r === "playing" || r === "over") && B();
    }, xt);
    return () => window.clearInterval(s);
  }, [B]), x(() => {
    const s = window.setInterval(() => {
      e.current.status === "playing" && Z(e.current);
    }, wt);
    return () => window.clearInterval(s);
  }, []), x(() => {
    v === "paused" && (w.current = !0), (v === "paused" || v === "over") && B();
  }, [v, B]), x(() => {
    const s = () => {
      const r = e.current;
      r.status === "playing" && (r.status = "paused"), Z(r), r.piece && r.status === "paused" && (w.current = !0), B();
    };
    return window.addEventListener("pagehide", s), () => {
      window.removeEventListener("pagehide", s), s();
    };
  }, [B]), x(() => {
    const s = a.current;
    if (!s) return;
    const r = () => {
      const m = Math.floor((s.clientHeight - 8) / A), l = s.clientWidth - 48 - 24;
      let d = Math.min(Et, m);
      for (; d > ke && d * M + Me(d) > l; ) d -= 1;
      d = Math.max(ke, d), c.current = d, De(d);
    };
    r();
    const f = new ResizeObserver(r);
    return f.observe(s), () => f.disconnect();
  }, []);
  const pe = P(() => {
    const s = n.current, r = s == null ? void 0 : s.getContext("2d");
    if (!s || !r) return;
    const f = c.current, m = e.current;
    r.clearRect(0, 0, s.width, s.height), r.fillStyle = "#12151c", r.fillRect(0, 0, s.width, s.height), r.strokeStyle = "rgba(255,255,255,0.05)", r.lineWidth = 1;
    for (let d = 1; d < M; d++)
      r.beginPath(), r.moveTo(d * f + 0.5, 0), r.lineTo(d * f + 0.5, A * f), r.stroke();
    for (let d = 1; d < A; d++)
      r.beginPath(), r.moveTo(0, d * f + 0.5), r.lineTo(M * f, d * f + 0.5), r.stroke();
    for (let d = 0; d < A; d++)
      for (let g = 0; g < M; g++) {
        const L = m.board[d][g];
        L && $(r, g, d, f, X[L]);
      }
    const l = m.piece;
    if (l && m.status !== "over") {
      const d = It(m);
      for (let g = 0; g < l.m.length; g++)
        for (let L = 0; L < l.m[g].length; L++)
          l.m[g][L] && (d + g >= 0 && $(r, l.x + L, d + g, f, X[l.type], 0.22), l.y + g >= 0 && $(r, l.x + L, l.y + g, f, X[l.type]));
    }
  }, []);
  x(() => {
    let s = 0, r = performance.now();
    const f = (m) => {
      const l = e.current, d = Math.min(m - r, 250);
      if (r = m, l.status === "playing") {
        l.acc += d;
        const g = Pt(l.level);
        for (; l.acc >= g && l.status === "playing"; )
          l.acc -= g, Ne(l);
        T();
      }
      pe(), s = requestAnimationFrame(f);
    };
    return s = requestAnimationFrame(f), () => cancelAnimationFrame(s);
  }, [pe, T]), x(() => {
    const s = i.current, r = s == null ? void 0 : s.getContext("2d");
    if (!s || !r) return;
    const f = K;
    r.clearRect(0, 0, s.width, s.height), r.fillStyle = "#12151c", r.fillRect(0, 0, s.width, s.height);
    const m = Q[ee], l = [];
    m.forEach((z, ae) => z.forEach((st, nt) => {
      st && l.push([nt, ae]);
    }));
    const d = l.map((z) => z[0]), g = l.map((z) => z[1]), L = Math.max(...d) - Math.min(...d) + 1, Qe = Math.max(...g) - Math.min(...g) + 1, et = (s.width / f - L) / 2 - Math.min(...d), tt = (s.height / f - Qe) / 2 - Math.min(...g);
    for (const [z, ae] of l) $(r, z + et, ae + tt, f, X[ee]);
  }, [ee, K]);
  const U = P(() => {
    const s = Ae("playing");
    Ie(s), e.current = s, R.current = s.piece, Re(), w.current && (w.current = !1, Promise.resolve(o.current.del(W)).catch(() => {
    })), j("idle"), se(""), ne(!1), T();
  }, [T]), Y = P(() => {
    const s = e.current;
    s.status === "playing" ? s.status = "paused" : s.status === "paused" && (s.status = "playing"), ne(!1), T();
  }, [T]);
  x(() => {
    const s = (r) => {
      const f = r.target;
      if (f && (f.tagName === "INPUT" || f.tagName === "TEXTAREA")) return;
      y.unlock();
      const m = e.current, l = r.key, d = l.toLowerCase();
      if (d === "m") {
        !r.repeat && !r.metaKey && !r.ctrlKey && !r.altKey && (r.preventDefault(), re());
        return;
      }
      if (d === "p" || l === "Escape") {
        if (r.repeat) return;
        (m.status === "playing" || m.status === "paused") && (r.preventDefault(), Y());
        return;
      }
      if (l === "Enter" && (m.status === "idle" || m.status === "over")) {
        if (f && f.tagName === "BUTTON") return;
        r.preventDefault(), U();
        return;
      }
      if (m.status !== "playing") return;
      const g = ["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", " ", "x", "z"];
      !g.includes(l) && !g.includes(d) || (r.preventDefault(), f && f.tagName === "BUTTON" && f.blur(), l === "ArrowLeft" ? Oe(m, -1) : l === "ArrowRight" ? Oe(m, 1) : l === "ArrowDown" ? Ne(m, !0) && (m.acc = 0) : l === "ArrowUp" || d === "x" ? r.repeat || Le(m, 1) : d === "z" ? r.repeat || Le(m, -1) : l === " " && (r.repeat || _t(m)), T());
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, [U, T, Y, re]), x(() => {
    const s = () => {
      document.hidden && e.current.status === "playing" && (e.current.status = "paused", Z(e.current), T());
    };
    return document.addEventListener("visibilitychange", s), () => document.removeEventListener("visibilitychange", s);
  }, [T]);
  const Je = v === "over" && S.score > 0 && (_.length < Tt || S.score > _[_.length - 1].score), ge = async () => {
    if (I === "saving") return;
    j("saving"), se("");
    const s = {
      name: me.trim() || "Player",
      score: S.score,
      lines: S.lines,
      level: S.level
    };
    let r = null;
    for (let f = 0; f < Pe; f++)
      try {
        const m = await t.post(Ee, s), l = Ce(m);
        l.length > 0 ? (he(l), te(!1)) : await ie(), j("saved");
        return;
      } catch (m) {
        r = m, f < Pe - 1 && await new Promise((l) => window.setTimeout(l, Bt));
      }
    se(Dt(r)), j("error");
  }, Xe = v === "playing" || v === "paused", $e = _.length > 0 ? _[0].score : 0, D = kt(b), Ze = Math.max(11, D - 3);
  return /* @__PURE__ */ p("div", { className: "flex flex-col h-full min-h-0", children: [
    /* @__PURE__ */ u(rt, { title: "Tetris Break", subtitle: "A quick game while your agent works" }),
    /* @__PURE__ */ p("div", { ref: a, className: "flex-1 min-h-0 px-6 pb-4 flex gap-6 items-start justify-center overflow-hidden", children: [
      /* @__PURE__ */ p("div", { className: "relative shrink-0", style: { width: M * b, height: A * b }, children: [
        /* @__PURE__ */ u(
          "canvas",
          {
            ref: n,
            width: M * b,
            height: A * b,
            "aria-label": "Tetris board",
            style: { display: "block", borderRadius: 6, border: "1px solid rgba(255,255,255,0.12)" }
          }
        ),
        v !== "playing" && /* @__PURE__ */ p(
          "div",
          {
            className: "absolute inset-0 flex flex-col items-center justify-center gap-3 text-center",
            style: { background: "rgba(10,12,16,0.78)", color: "#ffffff", borderRadius: 6, padding: 12 },
            children: [
              v === "idle" && /* @__PURE__ */ p(oe, { children: [
                /* @__PURE__ */ u("div", { className: "text-lg font-semibold", children: "Ready?" }),
                /* @__PURE__ */ u("div", { className: "text-sm", children: "New to Tetris? See How to play on the right." }),
                /* @__PURE__ */ p(C, { onClick: U, title: "Start a new game (Enter)", children: [
                  /* @__PURE__ */ u(le, { size: 14 }),
                  " Start (Enter)"
                ] })
              ] }),
              v === "paused" && /* @__PURE__ */ p(oe, { children: [
                /* @__PURE__ */ u("div", { className: "text-lg font-semibold", children: "Paused" }),
                je && /* @__PURE__ */ u("div", { className: "text-sm", children: "Welcome back. Your game was saved." }),
                /* @__PURE__ */ p(C, { onClick: Y, title: "Go on with this game (P or Esc)", children: [
                  /* @__PURE__ */ u(le, { size: 14 }),
                  " Resume (P)"
                ] })
              ] }),
              v === "over" && /* @__PURE__ */ p(oe, { children: [
                /* @__PURE__ */ u("div", { className: "text-lg font-semibold", children: "Game over" }),
                /* @__PURE__ */ p("div", { className: "text-sm", children: [
                  "Score ",
                  S.score
                ] }),
                Je && I !== "saved" && /* @__PURE__ */ p("div", { className: "flex flex-col items-center gap-2", children: [
                  /* @__PURE__ */ u("div", { className: "text-sm", children: "New high score. Enter your name:" }),
                  /* @__PURE__ */ u(
                    "input",
                    {
                      value: me,
                      maxLength: 12,
                      "aria-label": "Name for the high score",
                      onChange: (s) => He(s.target.value),
                      onKeyDown: (s) => {
                        s.key === "Enter" && ge();
                      },
                      className: "px-2 py-1 text-sm rounded",
                      style: { background: "#1f2430", color: "#ffffff", border: "1px solid rgba(255,255,255,0.25)", width: 150 }
                    }
                  ),
                  /* @__PURE__ */ p(C, { onClick: ge, disabled: I === "saving", "aria-busy": I === "saving", children: [
                    I === "saving" && /* @__PURE__ */ u(it, { size: 14, className: "animate-spin" }),
                    "Save score"
                  ] }),
                  I === "error" && /* @__PURE__ */ p("div", { className: "text-xs", role: "alert", style: { maxWidth: M * b - 24 }, children: [
                    "The score was not saved: ",
                    Ke,
                    ". Press Save score to try again."
                  ] })
                ] }),
                I === "saved" && /* @__PURE__ */ u("div", { className: "text-sm", children: "Score saved." }),
                /* @__PURE__ */ p(C, { onClick: U, title: "Start a new game (Enter)", children: [
                  /* @__PURE__ */ u(ve, { size: 14 }),
                  " Play again (Enter)"
                ] })
              ] })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ p(
        "div",
        {
          className: "flex flex-col gap-3 shrink-0 min-h-0",
          style: { width: Me(b), height: A * b, fontSize: D },
          children: [
            /* @__PURE__ */ u(ce, { children: /* @__PURE__ */ p("div", { className: "grid grid-cols-2 gap-x-4 gap-y-1", style: { fontSize: D }, children: [
              /* @__PURE__ */ u("span", { className: "text-muted", children: "Score" }),
              /* @__PURE__ */ u("span", { className: "font-semibold text-right", children: S.score }),
              /* @__PURE__ */ u("span", { className: "text-muted", children: "Level" }),
              /* @__PURE__ */ u("span", { className: "font-semibold text-right", children: S.level }),
              /* @__PURE__ */ u("span", { className: "text-muted", children: "Lines" }),
              /* @__PURE__ */ u("span", { className: "font-semibold text-right", children: S.lines }),
              /* @__PURE__ */ u("span", { className: "text-muted", children: "Best" }),
              /* @__PURE__ */ u("span", { className: "font-semibold text-right", children: Math.max($e, S.score) })
            ] }) }),
            /* @__PURE__ */ p("div", { className: "flex items-center gap-3", children: [
              /* @__PURE__ */ u(
                "canvas",
                {
                  ref: i,
                  width: K * 5,
                  height: K * 3,
                  "aria-label": "Next piece",
                  style: { borderRadius: 6, border: "1px solid rgba(255,255,255,0.12)" }
                }
              ),
              /* @__PURE__ */ p("div", { className: "flex flex-col gap-2", children: [
                /* @__PURE__ */ p(
                  C,
                  {
                    onClick: (s) => {
                      s.currentTarget.blur(), Y();
                    },
                    disabled: !Xe,
                    title: v === "paused" ? "Go on with this game (P or Esc)" : "Stop the game for now (P or Esc)",
                    children: [
                      v === "paused" ? /* @__PURE__ */ u(le, { size: 14 }) : /* @__PURE__ */ u(at, { size: 14 }),
                      v === "paused" ? "Resume" : "Pause"
                    ]
                  }
                ),
                /* @__PURE__ */ p(
                  C,
                  {
                    onClick: (s) => {
                      s.currentTarget.blur(), U();
                    },
                    title: v === "idle" ? "Start a new game (Enter)" : "Throw this game away and start again",
                    children: [
                      /* @__PURE__ */ u(ve, { size: 14 }),
                      " ",
                      v === "idle" ? "Start" : "Restart"
                    ]
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ p("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ p(
                C,
                {
                  onClick: (s) => {
                    s.currentTarget.blur(), re();
                  },
                  "aria-pressed": V,
                  title: "Turn all sound on or off (M)",
                  children: [
                    V ? /* @__PURE__ */ u(ot, { size: 14 }) : /* @__PURE__ */ u(ct, { size: 14 }),
                    V ? "Sound on" : "Sound off"
                  ]
                }
              ),
              /* @__PURE__ */ p(
                C,
                {
                  onClick: (s) => {
                    s.currentTarget.blur(), We();
                  },
                  "aria-pressed": F,
                  disabled: !V,
                  title: V ? "Turn the background music on or off" : "Turn Sound on first to hear music",
                  children: [
                    /* @__PURE__ */ u(lt, { size: 14 }),
                    F ? "Music on" : "Music off"
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ u("div", { className: "flex-1 min-h-0 overflow-hidden", children: /* @__PURE__ */ p(ce, { children: [
              /* @__PURE__ */ u(ye, { children: "High scores" }),
              fe && /* @__PURE__ */ u("p", { className: "text-muted", style: { fontSize: D - 2 }, children: "Scores could not be loaded." }),
              !fe && _.length === 0 && /* @__PURE__ */ u("p", { className: "text-muted", style: { fontSize: D - 2 }, children: "No scores yet. Be the first." }),
              /* @__PURE__ */ u("ol", { className: "flex flex-col gap-0.5", style: { listStyle: "none", padding: 0, margin: 0, fontSize: D - 2 }, children: _.map((s, r) => /* @__PURE__ */ p("li", { className: "flex justify-between gap-2", children: [
                /* @__PURE__ */ p("span", { children: [
                  r + 1,
                  ". ",
                  s.name
                ] }),
                /* @__PURE__ */ p("span", { className: "text-muted", children: [
                  "L",
                  s.level,
                  " · ",
                  s.score
                ] })
              ] }, `${s.name}-${s.score}-${r}`)) })
            ] }) }),
            /* @__PURE__ */ u("div", { className: "shrink-0", children: /* @__PURE__ */ p(ce, { children: [
              /* @__PURE__ */ u(ye, { children: "How to play" }),
              /* @__PURE__ */ p("div", { className: "flex flex-col gap-1", style: { fontSize: Ze }, children: [
                /* @__PURE__ */ u("p", { style: { margin: 0 }, children: "Fill a full row to clear it. Do not let the blocks reach the top." }),
                /* @__PURE__ */ u(
                  "ul",
                  {
                    "aria-label": "Keyboard controls",
                    className: "flex flex-col gap-0.5",
                    style: { listStyle: "none", padding: 0, margin: 0 },
                    children: Mt.map((s) => /* @__PURE__ */ p("li", { className: "flex items-center gap-2", children: [
                      /* @__PURE__ */ u("span", { className: "flex gap-1 shrink-0", style: { width: "5.6em" }, children: s.keys.map((r) => /* @__PURE__ */ u(At, { label: r }, r)) }),
                      /* @__PURE__ */ u("span", { children: s.does })
                    ] }, s.does))
                  }
                ),
                /* @__PURE__ */ u("p", { className: "text-muted", style: { margin: 0 }, children: "The faint shadow shows where the piece will land. The box above shows the next piece." })
              ] })
            ] }) })
          ]
        }
      )
    ] })
  ] });
}
export {
  Kt as default
};
