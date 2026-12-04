import { jsxs as y, jsx as d, Fragment as ae } from "react/jsx-runtime";
import { useNotify as Ae } from "@kirocrew/app-sdk";
import { Trash2 as Le, RotateCcw as he, Loader2 as fe, Check as Me, Undo2 as Re, Plus as Be } from "lucide-react";
import { useRef as E, useState as F, useEffect as Y, Component as Pe, useCallback as le } from "react";
import { Btn as Ee } from "@kirocrew/app-sdk/ui";
const W = "#1F1F1F", Fe = "rgba(31,31,31,0.6)", _ = {
  yellow: { label: "Yellow", bg: "#FFF3A3", edge: "#E6CF55" },
  blue: { label: "Light blue", bg: "#CFE8FF", edge: "#8DBFEA" },
  green: { label: "Light green", bg: "#D3F5D0", edge: "#8CCF86" },
  pink: { label: "Pink", bg: "#FFD6E7", edge: "#EC9DBE" },
  orange: { label: "Orange", bg: "#FFD8A8", edge: "#EDAA5E" },
  purple: { label: "Purple", bg: "#D9C2FF", edge: "#A985E6" },
  lavender: { label: "Lavender", bg: "#ECE4FB", edge: "#C3B3E6" },
  white: { label: "White", bg: "#FFFFFF", edge: "#D4D4D8" },
  grey: { label: "Light grey", bg: "#E4E4E7", edge: "#B4B4BB" }
}, ge = Object.keys(_), re = 360, oe = 320, Ne = 180, Te = 140, ke = 1600, De = 1600, j = 2e4, Oe = 200, Ie = 2e4, _e = [
  { color: "yellow", x: 123, y: 92, w: 360, h: 320 },
  { color: "lavender", x: 265, y: 584, w: 360, h: 320 },
  { color: "purple", x: 3, y: 252, w: 396, h: 582 },
  { color: "purple", x: 614, y: 29, w: 360, h: 320 },
  { color: "blue", x: 566, y: 433, w: 360, h: 320 },
  { color: "orange", x: 750, y: 538, w: 360, h: 320 },
  { color: "orange", x: 1049, y: 97, w: 360, h: 320 },
  { color: "green", x: 1104, y: 402, w: 373, h: 435 }
], ce = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
function D(s, r, o) {
  return Math.max(r, Math.min(o, s));
}
function ze(s) {
  const r = s ? ge.filter((o) => o !== s) : ge;
  return r[Math.floor(Math.random() * r.length)];
}
const ee = 16, ye = 24, Z = 24;
function $e(s, r) {
  return s.x < r.x + r.w + ee && r.x < s.x + s.w + ee && s.y < r.y + r.h + ee && r.y < s.y + s.h + ee;
}
function Ue(s, r, o, u) {
  const f = [], h = Math.max(0, r.x + Z), m = Math.max(0, r.y + Z), w = r.x + r.w - Z - o, C = r.y + r.h - Z - u;
  for (let x = m; x <= C; x += ye)
    for (let b = h; b <= w; b += ye) {
      const z = { x: b, y: x, w: o, h: u };
      s.some((S) => $e(z, S)) || f.push({ x: b, y: x });
    }
  if (f.length > 0) {
    const x = f[Math.floor(Math.random() * f.length)];
    return { x: D(Math.round(x.x), 0, j), y: D(Math.round(x.y), 0, j) };
  }
  const K = s.reduce((x, b) => Math.max(x, b.y + b.h), 0), g = s.length > 0 ? K + ee + Z : m;
  return { x: D(Math.round(h), 0, j), y: D(Math.round(g), 0, j) };
}
function xe() {
  const s = globalThis.crypto;
  return s && typeof s.randomUUID == "function" ? s.randomUUID().replace(/-/g, "") : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
}
function He(s) {
  const r = s;
  if (!r || typeof r.id != "string" || !r.id || typeof r.color != "string" || !(r.color in _)) return null;
  const o = (u, f) => typeof u == "number" && Number.isFinite(u) ? u : f;
  return {
    id: r.id,
    title: typeof r.title == "string" ? r.title : "",
    body: typeof r.body == "string" ? r.body : "",
    color: r.color,
    x: o(r.x, 0),
    y: o(r.y, 0),
    w: D(o(r.w, re), Ne, ke),
    h: D(o(r.h, oe), Te, De),
    created: Math.round(o(r.created, Date.now())),
    updated: Math.round(o(r.updated, Date.now()))
  };
}
function de(s) {
  const r = s, o = r == null ? void 0 : r.body, u = typeof o == "string" ? o : typeof (o == null ? void 0 : o.error) == "string" ? o.error : "", f = typeof (r == null ? void 0 : r.message) == "string" ? r.message : "", h = typeof (r == null ? void 0 : r.status) == "number" ? r.status : 0, m = (u || f).trim(), w = m.toLowerCase();
  return w.includes("timed out") ? "Sticky Board did not answer in time. Make sure the app is enabled in Apps > Library, then press Try again." : h === 401 || w.includes("unsigned") ? "Sticky Board refused the request. Restart the app in Apps > Library." : h === 403 || w.includes("not permitted") || w.includes("not allowed") ? "Crew blocked the request. Update Sticky Board in Apps > Library, then reload this page." : h === 502 || h === 503 || h === 504 || w.includes("failed to fetch") || w.includes("network") ? "The Sticky Board backend is not answering. Make sure the app is enabled in Apps > Library." : m ? m.length > 140 ? `${m.slice(0, 137)}...` : m : "Something went wrong. Try again.";
}
const Xe = 5, ue = 30, We = `
.sb-note input::placeholder, .sb-note textarea::placeholder { color: ${Fe}; opacity: 1; }
.sb-note input:focus, .sb-note textarea:focus { outline: none; }
.sb-note button:focus-visible { outline: 2px solid ${W}; outline-offset: 1px; }
.sb-note.sb-dragging, .sb-note.sb-dragging * { cursor: grabbing !important; user-select: none; }
`;
function je(s) {
  const { boardRef: r, notes: o, focusId: u, onFocused: f, onText: h, onCommit: m, onLayout: w, onColor: C, onDelete: K } = s, g = E(null), x = E(null), b = E({}), [z, S] = F({}), [G, $] = F(null), [q, U] = F(null), [te, H] = F(null), [A, R] = F(null), [B, k] = F({}), T = E(1), J = E({}), v = E(null), ne = E(w);
  ne.current = w;
  const P = (t) => {
    if (B[t] === T.current) return;
    T.current += 1;
    const c = T.current;
    k((a) => ({ ...a, [t]: c }));
  };
  Y(() => {
    if (!u) return;
    const t = J.current[u];
    t && (t.focus(), P(u), f());
  }), Y(() => {
    if (!A) return;
    const t = (a) => {
      const p = a.target;
      v.current && p && v.current.contains(p) || p instanceof Element && p.closest("[data-color-dot]") || R(null);
    }, c = (a) => {
      a.key === "Escape" && R(null);
    };
    return window.addEventListener("pointerdown", t, !0), window.addEventListener("keydown", c), () => {
      window.removeEventListener("pointerdown", t, !0), window.removeEventListener("keydown", c);
    };
  }, [A]);
  const L = (t) => z[t.id] ?? { x: t.x, y: t.y, w: t.w, h: t.h }, O = (t, c) => {
    const a = g.current;
    if (!a) return;
    const p = t - a.sx, e = c - a.sy, n = a.start, i = a.mode === "move" ? { ...n, x: D(n.x + p, 0, j), y: D(n.y + e, 0, j) } : { ...n, w: D(n.w + p, Ne, ke), h: D(n.h + e, Te, De) };
    b.current = { ...b.current, [a.id]: i }, S(b.current);
  }, V = () => {
    const t = g.current;
    if (g.current = null, x.current = null, $(null), !t) return;
    const c = b.current[t.id], a = { ...b.current };
    delete a[t.id], b.current = a, S(a), c && (c.x !== t.start.x || c.y !== t.start.y || c.w !== t.start.w || c.h !== t.start.h) && ne.current(t.id, c);
  };
  Y(() => {
    const t = (a) => {
      var e;
      const p = x.current;
      if (!(!p || a.pointerId !== p.pointerId)) {
        if (!g.current) {
          if (Math.hypot(a.clientX - p.sx, a.clientY - p.sy) < Xe) return;
          g.current = { id: p.id, mode: "move", sx: p.sx, sy: p.sy, start: p.start }, $(p.id);
          const n = document.activeElement;
          n && (n.tagName === "INPUT" || n.tagName === "TEXTAREA") && n.blur(), (e = window.getSelection()) == null || e.removeAllRanges();
        }
        a.preventDefault(), O(a.clientX, a.clientY);
      }
    }, c = (a) => {
      const p = x.current;
      !p || a.pointerId !== p.pointerId || V();
    };
    return window.addEventListener("pointermove", t), window.addEventListener("pointerup", c), window.addEventListener("pointercancel", c), () => {
      window.removeEventListener("pointermove", t), window.removeEventListener("pointerup", c), window.removeEventListener("pointercancel", c);
    };
  }, []);
  const se = (t, c) => {
    if (P(c.id), t.button !== 0) return;
    const a = t.target;
    a && a.closest("button, [data-no-drag]") || (x.current = { id: c.id, sx: t.clientX, sy: t.clientY, pointerId: t.pointerId, start: L(c) }, a && !a.closest("input, textarea") && t.preventDefault());
  }, ie = (t, c) => {
    t.button === 0 && (t.preventDefault(), t.stopPropagation(), t.currentTarget.setPointerCapture(t.pointerId), P(c.id), x.current = null, g.current = { id: c.id, mode: "size", sx: t.clientX, sy: t.clientY, start: L(c) });
  };
  let Q = 0, X = 0;
  for (const t of o) {
    const c = L(t);
    Q = Math.max(Q, c.x + c.w + 160), X = Math.max(X, c.y + c.h + 160);
  }
  return /* @__PURE__ */ y("div", { ref: r, className: "flex-1 min-h-0 overflow-auto relative", "aria-label": "Sticky notes board", children: [
    /* @__PURE__ */ d("style", { children: We }),
    /* @__PURE__ */ d("div", { className: "relative", style: { width: Q, height: X, minWidth: "100%", minHeight: "100%" }, children: o.map((t) => {
      const c = L(t), a = _[t.color], p = te === t.id, e = q === t.id || p || A === t.id;
      return /* @__PURE__ */ y(
        "div",
        {
          className: `sb-note absolute flex flex-col${G === t.id ? " sb-dragging" : ""}`,
          style: {
            left: c.x,
            top: c.y,
            width: c.w,
            height: c.h,
            zIndex: B[t.id] ?? 0,
            background: a.bg,
            color: W,
            fontFamily: ce,
            cursor: "grab",
            border: `1px solid ${a.edge}`,
            borderRadius: 8,
            boxShadow: G === t.id ? "0 10px 24px rgba(0,0,0,0.28)" : p ? `0 0 0 2px ${a.edge}, 0 6px 16px rgba(0,0,0,0.22)` : "0 2px 8px rgba(0,0,0,0.18)"
          },
          onPointerDown: (n) => se(n, t),
          onMouseEnter: () => U(t.id),
          onMouseLeave: () => U((n) => n === t.id ? null : n),
          onFocus: () => H(t.id),
          onBlur: (n) => {
            const i = n.relatedTarget;
            i && n.currentTarget.contains(i) || H((l) => l === t.id ? null : l);
          },
          title: "Click to type, drag to move",
          children: [
            /* @__PURE__ */ y(
              "div",
              {
                className: "flex items-center gap-1 px-2 select-none",
                style: { height: ue, minHeight: ue },
                children: [
                  /* @__PURE__ */ d(
                    "button",
                    {
                      type: "button",
                      "data-color-dot": !0,
                      className: "rounded-full",
                      style: {
                        width: 18,
                        height: 18,
                        background: a.bg,
                        border: `2px solid ${Fe}`,
                        visibility: e ? "visible" : "hidden",
                        cursor: "pointer"
                      },
                      onClick: () => R((n) => n === t.id ? null : t.id),
                      "aria-label": `Note color: ${a.label}. Change color`,
                      "aria-expanded": A === t.id,
                      title: "Change color"
                    }
                  ),
                  /* @__PURE__ */ d("span", { className: "flex-1" }),
                  /* @__PURE__ */ d(
                    "button",
                    {
                      type: "button",
                      className: "p-1 rounded",
                      style: { color: W, visibility: e ? "visible" : "hidden", cursor: "pointer" },
                      onClick: () => K(t.id),
                      "aria-label": "Delete note",
                      title: "Delete note",
                      children: /* @__PURE__ */ d(Le, { size: 15 })
                    }
                  )
                ]
              }
            ),
            A === t.id && /* @__PURE__ */ d(
              "div",
              {
                ref: v,
                role: "group",
                "aria-label": "Note color",
                "data-no-drag": !0,
                className: "absolute flex flex-wrap gap-1.5 p-2 rounded-md",
                style: {
                  top: ue,
                  left: 6,
                  right: 6,
                  zIndex: 2,
                  cursor: "default",
                  background: "#FFFFFF",
                  border: "1px solid #D4D4D8",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.18)"
                },
                children: ge.map((n) => /* @__PURE__ */ d(
                  "button",
                  {
                    type: "button",
                    className: "rounded-full",
                    style: {
                      width: 24,
                      height: 24,
                      background: _[n].bg,
                      cursor: "pointer",
                      border: n === t.color ? `2px solid ${W}` : `1px solid ${_[n].edge}`
                    },
                    onClick: () => {
                      R(null), n !== t.color && C(t.id, n);
                    },
                    "aria-label": _[n].label,
                    "aria-pressed": n === t.color,
                    title: _[n].label
                  },
                  n
                ))
              }
            ),
            /* @__PURE__ */ d(
              "input",
              {
                className: "w-full bg-transparent border-0",
                style: { padding: "0 16px 6px", fontSize: 22, fontWeight: 600, lineHeight: 1.3, color: W, fontFamily: ce, cursor: "text" },
                value: t.title,
                maxLength: Oe,
                placeholder: "Title",
                "aria-label": "Note title",
                onChange: (n) => h(t.id, { title: n.target.value }),
                onBlur: () => m(t.id)
              }
            ),
            /* @__PURE__ */ d(
              "textarea",
              {
                ref: (n) => {
                  J.current[t.id] = n;
                },
                className: "flex-1 min-h-0 w-full bg-transparent border-0",
                style: {
                  padding: "4px 16px 20px",
                  fontSize: 19,
                  lineHeight: 1.5,
                  color: W,
                  fontFamily: ce,
                  cursor: "text",
                  resize: "none",
                  whiteSpace: "pre-wrap",
                  overflowWrap: "break-word"
                },
                value: t.body,
                maxLength: Ie,
                placeholder: "Write a note...",
                "aria-label": "Note text",
                onChange: (n) => h(t.id, { body: n.target.value }),
                onBlur: () => m(t.id)
              }
            ),
            /* @__PURE__ */ d(
              "div",
              {
                className: "absolute",
                "data-no-drag": !0,
                style: {
                  right: 0,
                  bottom: 0,
                  width: 16,
                  height: 16,
                  cursor: "nwse-resize",
                  touchAction: "none",
                  borderRight: `3px solid ${a.edge}`,
                  borderBottom: `3px solid ${a.edge}`,
                  borderBottomRightRadius: 8
                },
                onPointerDown: (n) => ie(n, t),
                onPointerMove: (n) => {
                  var i;
                  ((i = g.current) == null ? void 0 : i.mode) === "size" && O(n.clientX, n.clientY);
                },
                onPointerUp: V,
                onPointerCancel: V,
                "aria-label": "Drag to resize",
                title: "Drag to resize"
              }
            )
          ]
        },
        t.id
      );
    }) })
  ] });
}
class Ye extends Pe {
  constructor() {
    super(...arguments), this.state = { error: null, attempt: 0 }, this.reload = () => this.setState((r) => ({ error: null, attempt: r.attempt + 1 }));
  }
  static getDerivedStateFromError(r) {
    const o = r instanceof Error && r.message ? r.message : "an unknown error";
    return { error: o.length > 140 ? `${o.slice(0, 137)}...` : o };
  }
  componentDidCatch() {
  }
  render() {
    return this.state.error ? /* @__PURE__ */ y("div", { className: "flex flex-col h-full min-h-0 items-center justify-center gap-3 p-6 text-center", children: [
      /* @__PURE__ */ d("div", { className: "text-base font-semibold", children: "Sticky Board stopped" }),
      /* @__PURE__ */ y("div", { className: "text-sm text-muted", role: "alert", children: [
        "The page hit an error: ",
        this.state.error,
        ". Saved notes are safe on disk. Press Reload to open the board again."
      ] }),
      /* @__PURE__ */ y(Ee, { onClick: this.reload, children: [
        /* @__PURE__ */ d(he, { size: 14 }),
        " Reload"
      ] })
    ] }) : /* @__PURE__ */ d("div", { className: "flex flex-col h-full min-h-0", children: this.props.children }, this.state.attempt);
  }
}
function be(s) {
  const { busy: r = !1, disabled: o = !1, onClick: u, icon: f, variant: h, title: m, children: w } = s;
  return /* @__PURE__ */ y(
    Ee,
    {
      onClick: u,
      disabled: r || o,
      "aria-busy": r,
      "aria-disabled": r || o,
      variant: h,
      title: m,
      children: [
        r ? /* @__PURE__ */ d(fe, { size: 14, className: "animate-spin", "aria-hidden": !0 }) : f,
        w
      ]
    }
  );
}
const Se = "#3A834A", Ke = `
.sb-add:focus-visible { outline: 2px solid ${Se}; outline-offset: 2px; }
`, Ce = "/apps/sticky-board/api/notes", Ge = 4, qe = 1e3, Je = 1e4, Ve = 600, Qe = 6e3;
class Ze extends Error {
  constructor(r, o) {
    const u = o;
    super(typeof (u == null ? void 0 : u.error) == "string" ? u.error : typeof o == "string" && o ? o : `HTTP ${r}`), this.name = "ApiError", this.status = r, this.body = o;
  }
}
async function pe(s, r, o, u = !1) {
  const f = await fetch(r, {
    method: s,
    credentials: "same-origin",
    keepalive: u,
    headers: o === void 0 ? {} : { "Content-Type": "application/json" },
    body: o === void 0 ? void 0 : JSON.stringify(o)
  }), h = await f.text().catch(() => "");
  let m = {};
  if (h)
    try {
      m = JSON.parse(h);
    } catch {
      m = h;
    }
  if (!f.ok) throw new Ze(f.status, m);
  return m;
}
const we = (s) => `${Ce}/${encodeURIComponent(s)}`, et = (s) => new Promise((r) => window.setTimeout(r, s));
function tt(s, r) {
  return new Promise((o, u) => {
    const f = window.setTimeout(() => u(new Error("Sticky Board timed out waiting for its backend")), r);
    s.then(
      (h) => {
        window.clearTimeout(f), o(h);
      },
      (h) => {
        window.clearTimeout(f), u(h);
      }
    );
  });
}
function ve({ onClick: s }) {
  return /* @__PURE__ */ y(
    "button",
    {
      type: "button",
      className: "sb-add flex items-center gap-2 rounded-md",
      style: {
        background: Se,
        color: "#FFFFFF",
        border: 0,
        cursor: "pointer",
        padding: "10px 22px",
        fontSize: 16,
        fontWeight: 600,
        lineHeight: 1.2,
        boxShadow: "0 1px 3px rgba(0,0,0,0.2)"
      },
      onClick: s,
      title: "Add a note (Ctrl+N)",
      children: [
        /* @__PURE__ */ d(Be, { size: 20, "aria-hidden": !0 }),
        " Add Note"
      ]
    }
  );
}
function lt() {
  return /* @__PURE__ */ d(Ye, { children: /* @__PURE__ */ d(nt, {}) });
}
function nt() {
  const s = Ae(), r = E(s);
  r.current = s;
  const [o, u] = F("loading"), [f, h] = F(""), [m, w] = F(!1), [C, K] = F([]), g = E([]), [x, b] = F(null), [z, S] = F(0), [G, $] = F({}), [q, U] = F(null), te = E(null), H = E(null), A = E(!1), R = E({}), B = E({}), k = E({}), T = (e) => {
    g.current = e, K(e);
  }, J = (e, n) => {
    const l = (R.current[e] ?? Promise.resolve()).catch(() => {
    }).then(n);
    return R.current[e] = l, l;
  }, v = le((e, n = !1) => {
    window.clearTimeout(k.current[e]), delete k.current[e], !B.current[e] && (B.current[e] = !0, S((i) => i + 1), J(e, async () => {
      B.current[e] = !1;
      const i = g.current.find((l) => l.id === e);
      i && await pe("PUT", we(e), i, n);
    }).then(() => $((i) => {
      if (!i[e]) return i;
      const l = { ...i };
      return delete l[e], l;
    })).catch((i) => {
      B.current[e] = !1, $((l) => ({ ...l, [e]: !0 })), r.current(de(i), { kind: "error" });
    }).finally(() => S((i) => i - 1)));
  }, []), ne = (e) => {
    window.clearTimeout(k.current[e]), k.current[e] = window.setTimeout(() => v(e), Ve);
  }, P = (e, n, i) => {
    T(g.current.map((l) => l.id === e ? n(l) : l)), i ? v(e) : ne(e);
  }, L = le(async () => {
    u("loading"), h(""), w(!0);
    try {
      let e = null;
      for (let n = 0; n < Ge; n++) {
        n > 0 && await et(qe);
        try {
          const i = await tt(pe("GET", Ce), Je), l = Array.isArray(i == null ? void 0 : i.notes) ? i.notes : [];
          if (l.length === 0 && !A.current) {
            A.current = !0;
            const N = Date.now(), M = _e.map((I, me) => ({
              id: xe(),
              title: "",
              body: "",
              color: I.color,
              x: I.x,
              y: I.y,
              w: I.w,
              h: I.h,
              created: N + me,
              updated: N + me
            }));
            T(M), H.current = M[M.length - 1].color, u("open");
            for (const I of M) v(I.id);
            return;
          }
          T(l.map(He).filter((N) => N !== null)), u("open");
          return;
        } catch (i) {
          e = i;
        }
      }
      h(de(e)), u("error");
    } finally {
      w(!1);
    }
  }, [v]);
  Y(() => {
    L();
  }, [L]), Y(() => {
    const e = () => {
      for (const n of Object.keys(k.current)) v(n, !0);
    };
    return window.addEventListener("pagehide", e), () => {
      window.removeEventListener("pagehide", e), e();
    };
  }, [v]);
  const O = le(() => {
    const e = te.current, n = {
      x: (e == null ? void 0 : e.scrollLeft) ?? 0,
      y: (e == null ? void 0 : e.scrollTop) ?? 0,
      w: (e == null ? void 0 : e.clientWidth) ?? re + 48,
      h: (e == null ? void 0 : e.clientHeight) ?? oe + 48
    }, i = Ue(g.current, n, re, oe), l = ze(H.current);
    H.current = l;
    const N = Date.now(), M = {
      id: xe(),
      title: "",
      body: "",
      color: l,
      x: i.x,
      y: i.y,
      w: re,
      h: oe,
      created: N,
      updated: N
    };
    T([...g.current, M]), b(M.id), v(M.id);
  }, [v]);
  Y(() => {
    if (o !== "open") return;
    const e = (n) => {
      (n.ctrlKey || n.metaKey) && !n.shiftKey && !n.altKey && n.key.toLowerCase() === "n" && (n.preventDefault(), O());
    };
    return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
  }, [o, O]);
  const V = (e, n) => {
    P(e, (i) => ({ ...i, ...n, updated: Date.now() }), !1);
  }, se = (e) => {
    k.current[e] !== void 0 && v(e);
  }, ie = (e, n) => {
    P(e, (i) => ({ ...i, x: Math.round(n.x), y: Math.round(n.y), w: Math.round(n.w), h: Math.round(n.h), updated: Date.now() }), !0);
  }, Q = (e, n) => {
    P(e, (i) => ({ ...i, color: n, updated: Date.now() }), !0);
  }, X = () => {
    U((e) => (e && window.clearTimeout(e.timer), null));
  }, t = (e) => {
    const n = g.current.find((l) => l.id === e);
    if (!n) return;
    window.clearTimeout(k.current[e]), delete k.current[e], T(g.current.filter((l) => l.id !== e)), $((l) => {
      if (!l[e]) return l;
      const N = { ...l };
      return delete N[e], N;
    }), X();
    const i = window.setTimeout(() => U((l) => l && l.note.id === e ? null : l), Qe);
    U({ note: n, timer: i }), S((l) => l + 1), J(e, () => pe("DELETE", we(e))).catch((l) => {
      g.current.some((N) => N.id === e) || T([...g.current, n]), r.current(`${de(l)} The note was not deleted.`, { kind: "error" });
    }).finally(() => S((l) => l - 1));
  }, c = () => {
    if (!q) return;
    const e = q.note;
    X(), g.current.some((n) => n.id === e.id) || T([...g.current, e]), v(e.id);
  }, a = () => {
    for (const e of Object.keys(G)) v(e);
  }, p = Object.keys(G).length;
  return /* @__PURE__ */ y("div", { className: "flex flex-col h-full min-h-0", children: [
    /* @__PURE__ */ y("div", { className: "flex flex-wrap items-center gap-3 px-6 pt-5 pb-3", children: [
      /* @__PURE__ */ d("h1", { className: "text-xl font-semibold", style: { margin: 0 }, children: "Sticky Board" }),
      o === "open" && /* @__PURE__ */ d("span", { className: "text-xs text-muted flex items-center gap-1", "aria-live": "polite", children: z > 0 ? /* @__PURE__ */ y(ae, { children: [
        /* @__PURE__ */ d(fe, { size: 12, className: "animate-spin", "aria-hidden": !0 }),
        " Saving..."
      ] }) : p > 0 ? /* @__PURE__ */ d(ae, { children: "Not saved" }) : C.length > 0 ? /* @__PURE__ */ y(ae, { children: [
        /* @__PURE__ */ d(Me, { size: 12, "aria-hidden": !0 }),
        " Saved"
      ] }) : null }),
      o === "open" && p > 0 && /* @__PURE__ */ d(be, { busy: z > 0, onClick: a, icon: /* @__PURE__ */ d(he, { size: 14 }), children: "Retry save" }),
      /* @__PURE__ */ d("span", { className: "flex-1" }),
      o === "open" && /* @__PURE__ */ d("style", { children: Ke }),
      o === "open" && C.length > 0 && /* @__PURE__ */ d(ve, { onClick: O })
    ] }),
    o === "loading" && /* @__PURE__ */ y("div", { className: "flex-1 flex items-center justify-center gap-2 text-sm text-muted", "aria-busy": "true", children: [
      /* @__PURE__ */ d(fe, { size: 14, className: "animate-spin", "aria-hidden": !0 }),
      " Opening Sticky Board..."
    ] }),
    o === "error" && /* @__PURE__ */ y("div", { className: "flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center", children: [
      /* @__PURE__ */ d("div", { className: "text-sm", role: "alert", style: { maxWidth: 560 }, children: f }),
      /* @__PURE__ */ d(be, { busy: m, onClick: L, icon: /* @__PURE__ */ d(he, { size: 14 }), children: "Try again" })
    ] }),
    o === "open" && /* @__PURE__ */ y(
      "div",
      {
        className: "flex-1 min-h-0 flex relative mx-6 mb-4 rounded-md",
        style: { border: "1px solid rgba(128,128,128,0.25)" },
        children: [
          /* @__PURE__ */ d(
            je,
            {
              boardRef: te,
              notes: C,
              focusId: x,
              onFocused: () => b(null),
              onText: V,
              onCommit: se,
              onLayout: ie,
              onColor: Q,
              onDelete: t
            }
          ),
          C.length === 0 && /* @__PURE__ */ y("div", { className: "absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center", style: { pointerEvents: "none" }, children: [
            /* @__PURE__ */ d("div", { style: { pointerEvents: "auto" }, children: /* @__PURE__ */ d(ve, { onClick: O }) }),
            /* @__PURE__ */ d("div", { className: "text-sm text-muted", children: "Add Notes to drag and place them around the Sticky Board" })
          ] }),
          q && /* @__PURE__ */ y(
            "div",
            {
              className: "absolute flex items-center gap-3 rounded-md px-4 py-2 text-sm",
              role: "status",
              style: {
                left: "50%",
                bottom: 16,
                marginLeft: -130,
                width: 260,
                zIndex: 1e5,
                background: "#2A2A2E",
                color: "#FFFFFF",
                boxShadow: "0 4px 14px rgba(0,0,0,0.3)"
              },
              children: [
                /* @__PURE__ */ d("span", { className: "flex-1", children: "Note deleted" }),
                /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    onClick: c,
                    className: "flex items-center gap-1 font-semibold",
                    style: { color: "#FFFFFF", background: "transparent", border: 0, cursor: "pointer" },
                    children: [
                      /* @__PURE__ */ d(Re, { size: 14, "aria-hidden": !0 }),
                      " Undo"
                    ]
                  }
                )
              ]
            }
          )
        ]
      }
    )
  ] });
}
export {
  lt as default
};
