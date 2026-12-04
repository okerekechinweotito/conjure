import { jsx as e, jsxs as a, Fragment as Z } from "react/jsx-runtime";
import { useState as f, useRef as R, useEffect as F, createContext as dt, useContext as ut, useMemo as pt, useCallback as re, useLayoutEffect as ht, Fragment as oe } from "react";
import { LoaderCircle as _, Sparkles as jt, X as Ve, WandSparkles as mt, Cpu as ft, ChevronDown as gt, Check as xt, Ghost as Qe, Plus as bt, MessageSquare as yt, CircleCheck as wt, CircleX as vt, TriangleAlert as Nt, Pause as At, Eye as Ct, ChevronRight as kt, Pencil as Et, Type as zt, Copy as St, ExternalLink as Mt, CircleOff as It, Trash2 as Ut, FolderOpen as Bt } from "lucide-react";
import { useTheme as Yt, useNavBadge as Ft, useNavigate as se, ChatEmbed as we } from "@kirocrew/app-sdk";
import { MarkdownRenderer as ue } from "@kirocrew/app-sdk/ui";
const Dt = "/apps/conjure/api";
class L extends Error {
  constructor(n, r) {
    super(String(r.error ?? `HTTP ${n}`)), this.status = n, this.code = String(r.code ?? ""), this.body = r;
  }
}
async function ve(t, n, r) {
  const i = await fetch(`${Dt}${n}`, {
    method: t,
    credentials: "same-origin",
    headers: r === void 0 ? {} : { "Content-Type": "application/json" },
    body: r === void 0 ? void 0 : JSON.stringify(r)
  }), c = await i.json().catch(() => ({}));
  if (!i.ok) throw new L(i.status, c);
  return c;
}
const B = {
  get: (t) => ve("GET", t),
  post: (t, n = {}) => ve("POST", t, n)
}, ie = {
  builder: { themed: "Sorcerer's Kitchen", plain: "Build Crew apps" },
  ingredients: { themed: "Ingredients", plain: "App parts" },
  advanced: { themed: "The Locked Cupboard", plain: "Advanced, not fully checked" },
  description: { themed: "Your Incantation", plain: "Describe your app" },
  starters: { themed: "The Spellbook", plain: "Starter ideas" },
  pastBuilds: { themed: "The Crypt", plain: "Past builds" },
  docs: { themed: "The Old Scrolls", plain: "Docs library" },
  rules: { themed: "The Pact", plain: "Rulebook" },
  checker: { themed: "The Inquisitor", plain: "Checker" },
  report: { themed: "The Omen", plain: "Build report" },
  agent: { themed: "The Conjurer", plain: "Build agent" },
  uninstall: { themed: "Banish", plain: "Uninstall" },
  removed: { themed: "Banished", plain: "Removed" }
}, ee = [
  { id: "plan", themed: "Divine", plain: "Plan" },
  { id: "generate", themed: "Brew", plain: "Generate" },
  { id: "check", themed: "Taste", plain: "Check" },
  { id: "fix", themed: "Exorcise", plain: "Fix" },
  { id: "report", themed: "Omen", plain: "Report" },
  { id: "install", themed: "Summon", plain: "Install" }
];
function M({ size: t = 14 }) {
  return /* @__PURE__ */ e("span", { className: "cj-spin animate-spin", "aria-hidden": "true", "data-testid": "spinner", children: /* @__PURE__ */ e(_, { size: t }) });
}
function D(t) {
  const { themed: n, plain: r } = t.name ? ie[t.name] : { themed: t.themed, plain: t.plain }, i = t.as ?? "span";
  return /* @__PURE__ */ a(i, { className: "cj-label", title: r, children: [
    /* @__PURE__ */ e("span", { className: "cj-label-themed", children: n }),
    t.compact ? /* @__PURE__ */ a("span", { className: "cj-sr", children: [
      " (",
      r,
      ")"
    ] }) : /* @__PURE__ */ a("span", { className: "cj-label-plain", children: [
      " (",
      r,
      ")"
    ] })
  ] });
}
const Rt = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent), Ot = Rt ? "⌘⇧Enter" : "Ctrl+Shift+Enter", Ne = "Couldn't optimize the prompt. Your original text was restored.", Tt = "No changes came back from Crew’s optimizer. Your text is as you wrote it. Try again, or add more detail.";
function Lt({ value: t, onChange: n, onPlan: r, disabled: i, error: c, children: s }) {
  const l = ee[0], [o, h] = f(!1), [d, p] = f(null), [g, v] = f(null), C = R(0), k = R(t);
  k.current = t;
  const N = R(null);
  F(() => () => {
    C.current++;
  }, []);
  async function x() {
    const A = t.trim();
    if (!A || o || i) return;
    const S = ++C.current;
    p(null), v(null), h(!0);
    try {
      const m = await B.post("/optimize", { prompt: A });
      if (S !== C.current || k.current.trim() !== A) return;
      m.changed && m.optimized ? n(m.optimized) : v(Tt);
    } catch (m) {
      S === C.current && p(m instanceof L && m.message.startsWith(Ne) ? m.message : Ne);
    } finally {
      S === C.current && (h(!1), requestAnimationFrame(() => {
        const m = N.current;
        m && (m.focus(), m.setSelectionRange(m.value.length, m.value.length));
      }));
    }
  }
  function y() {
    var A;
    C.current++, h(!1), (A = N.current) == null || A.focus();
  }
  const I = `Optimize prompt (${Ot})`;
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack cj-fixed", "aria-labelledby": "cj-description", children: [
    /* @__PURE__ */ e("label", { htmlFor: "cj-description-text", id: "cj-description", children: /* @__PURE__ */ e(D, { name: "description", as: "h2" }) }),
    /* @__PURE__ */ a("div", { className: "cj-description-wrap", children: [
      /* @__PURE__ */ e(
        "textarea",
        {
          ref: N,
          id: "cj-description-text",
          rows: 4,
          value: t,
          readOnly: o,
          placeholder: "Build me a Kiro Crew app that drafts release notes from my recent commits",
          onChange: (A) => n(A.target.value),
          onKeyDown: (A) => {
            A.key === "Enter" && A.shiftKey && (A.metaKey || A.ctrlKey) ? (A.preventDefault(), x()) : A.key === "Escape" && o && (A.preventDefault(), y());
          }
        }
      ),
      /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          className: "cj-optimize",
          "data-active": o || void 0,
          disabled: !t.trim() || i || o,
          "aria-busy": o,
          "aria-label": "Optimize prompt",
          title: I,
          onClick: x,
          children: o ? /* @__PURE__ */ e(M, { size: 16 }) : /* @__PURE__ */ e(jt, { size: 16, "aria-hidden": "true" })
        }
      ),
      o && /* @__PURE__ */ e("span", { className: "cj-optimize-overlay", role: "status", "aria-live": "polite", children: /* @__PURE__ */ a("span", { className: "cj-optimize-pill", children: [
        /* @__PURE__ */ e(M, { size: 15 }),
        "Optimizing prompt…",
        /* @__PURE__ */ a("button", { type: "button", className: "cj-optimize-cancel", onClick: y, "aria-label": "Cancel optimizing", title: "Cancel optimizing", children: [
          /* @__PURE__ */ e(Ve, { size: 15, "aria-hidden": "true" }),
          /* @__PURE__ */ e("span", { className: "cj-optimize-cancel-label", children: "Cancel" })
        ] })
      ] }) })
    ] }),
    s,
    g && !c && !d && /* @__PURE__ */ e("p", { role: "status", className: "cj-note cj-small", children: g }),
    (c || d) && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: c ?? d }),
    /* @__PURE__ */ e("div", { className: "cj-row", style: { justifyContent: "flex-end" }, children: /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", onClick: r, disabled: i || o, "aria-busy": i, children: [
      i ? /* @__PURE__ */ e(M, { size: 16 }) : /* @__PURE__ */ e(mt, { size: 16, "aria-hidden": "true" }),
      /* @__PURE__ */ e(D, { themed: l.themed, plain: l.plain })
    ] }) })
  ] });
}
const le = "data:image/png;base64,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", je = "data:image/png;base64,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", me = "data:image/png;base64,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", Zt = '.conjure{position:relative;overflow:hidden}.conjure>.cj-header,.conjure>.cj-shell{position:relative;z-index:1}.conjure .cj-fx{position:absolute;top:0;right:0;bottom:0;left:0;z-index:0;pointer-events:none;overflow:hidden}.conjure .cj-fx *{pointer-events:none}.conjure button.cj-spook{display:inline-flex;align-items:center;gap:8px;background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:999px;padding:3px 12px 3px 4px;font:inherit;font-size:12px;font-weight:600;cursor:pointer}.conjure button.cj-spook:hover{border-color:var(--cj-accent)}.conjure .cj-spook-track{position:relative;width:30px;height:18px;border-radius:999px;background:var(--cj-border);flex:none}.conjure .cj-spook-knob{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:var(--cj-muted)}.conjure button.cj-spook[aria-checked=true] .cj-spook-track{background:var(--cj-accent)}.conjure button.cj-spook[aria-checked=true] .cj-spook-knob{left:14px;background:var(--cj-onAccent)}.conjure .cj-header-end{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.conjure .cj-header-start{display:flex;flex-direction:column;align-items:flex-start;gap:4px}.conjure .cj-header-start h1{margin:0}.conjure .cj-fx-web{position:absolute;top:0;stroke:var(--cj-muted);stroke-width:.6;fill:none;opacity:.5}.conjure .cj-fx-web[data-side=left]{left:0}.conjure .cj-fx-web[data-side=right]{right:0;transform:scaleX(-1)}.conjure .cj-fx-moon{position:absolute;top:-6px;left:56%;width:64px;height:64px}.conjure .cj-fx-moon>svg:first-child{animation:cj-fx-hover 6s ease-in-out infinite}.conjure .cj-fx-halo{fill:#e9e4cc;opacity:.12}.conjure .cj-fx-moon-disc{fill:#e9e4cc}.conjure .cj-fx-crater{fill:#cfc8a8}.conjure .cj-fx-moon[data-mood=blood] .cj-fx-moon-disc{fill:#b3261e}.conjure .cj-fx-moon[data-mood=blood] .cj-fx-crater{fill:#7e1914}.conjure .cj-fx-moon[data-mood=blood] .cj-fx-halo{fill:#b3261e;opacity:.3}.conjure .cj-fx-moon[data-mood=sick] .cj-fx-moon-disc{fill:#a9c47f}.conjure .cj-fx-moon[data-mood=sick] .cj-fx-crater{fill:#7e9a58}.conjure .cj-fx-moon[data-mood=sick] .cj-fx-halo{fill:#a9c47f;opacity:.25}.conjure .cj-fx-moon[data-mood=face] .cj-fx-moon-disc{fill:#f0d27a}.conjure .cj-fx-moon[data-mood=face] .cj-fx-crater{fill:#d9b65a}.conjure .cj-fx-moon[data-mood=face] .cj-fx-halo{fill:#f0d27a;opacity:.22}.conjure .cj-fx-moon-face{fill:#1b130c;animation:cj-fx-grin 1.6s steps(1,end) infinite;transform-origin:32px 40px}.conjure .cj-fx-moon[data-mood=eclipse] .cj-fx-moon-disc{fill:#8c1d16}.conjure .cj-fx-moon[data-mood=eclipse] .cj-fx-crater{fill:#6a1510}.conjure .cj-fx-moon[data-mood=eclipse] .cj-fx-halo{fill:#e05a2a;opacity:.35}.conjure .cj-fx-shadow{fill:#0a0a0c;animation:cj-fx-eclipse 4.5s linear 1 forwards}.conjure[data-mode=light] .cj-fx-moon-disc{stroke:#0002}.conjure .cj-fx-cloud{position:absolute;top:30px;left:-10px;fill:var(--cj-surface);opacity:.94;animation:cj-fx-cloud 22s linear infinite}.conjure .cj-fx-crow{position:absolute;top:40px;left:-30px;fill:#0b0d0b;stroke:#0b0d0b;stroke-width:1.4;animation:cj-fx-crow 9s linear 1 forwards}.conjure .cj-fx-crow-eye{fill:#e0412f;stroke:none}.conjure .cj-fx-witch{position:absolute;top:8px;left:-60px;fill:#0b0d0b;animation:cj-fx-witch 6s linear 1 forwards}.conjure[data-mode=light] .cj-fx-crow,.conjure[data-mode=light] .cj-fx-witch{fill:#26282a;stroke:#26282a}.conjure .cj-fx-candles{display:inline-flex;gap:3px;margin-left:10px;vertical-align:middle}.conjure .cj-fx-wax{fill:#d9d2bc}.conjure[data-mode=light] .cj-fx-wax{fill:#b9af92}.conjure .cj-fx-wick{fill:#2a2a2a}.conjure .cj-fx-flame{fill:#f2b33d;transform-origin:5px 9px;animation:cj-fx-flicker .9s steps(1,end) infinite}.conjure .cj-fx-candle[data-i="1"] .cj-fx-flame{animation-duration:1.3s;fill:#f28a2e}.conjure .cj-fx-candle[data-i="2"] .cj-fx-flame{animation-duration:.7s}.conjure .cj-fx-graves{position:absolute;left:0;right:0;bottom:0;height:130px}.conjure .cj-fx-stone{position:absolute;bottom:0;fill:var(--cj-border);opacity:.8}.conjure .cj-fx-tree{position:absolute;bottom:0;left:24%;fill:var(--cj-border);opacity:.8}.conjure .cj-fx-fog{position:absolute;left:-10%;right:-10%;bottom:-30px;height:150px}.conjure .cj-fx-mist{position:absolute;bottom:0;height:70px;border-radius:999px;background:var(--cj-muted);opacity:.11;animation:cj-fx-drift 18s ease-in-out infinite alternate}.conjure .cj-fx-mist[data-i="0"]{left:0;width:45%}.conjure .cj-fx-mist[data-i="1"]{left:30%;width:40%;bottom:24px;animation-duration:24s;animation-direction:alternate-reverse}.conjure .cj-fx-mist[data-i="2"]{left:58%;width:50%;animation-duration:20s}.conjure .cj-fx-mist[data-i="3"]{left:12%;width:70%;bottom:-14px;height:56px;animation-duration:28s;animation-direction:alternate-reverse}.conjure .cj-fx-mist[data-i="4"]{left:70%;width:36%;bottom:40px;height:40px;animation-duration:16s}.conjure .cj-fx-flash{position:absolute;top:0;right:0;bottom:0;left:0;z-index:3;background:#dce6ff;opacity:0;animation:cj-fx-flash .9s steps(1,end) 1 forwards}.conjure[data-mode=light] .cj-fx-flash{background:#1c2440}.conjure .cj-fx-lit{opacity:0;animation:cj-fx-lit .9s steps(1,end) 1 forwards}.conjure .cj-fx-bolt{position:absolute;top:0;fill:#f4f1c9}.conjure[data-mode=light] .cj-fx-bolt{fill:#3c4466}.conjure .cj-fx-lit-ghosts{position:absolute;top:4px;left:34%;display:flex;gap:16px}.conjure .cj-fx-rain{position:absolute;top:0;right:0;bottom:0;left:0}.conjure .cj-fx-drop{position:absolute;top:-40px;width:1px;background:var(--cj-muted);opacity:.45;transform:rotate(12deg);animation:cj-fx-rain .45s linear infinite}.conjure .cj-fx-bats,.conjure .cj-fx-flock{position:absolute;top:0;left:0;right:0;height:90px}.conjure .cj-fx-bat,.conjure .cj-fx-flyer{position:absolute;left:0;transform:translate(-60px);animation:cj-fx-bat 6s linear 1 forwards}.conjure .cj-fx-bat{fill:var(--cj-text);opacity:.75}.conjure .cj-fx-bat svg{animation:cj-fx-flap .2s steps(1,end) infinite}.conjure .cj-fx-flyer{animation-name:cj-fx-fly;animation-duration:7s}.conjure .cj-fx-crow-fly{fill:var(--cj-text);stroke:var(--cj-text);stroke-width:1.2;opacity:.7;animation:cj-fx-flap .35s steps(1,end) infinite}.conjure .cj-fx-drifter{position:absolute;top:6px;left:0;opacity:.75;animation:cj-fx-drifter 10s ease-in-out 1 forwards}.conjure .cj-fx-spider{position:absolute;top:0;left:40%;transform:translateY(-110px);animation:cj-fx-drop 8s ease-in-out 1 forwards}.conjure .cj-fx-thread{stroke:var(--cj-muted);stroke-width:.8}.conjure .cj-fx-spider-body{fill:var(--cj-text);stroke:var(--cj-text);stroke-width:1.1}.conjure .cj-fx-spider-body path{fill:none}.conjure .cj-fx-spider-eye{fill:#e0412f;stroke:none}.conjure .cj-fx-eyepair{position:absolute;fill:var(--cj-warn);transform-origin:50% 50%;animation:cj-fx-blink 5s steps(1,end) 1 forwards}.conjure .cj-fx-eyepair[data-i="3"],.conjure .cj-fx-eyepair[data-i="4"]{fill:#e0412f}.conjure .cj-rail .cj-card{background:var(--cj-bg)}.conjure .cj-rail [role=dialog]:not(.cj-panel){background:var(--cj-bg);position:relative}.conjure .cj-rail .cj-card[data-selected=true]{background:var(--cj-surface)}.conjure .cj-nowrap{white-space:nowrap}.conjure .cj-fx-red-eyes{position:absolute;transform-origin:50% 50%;animation:cj-fx-watch 4s steps(1,end) infinite}.conjure .cj-fx-red-glow{fill:#e0412f;opacity:.16}.conjure .cj-fx-red-eye{fill:#e0412f}.conjure .cj-fx-slit{fill:#160604}.conjure[data-mode=light] .cj-fx-red-eye{fill:#b3261e}.conjure .cj-fx-peek{position:absolute;bottom:0;z-index:3;transform:translateY(110%);animation:cj-fx-peek 4s ease-in-out 1 forwards}.conjure .cj-fx-peek[data-i="0"]{left:36px}.conjure .cj-fx-peek-pair{display:flex;gap:6px;left:44%;animation-delay:.4s}.conjure .cj-ghosts-stand{display:flex;align-items:flex-end;pointer-events:none;flex:none}.conjure .cj-ghosts-stand[data-place=bottom]{position:absolute;bottom:0;left:16px;z-index:0;gap:4px}.conjure .cj-ghosts-stand[data-place=header]{gap:4px}.conjure .cj-ghosts-pair{display:flex;gap:6px}.conjure .cj-ghosts-stand img{display:block;animation:cj-fx-bob 3s ease-in-out infinite}.conjure .cj-ghosts-stand img[data-i="1"]{animation-delay:-1s}.conjure .cj-ghosts-stand img[data-i="2"]{animation-delay:-2s}@keyframes cj-fx-flash{0%{opacity:.3}14%{opacity:0}44%{opacity:.22}58%{opacity:0}to{opacity:0}}@keyframes cj-fx-lit{0%{opacity:1}14%{opacity:0}44%{opacity:1}58%{opacity:0}to{opacity:0}}@keyframes cj-fx-rain{0%{transform:translate(0) rotate(12deg)}to{transform:translate(-24vh,110vh) rotate(12deg)}}@keyframes cj-fx-bat{0%{transform:translate(-60px)}20%{transform:translate(22vw,16px)}40%{transform:translate(42vw,-6px)}60%{transform:translate(62vw,14px)}80%{transform:translate(82vw,-4px)}to{transform:translate(calc(100vw + 60px),6px)}}@keyframes cj-fx-fly{0%{transform:translate(calc(100vw + 40px),10px) scaleX(-1)}50%{transform:translate(50vw,-4px) scaleX(-1)}to{transform:translate(-60px,12px) scaleX(-1)}}@keyframes cj-fx-flap{0%{transform:scaleY(1)}50%{transform:scaleY(.35)}}@keyframes cj-fx-drifter{0%{transform:translate(-60px)}25%{transform:translate(25vw,16px)}50%{transform:translate(50vw)}75%{transform:translate(75vw,16px)}to{transform:translate(calc(100vw + 60px))}}@keyframes cj-fx-drop{0%{transform:translateY(-110px)}30%{transform:translateY(-20px)}45%{transform:translateY(-30px)}70%{transform:translateY(-20px)}to{transform:translateY(-110px)}}@keyframes cj-fx-blink{0%{transform:scaleY(1)}30%{transform:scaleY(.1)}33%{transform:scaleY(1)}70%{transform:scaleY(.1)}73%{transform:scaleY(1)}to{transform:scaleY(0)}}@keyframes cj-fx-watch{0%{transform:translate(0) scaleY(1)}40%{transform:translate(3px) scaleY(1)}70%{transform:translate(-2px) scaleY(1)}90%{transform:translate(0) scaleY(.1)}94%{transform:translate(0) scaleY(1)}}@keyframes cj-fx-peek{0%{transform:translateY(110%)}20%{transform:translateY(32%)}80%{transform:translateY(32%)}to{transform:translateY(110%)}}@keyframes cj-fx-drift{0%{transform:translate(-6%)}to{transform:translate(6%)}}@keyframes cj-fx-cloud{0%{transform:translate(-90px)}to{transform:translate(110px)}}@keyframes cj-fx-crow{0%{transform:translate(90px,-50px)}12%{transform:translate(0)}85%{transform:translate(0)}to{transform:translate(-110px,-60px)}}@keyframes cj-fx-witch{0%{transform:translateY(10px)}to{transform:translate(200px,-14px)}}@keyframes cj-fx-eclipse{0%{transform:translate(-52px)}40%{transform:translate(0)}60%{transform:translate(0)}to{transform:translate(52px)}}@keyframes cj-fx-grin{0%{transform:scaleY(1)}50%{transform:scaleY(1.12)}}@keyframes cj-fx-hover{0%,to{transform:translateY(0)}50%{transform:translateY(3px)}}@keyframes cj-fx-bob{0%,to{transform:translateY(0)}50%{transform:translateY(-4px)}}@keyframes cj-fx-flicker{0%{transform:scale(1)}30%{transform:scale(.85,1.12)}55%{transform:scale(1.05,.9)}80%{transform:scale(.92,1.05)}}@media (prefers-reduced-motion: reduce){.conjure .cj-fx *,.conjure .cj-fx-flame,.conjure .cj-ghosts-stand *{animation:none!important}}', qe = "conjure.effects";
function Kt() {
  try {
    return window.localStorage.getItem(qe) === "off" ? "off" : "on";
  } catch {
    return "on";
  }
}
function Vt() {
  const [t, n] = f(() => Kt());
  return [t, (i) => {
    n(i);
    try {
      window.localStorage.setItem(qe, i);
    } catch {
    }
  }];
}
const Je = dt("off");
function Qt() {
  const t = "(prefers-reduced-motion: reduce)", n = () => typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia(t).matches, [r, i] = f(n);
  return F(() => {
    var l;
    if (typeof window > "u" || typeof window.matchMedia != "function") return;
    const c = window.matchMedia(t), s = () => i(c.matches);
    return (l = c.addEventListener) == null || l.call(c, "change", s), () => {
      var o;
      return (o = c.removeEventListener) == null ? void 0 : o.call(c, "change", s);
    };
  }, []), r;
}
function Pe(t, n, r, i, c) {
  const [s, l] = f(!1);
  return F(() => {
    if (!t) {
      l(!1);
      return;
    }
    let o;
    const h = (d) => {
      o = setTimeout(() => {
        l(!0), o = setTimeout(() => {
          l(!1), h(r + Math.random() * (i - r));
        }, c);
      }, d);
    };
    return h(n), () => clearTimeout(o);
  }, [t, n, r, i, c]), s;
}
const ae = { first: 1e3, min: 4e3, max: 7e3, dur: 4e3 }, qt = {
  eyes: [500, 2e3, 4e3, 5e3],
  bats: [1500, 2e3, 5e3, 6e3],
  peek: [2e3, 3e3, 7e3, 4e3],
  crow: [2500, 3e3, 7e3, 9e3],
  spider: [3e3, 4e3, 9e3, 8e3],
  flock: [3500, 4e3, 8e3, 9e3],
  drifter: [4e3, 4e3, 9e3, 1e4],
  witch: [4500, 5e3, 1e4, 6e3]
}, Ae = ["pale", "blood", "face", "eclipse", "sick", "face"], Jt = 2e3;
function Pt(t) {
  const [n, r] = f(0);
  return F(() => {
    if (!t) {
      r(0);
      return;
    }
    const i = setInterval(() => r((c) => (c + 1) % Ae.length), Jt);
    return () => clearInterval(i);
  }, [t]), Ae[n];
}
function Wt({ level: t, onChange: n }) {
  const r = t === "on";
  return /* @__PURE__ */ a(
    "button",
    {
      type: "button",
      role: "switch",
      "aria-checked": r,
      className: "cj-spook",
      title: r ? "Turn the spooky effects off" : "Turn the spooky effects on",
      onClick: () => n(r ? "off" : "on"),
      children: [
        /* @__PURE__ */ e("span", { className: "cj-spook-track", "aria-hidden": "true", children: /* @__PURE__ */ e("span", { className: "cj-spook-knob" }) }),
        "Spook ",
        r ? "on" : "off"
      ]
    }
  );
}
function Xt({ level: t }) {
  return t === "off" ? null : /* @__PURE__ */ e("span", { className: "cj-fx-candles", "aria-hidden": "true", children: [0, 1, 2].map((n) => /* @__PURE__ */ a("svg", { className: "cj-fx-candle", "data-i": n, width: "10", height: "22", viewBox: "0 0 10 22", children: [
    /* @__PURE__ */ e("ellipse", { className: "cj-fx-flame", cx: "5", cy: "5", rx: "2.6", ry: "4.4" }),
    /* @__PURE__ */ e("rect", { x: "3.2", y: "8", width: "3.6", height: "1.4", className: "cj-fx-wick" }),
    /* @__PURE__ */ e("rect", { x: "1.5", y: "9", width: "7", height: "13", rx: "1", className: "cj-fx-wax" })
  ] }, n)) });
}
function Ce({ place: t }) {
  if (ut(Je) === "off") return null;
  const r = t === "bottom" ? 44 : 34;
  return /* @__PURE__ */ a("div", { className: "cj-ghosts-stand", "data-place": t, "aria-hidden": "true", "data-testid": `ghosts-${t}`, children: [
    /* @__PURE__ */ e("img", { src: le, alt: "", height: r, "data-i": "0" }),
    /* @__PURE__ */ a("span", { className: "cj-ghosts-pair", children: [
      /* @__PURE__ */ e("img", { src: je, alt: "", height: r, "data-i": "1" }),
      /* @__PURE__ */ e("img", { src: me, alt: "", height: r, "data-i": "2" })
    ] })
  ] });
}
function ke({ side: t }) {
  const n = [0, 15, 30, 45, 60, 75, 90].map((c) => c * Math.PI / 180), r = (c, s) => [c * Math.cos(s), c * Math.sin(s)], i = [16, 32, 50, 70, 92].map((c) => {
    let s = "";
    return n.forEach((l, o) => {
      const [h, d] = r(c, l);
      if (o === 0) s += `M${h.toFixed(1)} ${d.toFixed(1)}`;
      else {
        const [p, g] = r(c * 0.86, (l + n[o - 1]) / 2);
        s += ` Q${p.toFixed(1)} ${g.toFixed(1)} ${h.toFixed(1)} ${d.toFixed(1)}`;
      }
    }), s;
  });
  return /* @__PURE__ */ a("svg", { className: "cj-fx-web", "data-side": t, width: "130", height: "130", viewBox: "0 0 100 100", children: [
    n.map((c, s) => {
      const [l, o] = r(110, c);
      return /* @__PURE__ */ e("line", { x1: "0", y1: "0", x2: l, y2: o }, s);
    }),
    i.map((c, s) => /* @__PURE__ */ e("path", { d: c }, s))
  ] });
}
const Gt = "M0 6 C4 0 8 3 12 5 C13 2 15 1 16 3 C17 1 19 2 20 5 C24 3 28 0 32 6 C28 7 25 10 21 9 L16 12 L11 9 C7 10 4 7 0 6Z", Ht = [
  { top: 14, delay: 0, w: 32 },
  { top: 34, delay: 0.4, w: 22 },
  { top: 6, delay: 0.8, w: 26 },
  { top: 52, delay: 1.2, w: 18 },
  { top: 24, delay: 1.7, w: 28 },
  { top: 44, delay: 2.1, w: 20 },
  { top: 10, delay: 2.6, w: 24 }
];
function $t() {
  return /* @__PURE__ */ e("div", { className: "cj-fx-bats", children: Ht.map((t, n) => /* @__PURE__ */ e("span", { className: "cj-fx-bat", style: { top: t.top, animationDelay: `${t.delay}s` }, children: /* @__PURE__ */ e("svg", { width: t.w, height: t.w * 12 / 32, viewBox: "0 0 32 12", children: /* @__PURE__ */ e("path", { d: Gt }) }) }, n)) });
}
function _t() {
  return /* @__PURE__ */ e("div", { className: "cj-fx-spider", children: /* @__PURE__ */ a("svg", { width: "24", height: "110", viewBox: "0 0 24 110", children: [
    /* @__PURE__ */ e("line", { x1: "12", y1: "0", x2: "12", y2: "92", className: "cj-fx-thread" }),
    /* @__PURE__ */ a("g", { className: "cj-fx-spider-body", children: [
      [-1, 1].map(
        (t) => [0, 1, 2, 3].map((n) => /* @__PURE__ */ e("path", { d: `M12 ${96 + n * 2} q${t * 6} ${-4 + n * 2} ${t * 10} ${n * 3 - 1}` }, `${t}${n}`))
      ),
      /* @__PURE__ */ e("circle", { cx: "12", cy: "94", r: "3" }),
      /* @__PURE__ */ e("ellipse", { cx: "12", cy: "100", rx: "4.5", ry: "5.5" }),
      /* @__PURE__ */ e("circle", { cx: "10.6", cy: "93.4", r: "0.8", className: "cj-fx-spider-eye" }),
      /* @__PURE__ */ e("circle", { cx: "13.4", cy: "93.4", r: "0.8", className: "cj-fx-spider-eye" })
    ] })
  ] }) });
}
const en = [
  { bottom: 4, left: "18%" },
  { bottom: 4, left: "47%" },
  { bottom: 4, left: "76%" },
  { top: 20, left: "30%" },
  { top: 18, left: "82%" }
];
function tn() {
  return /* @__PURE__ */ e("div", { className: "cj-fx-eyes", children: en.map((t, n) => /* @__PURE__ */ a("svg", { className: "cj-fx-eyepair", style: { ...t, animationDelay: `${n * 0.4}s` }, "data-i": n, width: "20", height: "8", viewBox: "0 0 20 8", children: [
    /* @__PURE__ */ e("ellipse", { cx: "4", cy: "4", rx: "3", ry: "2.6" }),
    /* @__PURE__ */ e("ellipse", { cx: "16", cy: "4", rx: "3", ry: "2.6" })
  ] }, n)) });
}
const nn = "M4 14 C8 8 16 7 21 9 L25 6 C28 5 30 6 31 8 L34 9 L30 10 C29 14 26 17 21 18 L14 19 L6 24 L8 19 C5 18 3 16 4 14Z";
function We({ className: t, width: n = 34 }) {
  return /* @__PURE__ */ a("svg", { className: t, width: n, height: n * 26 / 34, viewBox: "0 0 34 26", children: [
    /* @__PURE__ */ e("path", { d: nn }),
    /* @__PURE__ */ e("line", { x1: "17", y1: "19", x2: "16", y2: "26" }),
    /* @__PURE__ */ e("line", { x1: "21", y1: "18", x2: "22", y2: "26" }),
    /* @__PURE__ */ e("circle", { cx: "28", cy: "8", r: "0.9", className: "cj-fx-crow-eye" })
  ] });
}
function an() {
  return /* @__PURE__ */ e("div", { className: "cj-fx-flock", children: [0, 1, 2, 3].map((t) => /* @__PURE__ */ e("span", { className: "cj-fx-flyer", style: { top: 8 + t * 17 % 40, animationDelay: `${t * 0.5}s` }, children: /* @__PURE__ */ e(We, { className: "cj-fx-crow-fly", width: 26 - t * 3 }) }, t)) });
}
const cn = "M0 22 L44 18 L44 20 L0 24Z M44 15 L56 12 L58 19 L56 26 L44 23Z M14 19 L20 6 L24 4 L28 6 L30 19Z M18 6 L22 -6 L23 -10 L26 -4 L30 4Z M24 4 L32 9 L30 11 L24 8Z M20 19 L16 30 L19 30 L24 19Z";
function rn({ mood: t, crow: n, witch: r }) {
  return /* @__PURE__ */ a("div", { className: "cj-fx-moon", "data-mood": t, "data-testid": "fx-moon", children: [
    /* @__PURE__ */ a("svg", { width: "64", height: "64", viewBox: "0 0 64 64", children: [
      /* @__PURE__ */ e("circle", { cx: "32", cy: "32", r: "31", className: "cj-fx-halo" }),
      /* @__PURE__ */ e("circle", { cx: "32", cy: "32", r: "24", className: "cj-fx-moon-disc" }),
      /* @__PURE__ */ e("circle", { cx: "24", cy: "25", r: "4", className: "cj-fx-crater" }),
      /* @__PURE__ */ e("circle", { cx: "40", cy: "40", r: "5", className: "cj-fx-crater" }),
      /* @__PURE__ */ e("circle", { cx: "41", cy: "21", r: "2.6", className: "cj-fx-crater" }),
      t === "face" && /* @__PURE__ */ a("g", { className: "cj-fx-moon-face", children: [
        /* @__PURE__ */ e("path", { d: "M20 26 L28 23 L27 30Z" }),
        /* @__PURE__ */ e("path", { d: "M44 26 L36 23 L37 30Z" }),
        /* @__PURE__ */ e("path", { d: "M19 37 L23 41 L26 38 L29 42 L32 38 L35 42 L38 38 L41 41 L45 37 L42 46 L22 46Z" })
      ] }),
      t === "eclipse" && /* @__PURE__ */ a(Z, { children: [
        /* @__PURE__ */ e("clipPath", { id: "cj-moon-clip", children: /* @__PURE__ */ e("circle", { cx: "32", cy: "32", r: "24" }) }),
        /* @__PURE__ */ e("g", { clipPath: "url(#cj-moon-clip)", children: /* @__PURE__ */ e("circle", { cx: "32", cy: "32", r: "24", className: "cj-fx-shadow" }) })
      ] })
    ] }),
    /* @__PURE__ */ a("svg", { className: "cj-fx-cloud", width: "72", height: "22", viewBox: "0 0 72 22", children: [
      /* @__PURE__ */ e("rect", { x: "0", y: "10", width: "72", height: "12", rx: "6" }),
      /* @__PURE__ */ e("circle", { cx: "22", cy: "11", r: "10" }),
      /* @__PURE__ */ e("circle", { cx: "40", cy: "8", r: "8" }),
      /* @__PURE__ */ e("circle", { cx: "54", cy: "12", r: "7" })
    ] }),
    r && /* @__PURE__ */ e("svg", { className: "cj-fx-witch", width: "60", height: "42", viewBox: "0 -12 60 44", children: /* @__PURE__ */ e("path", { d: cn }) }),
    n && /* @__PURE__ */ e(We, { className: "cj-fx-crow" })
  ] });
}
function on() {
  return /* @__PURE__ */ a("div", { className: "cj-fx-graves", children: [
    [3, 11, 19, 33, 52, 64, 79, 90, 97].map((n, r) => /* @__PURE__ */ e("svg", { className: "cj-fx-stone", style: { left: `${n}%` }, width: r % 3 === 0 ? 26 : 20, height: r % 3 === 0 ? 34 : 26, viewBox: "0 0 20 26", children: r % 4 === 1 ? /* @__PURE__ */ e("path", { d: "M8 0 H12 V7 H18 V11 H12 V26 H8 V11 H2 V7 H8Z" }) : /* @__PURE__ */ e("path", { d: "M0 26 V9 Q0 0 10 0 Q20 0 20 9 V26Z" }) }, r)),
    /* @__PURE__ */ e("svg", { className: "cj-fx-tree", width: "90", height: "120", viewBox: "0 0 90 120", children: /* @__PURE__ */ e("path", { d: "M40 120 L42 70 L20 40 L12 42 L22 36 L10 20 L26 34 L44 62 L46 30 L36 14 L48 26 L52 4 L54 30 L50 64 L70 38 L84 32 L72 42 L56 70 L52 120Z" }) })
  ] });
}
function sn() {
  return /* @__PURE__ */ e("div", { className: "cj-fx-fog", children: [0, 1, 2, 3, 4].map((t) => /* @__PURE__ */ e("span", { className: "cj-fx-mist", "data-i": t }, t)) });
}
function ln() {
  return /* @__PURE__ */ e("div", { className: "cj-fx-rain", children: Array.from({ length: 70 }, (t, n) => /* @__PURE__ */ e("span", { className: "cj-fx-drop", style: { left: `${n * 37 % 104 - 2}%`, animationDelay: `${n * 13 % 20 / 40}s`, height: 18 + n * 7 % 16 } }, n)) });
}
const dn = "M18 0 L4 30 L14 30 L6 58 L10 58 L2 90 L28 44 L17 44 L30 18 L20 18 L26 0Z";
function un() {
  const [t] = f(() => [8 + Math.random() * 30, 52 + Math.random() * 38]);
  return /* @__PURE__ */ a(Z, { children: [
    /* @__PURE__ */ e("div", { className: "cj-fx-flash", "data-testid": "fx-flash" }),
    t.map((n, r) => /* @__PURE__ */ e("svg", { className: "cj-fx-bolt cj-fx-lit", style: { left: `${n}%` }, width: r ? 30 : 44, height: r ? 90 : 132, viewBox: "0 0 30 90", children: /* @__PURE__ */ e("path", { d: dn }) }, r)),
    /* @__PURE__ */ a("div", { className: "cj-fx-lit-ghosts cj-fx-lit", children: [
      /* @__PURE__ */ e("img", { src: le, alt: "", height: 48 }),
      /* @__PURE__ */ e("img", { src: je, alt: "", height: 48 }),
      /* @__PURE__ */ e("img", { src: me, alt: "", height: 48 })
    ] }),
    /* @__PURE__ */ e(ln, {})
  ] });
}
function pn() {
  return /* @__PURE__ */ a(Z, { children: [
    /* @__PURE__ */ e("img", { className: "cj-fx-peek", "data-i": "0", src: le, alt: "", height: 64 }),
    /* @__PURE__ */ a("span", { className: "cj-fx-peek cj-fx-peek-pair", "data-i": "1", children: [
      /* @__PURE__ */ e("img", { src: je, alt: "", height: 64 }),
      /* @__PURE__ */ e("img", { src: me, alt: "", height: 64 })
    ] })
  ] });
}
const hn = [
  { top: "40%", left: 34, dur: 4.2, delay: 0 },
  { top: "57%", left: 118, dur: 5.6, delay: -2 },
  { top: "73%", left: 62, dur: 3.7, delay: -1 }
];
function jn() {
  return /* @__PURE__ */ e("div", { className: "cj-fx-rail-eyes", children: hn.map((t, n) => /* @__PURE__ */ a("svg", { className: "cj-fx-red-eyes", style: { top: t.top, left: t.left, animationDuration: `${t.dur}s`, animationDelay: `${t.delay}s` }, width: "34", height: "14", viewBox: "0 0 34 14", children: [
    /* @__PURE__ */ e("ellipse", { cx: "8", cy: "7", rx: "8", ry: "6", className: "cj-fx-red-glow" }),
    /* @__PURE__ */ e("ellipse", { cx: "26", cy: "7", rx: "8", ry: "6", className: "cj-fx-red-glow" }),
    /* @__PURE__ */ e("path", { d: "M2 7 Q8 1 14 7 Q8 11 2 7Z", className: "cj-fx-red-eye" }),
    /* @__PURE__ */ e("path", { d: "M20 7 Q26 1 32 7 Q26 11 20 7Z", className: "cj-fx-red-eye" }),
    /* @__PURE__ */ e("ellipse", { cx: "8", cy: "6.6", rx: "0.9", ry: "2.6", className: "cj-fx-slit" }),
    /* @__PURE__ */ e("ellipse", { cx: "26", cy: "6.6", rx: "0.9", ry: "2.6", className: "cj-fx-slit" })
  ] }, n)) });
}
function Q(t, n) {
  const [r, i, c, s] = qt[n];
  return Pe(t, r, i, c, s);
}
function mn({ level: t }) {
  const n = Qt(), r = t === "on" && !n, i = Pe(r, ae.first, ae.min, ae.max, ae.dur), c = Q(r, "bats"), s = Q(r, "eyes"), l = Q(r, "peek"), o = Q(r, "spider"), h = Q(r, "crow"), d = Q(r, "flock"), p = Q(r, "drifter"), g = Q(r, "witch"), v = Pt(r);
  return /* @__PURE__ */ a(Z, { children: [
    /* @__PURE__ */ e("style", { children: Zt }),
    t === "on" && /* @__PURE__ */ a("div", { className: "cj-fx", "data-testid": "fx", "data-reduced": n, "aria-hidden": "true", children: [
      /* @__PURE__ */ e(ke, { side: "left" }),
      /* @__PURE__ */ e(ke, { side: "right" }),
      /* @__PURE__ */ e(rn, { mood: v, crow: h, witch: g }),
      /* @__PURE__ */ e(on, {}),
      /* @__PURE__ */ e(jn, {}),
      /* @__PURE__ */ e(sn, {}),
      i && /* @__PURE__ */ e(un, {}),
      c && /* @__PURE__ */ e($t, {}),
      d && /* @__PURE__ */ e(an, {}),
      s && /* @__PURE__ */ e(tn, {}),
      o && /* @__PURE__ */ e(_t, {}),
      p && /* @__PURE__ */ e("img", { className: "cj-fx-drifter", src: le, alt: "", height: 36 }),
      l && /* @__PURE__ */ e(pn, {})
    ] })
  ] });
}
const fn = {
  "self-managed": "Conjure checks the files and the registration code, but cannot start your program. Start it yourself and confirm it appears in Apps → Library.",
  "client-install": "Conjure checks the install command for syntax errors, but cannot run it on your machine. Run the steps yourself.",
  "native-launcher": "Conjure checks the open command, but cannot build or open native programs. Click Open in Apps → Library yourself."
};
function gn({ items: t, selected: n, onToggle: r }) {
  const i = t.filter((c) => n.includes(c.id));
  return /* @__PURE__ */ a("details", { className: "cj-panel", children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(D, { name: "advanced" }) }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "Advanced parts", children: t.map((c) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: n.includes(c.id), onChange: () => r(c.id) }),
      /* @__PURE__ */ e("strong", { children: c.label }),
      /* @__PURE__ */ e("span", { className: "cj-tag", children: "not fully checked" }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: c.reason })
    ] }, c.id)) }),
    i.length > 0 && /* @__PURE__ */ a("div", { role: "note", className: "cj-warn cj-stack", children: [
      /* @__PURE__ */ e("strong", { children: "Checks Conjure will skip, and what you must test yourself:" }),
      i.map((c) => /* @__PURE__ */ a("p", { children: [
        c.label,
        ": ",
        fn[c.id] ?? c.reason
      ] }, c.id))
    ] })
  ] });
}
function Xe(t, n) {
  var s, l;
  const r = Object.fromEntries(n.map((o) => [o.id, o])), i = [...new Set(t)], c = {};
  for (let o = 0; o < i.length; o++)
    for (const h of ((s = r[i[o]]) == null ? void 0 : s.needs) ?? [])
      i.includes(h) || (i.push(h), c[h] = `${r[i[o]].label} needs a ${((l = r[h]) == null ? void 0 : l.label.toLowerCase()) ?? h}`);
  return { ids: i, added: c };
}
function xn({ all: t, value: n, onChange: r, added: i }) {
  const c = t.filter((o) => o.level === "full"), s = t.filter((o) => o.level === "unchecked");
  function l(o) {
    const h = n.ingredients.includes(o) ? n.ingredients.filter((p) => p !== o) : [...n.ingredients, o], d = Xe(h, t);
    r({ ...n, ingredients: d.ids, letConjureDecide: !1 }, d.added);
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack cj-scrollbox", "aria-labelledby": "cj-ingredients", children: [
    /* @__PURE__ */ e("h2", { id: "cj-ingredients", children: /* @__PURE__ */ e(D, { name: "ingredients" }) }),
    /* @__PURE__ */ a("fieldset", { className: "cj-stack", children: [
      /* @__PURE__ */ e("legend", { children: "Options" }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Backend runtime", children: [
        "Backend runtime:",
        ["python", "node"].map((o) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-runtime", checked: n.backendRuntime === o, onChange: () => r({ ...n, backendRuntime: o }, i) }),
          o === "python" ? "Python" : "Node"
        ] }, o))
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Lifecycle", children: [
        "Managed by:",
        ["gateway", "app"].map((o) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-lifecycle", checked: n.lifecycle === o, onChange: () => r({ ...n, lifecycle: o }, i) }),
          o === "gateway" ? "Crew (recommended)" : "The app itself"
        ] }, o))
      ] })
    ] }),
    /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "checkbox",
          checked: n.letConjureDecide,
          onChange: (o) => r({ ...n, letConjureDecide: o.target.checked, ingredients: o.target.checked ? [] : n.ingredients }, {})
        }
      ),
      "Let Conjure decide which parts the app needs"
    ] }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "App parts", children: c.map((o) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: n.ingredients.includes(o.id), onChange: () => l(o.id) }),
      /* @__PURE__ */ e("strong", { children: o.label }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: o.explain }),
      i[o.id] && /* @__PURE__ */ a("span", { className: "cj-ok", children: [
        "Added: ",
        i[o.id]
      ] })
    ] }, o.id)) }),
    /* @__PURE__ */ e(gn, { items: s, selected: n.ingredients, onToggle: l })
  ] });
}
let Ee = 8e3;
const bn = 3;
function Ge({ buildId: t, current: n }) {
  var T;
  const [r, i] = f([]), [c, s] = f(n ?? ""), [l, o] = f(null), [h, d] = f(null), [p, g] = f(0), [v, C] = f(!1), [k, N] = f(!1), [x, y] = f(""), [I, A] = f(0), S = R(null);
  F(() => {
    let j = !0, E;
    const u = () => {
      B.get("/models").then((w) => {
        if (!j) return;
        const K = w.models ?? [];
        i(K), d(w.hint ?? null), s((V) => V || n || w.default || ""), K.length === 0 && !w.hint && (g((V) => V + 1), E = setTimeout(u, Ee));
      }).catch(() => {
        j && (i([]), g((w) => w + 1), E = setTimeout(u, Ee));
      });
    };
    return u(), () => {
      j = !1, E && clearTimeout(E);
    };
  }, [n]), F(() => {
    if (!k) return;
    const j = (E) => {
      S.current && !S.current.contains(E.target) && N(!1);
    };
    return document.addEventListener("mousedown", j), () => document.removeEventListener("mousedown", j);
  }, [k]);
  const m = pt(() => {
    const j = x.trim().toLowerCase();
    return j ? r.filter((E) => E.name.toLowerCase().includes(j) || E.id.toLowerCase().includes(j)) : r;
  }, [r, x]);
  async function Y(j) {
    if (N(!1), y(""), j === c) return;
    const E = c;
    s(j), C(!0), o(null);
    try {
      t ? await B.post(`/builds/${t}/model`, { model: j }) : await B.post("/settings/model", { model: j });
    } catch (u) {
      s(E), o(u instanceof Error ? u.message : "Crew did not switch the model.");
    } finally {
      C(!1);
    }
  }
  function U(j) {
    j.key === "Escape" ? N(!1) : j.key === "ArrowDown" ? (j.preventDefault(), A((E) => Math.min(E + 1, m.length - 1))) : j.key === "ArrowUp" ? (j.preventDefault(), A((E) => Math.max(E - 1, 0))) : j.key === "Enter" && m[I] && (j.preventDefault(), Y(m[I].id));
  }
  if (r.length === 0)
    return h ? /* @__PURE__ */ e("p", { className: "cj-note cj-warn cj-small", role: "status", children: h }) : /* @__PURE__ */ a("p", { className: "cj-note cj-small cj-row cj-tight-row", role: "status", children: [
      /* @__PURE__ */ e("span", { className: "cj-spin", "aria-hidden": "true", children: /* @__PURE__ */ e(_, { size: 13 }) }),
      p >= bn ? "The Crew model list is not ready yet. Builds use the Crew default." : "Loading models…"
    ] });
  const O = ((T = r.find((j) => j.id === c)) == null ? void 0 : T.name) ?? (c || "Crew default");
  return /* @__PURE__ */ a("div", { className: "cj-model", ref: S, children: [
    /* @__PURE__ */ a(
      "button",
      {
        type: "button",
        className: "cj-model-trigger",
        "aria-label": "Model",
        "aria-haspopup": "listbox",
        "aria-expanded": k,
        "aria-busy": v,
        disabled: v,
        onClick: () => {
          N((j) => !j), A(Math.max(0, m.findIndex((j) => j.id === c)));
        },
        children: [
          v ? /* @__PURE__ */ e("span", { className: "cj-spin", "aria-hidden": "true", children: /* @__PURE__ */ e(_, { size: 13 }) }) : /* @__PURE__ */ e(ft, { size: 13, "aria-hidden": "true" }),
          /* @__PURE__ */ e("span", { className: "cj-model-name", children: O }),
          /* @__PURE__ */ e(gt, { size: 12, "aria-hidden": "true", className: "cj-model-chev" })
        ]
      }
    ),
    k && /* @__PURE__ */ a("div", { className: "cj-model-menu", onKeyDown: U, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          autoFocus: !0,
          "aria-label": "Filter models",
          placeholder: "Type to filter",
          value: x,
          onChange: (j) => {
            y(j.target.value), A(0);
          }
        }
      ),
      /* @__PURE__ */ a("ul", { role: "listbox", "aria-label": "Models", className: "cj-model-list", children: [
        m.map((j, E) => /* @__PURE__ */ a(
          "li",
          {
            role: "option",
            "aria-selected": j.id === c,
            "data-active": E === I,
            className: "cj-model-row",
            onMouseEnter: () => A(E),
            onClick: () => Y(j.id),
            children: [
              /* @__PURE__ */ e("span", { className: "cj-model-check", children: j.id === c && /* @__PURE__ */ e(xt, { size: 13, "aria-hidden": "true" }) }),
              /* @__PURE__ */ a("span", { className: "cj-model-text", children: [
                /* @__PURE__ */ e("span", { className: "cj-model-title", children: j.name }),
                j.name !== j.id && /* @__PURE__ */ e("span", { className: "cj-model-id", children: j.id })
              ] })
            ]
          },
          j.id
        )),
        m.length === 0 && /* @__PURE__ */ e("li", { className: "cj-model-empty", children: "No model matches." })
      ] }),
      /* @__PURE__ */ e("div", { className: "cj-model-foot", children: "Saved for new builds too" })
    ] }),
    l && /* @__PURE__ */ e("span", { className: "cj-error cj-small", children: l })
  ] });
}
const J = { rail: [160, 340], chat: [360, 760], mainMin: 420, gap: 12 }, $ = { rail: 176, chat: 0 }, yn = 420, wn = 790, He = "conjure.panes.v2", ze = 16, Se = (t, [n, r]) => Math.min(r, Math.max(n, Math.round(t)));
function vn(t, n) {
  let r = Se(t.rail, J.rail);
  const i = !(t.chat > 0);
  let c = Se(i ? n > 0 ? n - 2 * J.gap - r - wn : yn : t.chat, J.chat);
  if (n > 0) {
    const s = n - 2 * J.gap - J.mainMin;
    r + c > s && (c = Math.max(J.chat[0], s - r)), r + c > s && (r = Math.max(J.rail[0], s - c));
  }
  return { rail: r, chat: c };
}
function Nn() {
  try {
    const t = JSON.parse(window.localStorage.getItem(He) || "null");
    return { rail: Number(t == null ? void 0 : t.rail) || $.rail, chat: Number(t == null ? void 0 : t.chat) || $.chat };
  } catch {
    return { ...$ };
  }
}
function An(t) {
  try {
    window.localStorage.setItem(He, JSON.stringify(t));
  } catch {
  }
}
function Cn() {
  const t = R(null), [n, r] = f(() => Nn()), [i, c] = f(0);
  F(() => {
    const o = t.current;
    if (!o) return;
    const h = () => c(o.clientWidth);
    h();
    const d = typeof ResizeObserver < "u" ? new ResizeObserver(h) : null;
    return d == null || d.observe(o), window.addEventListener("resize", h), () => {
      d == null || d.disconnect(), window.removeEventListener("resize", h);
    };
  }, []);
  const s = vn(n, i), l = re((o, h = !0) => {
    r(o), h && An(o);
  }, []);
  return { shell: t, fit: s, want: n, total: i, set: l };
}
function Me({ side: t, value: n, onChange: r, onReset: i }) {
  const [c, s] = f(!1), l = R({ x: 0, v: 0 }), [o, h] = J[t], d = t === "rail" ? 1 : -1, p = t === "rail" ? "Resize the builds list" : "Resize the chat";
  function g(N) {
    var x, y;
    N.preventDefault(), l.current = { x: N.clientX, v: n }, s(!0), (y = (x = N.currentTarget).setPointerCapture) == null || y.call(x, N.pointerId), document.body.style.userSelect = "none";
  }
  function v(N) {
    c && r(l.current.v + d * (N.clientX - l.current.x), !1);
  }
  function C(N) {
    var x, y;
    c && (s(!1), (y = (x = N.currentTarget).releasePointerCapture) == null || y.call(x, N.pointerId), document.body.style.userSelect = "", r(l.current.v + d * (N.clientX - l.current.x), !0));
  }
  function k(N) {
    const x = N.key === "ArrowRight" ? ze : N.key === "ArrowLeft" ? -ze : 0;
    x ? (N.preventDefault(), r(n + d * x, !0)) : N.key === "Home" ? (N.preventDefault(), r(o, !0)) : N.key === "End" && (N.preventDefault(), r(h, !0));
  }
  return /* @__PURE__ */ e(
    "div",
    {
      role: "separator",
      "aria-orientation": "vertical",
      "aria-label": p,
      "aria-valuemin": o,
      "aria-valuemax": h,
      "aria-valuenow": n,
      tabIndex: 0,
      title: `${p} (double-click to reset)`,
      className: "cj-resize",
      "data-side": t,
      "data-dragging": c,
      onPointerDown: g,
      onPointerMove: v,
      onPointerUp: C,
      onPointerCancel: C,
      onDoubleClick: i,
      onKeyDown: k
    }
  );
}
function kn({ spells: t, onPick: n, picked: r }) {
  return t.length === 0 ? null : /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", "aria-labelledby": "cj-starters", children: [
    /* @__PURE__ */ e("span", { id: "cj-starters", className: "cj-small", children: /* @__PURE__ */ e(D, { name: "starters" }) }),
    /* @__PURE__ */ e("ul", { className: "cj-chips", children: t.map((i) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ e(
      "button",
      {
        className: "cj-chip",
        title: r === i.id ? "Click again to clear" : i.summary,
        "aria-pressed": r === i.id,
        onClick: () => n(i),
        children: i.name
      }
    ) }, i.id)) })
  ] });
}
const En = {
  dark: {
    bg: "#0F0D12",
    // night
    surface: "#1C1822",
    text: "#F3EDE4",
    // bone
    muted: "#B9AFC2",
    accent: "#3A834A",
    // Kiro emerald, filled buttons
    accentText: "#3A834A",
    // the owner wants one green; 4.16:1 on the page, so 3:1 (large text, icons) is the bar
    onAccent: "#FFFFFF",
    // text on filled buttons
    warn: "#F5C451",
    // amber
    ghost: "#3A834A",
    // one green everywhere
    bruise: "#B48CF2",
    danger: "#FF6B6B",
    dangerFill: "#B3261E",
    // red filled buttons for Banish and Delete, white text
    border: "#3A3344"
  },
  light: {
    bg: "#F3EBDD",
    // parchment
    surface: "#E8DCC6",
    text: "#1A1420",
    muted: "#4A3F55",
    accent: "#3A834A",
    accentText: "#3A834A",
    onAccent: "#FFFFFF",
    warn: "#6E4B00",
    ghost: "#3A834A",
    bruise: "#5B2E9E",
    danger: "#A11A1A",
    dangerFill: "#B3261E",
    border: "#B8A88C"
  }
};
function $e(t) {
  const n = typeof t == "string" ? t.toLowerCase() : "";
  return n === "light" || n.endsWith("-light") ? "light" : n === "dark" || n.endsWith("-dark") ? "dark" : (typeof document < "u" ? document.documentElement.dataset.mode : void 0) === "light" ? "light" : "dark";
}
function zn(t) {
  return Object.fromEntries(Object.entries(En[$e(t)]).map(([n, r]) => [`--cj-${n}`, r]));
}
const Sn = '.conjure{background:var(--cj-bg);color:var(--cj-text);height:100%;min-height:520px;font-family:inherit;padding:16px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px}.conjure .cj-header{justify-content:space-between;flex:none}.conjure .cj-header h1{margin:0;font-size:1.25em}.conjure .cj-shell{flex:1;min-height:0;display:grid;grid-template-columns:var(--cj-rail, 176px) minmax(0,1fr) var(--cj-chat, 420px);position:relative;gap:12px}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{min-height:0;overflow-y:auto}.conjure .cj-chat{display:flex;flex-direction:column;gap:10px}.conjure .cj-messages{flex:1;min-height:0;overflow-y:auto;list-style:none;padding:0;margin:0}.conjure .cj-chat{padding:10px;overflow:hidden}.conjure .cj-embed{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}.conjure .cj-embed>*{flex:1;min-height:0}.conjure .cj-questions{display:flex;flex-direction:column;gap:8px;padding:8px 4px}.conjure .cj-question{display:flex;flex-direction:column;align-items:flex-start;gap:4px}.conjure .cj-bubble{border:1px solid var(--cj-border);border-radius:10px;padding:8px 10px;white-space:pre-wrap}.conjure .cj-bubble-user{align-self:flex-end;background:var(--cj-bg);color:var(--cj-muted)}.conjure button.cj-primary.cj-small{padding:5px 10px}@media (max-width: 900px){.conjure{height:auto}.conjure .cj-shell{grid-template-columns:1fr}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{overflow:visible}}.conjure .cj-small{font-size:.85em}.conjure .cj-tight{gap:6px}.conjure h2.cj-small{margin:4px 0 0}.conjure .cj-chips,.conjure .cj-builds{list-style:none;padding:0;margin:0;display:flex;gap:6px}.conjure .cj-chips{flex-wrap:wrap}.conjure .cj-builds{flex-direction:column}.conjure button.cj-chip{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:999px;padding:4px 10px;font:inherit;font-size:.85em;cursor:pointer}.conjure button.cj-chip[aria-pressed=true]{border-color:var(--cj-ghost);color:var(--cj-ghost)}.conjure button.cj-build{width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;background:transparent;color:var(--cj-text);border:1px solid transparent;border-radius:8px;padding:6px 8px;font:inherit;cursor:pointer}.conjure button.cj-build:hover{border-color:var(--cj-border)}.conjure button.cj-build[aria-current=true]{background:var(--cj-surface);border-color:var(--cj-border)}.conjure .cj-card{display:flex;align-items:center;gap:4px;border:1px solid var(--cj-border);border-radius:8px;padding-right:4px}.conjure .cj-card[data-selected=true]{background:var(--cj-surface);border-color:var(--cj-accentText)}.conjure .cj-card button.cj-build{flex:1;min-width:0;border:0;background:transparent}.conjure .cj-icons{display:flex;gap:2px;flex:none}.conjure button.cj-icon{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;background:transparent;color:var(--cj-muted);border:1px solid transparent;border-radius:6px;cursor:pointer}.conjure button.cj-icon:hover{color:var(--cj-text);border-color:var(--cj-border)}.conjure button.cj-icon.cj-error{color:var(--cj-danger)}.conjure button.cj-link{background:none;border:0;padding:0;color:var(--cj-ghost);font:inherit;cursor:pointer;text-decoration:underline}.conjure button.cj-link.cj-error{color:var(--cj-danger)}.conjure button.cj-chip:focus-visible,.conjure button.cj-build:focus-visible,.conjure button.cj-link:focus-visible{outline:2px solid var(--cj-accent);outline-offset:2px}.conjure *{box-sizing:border-box}.conjure h1,.conjure h2,.conjure h3{color:var(--cj-text);margin:0 0 8px}.conjure .cj-label-plain{color:var(--cj-muted);font-weight:400;font-size:.85em}.conjure .cj-muted{color:var(--cj-muted)}.conjure .cj-panel{background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:12px;padding:16px}.conjure .cj-stack{display:flex;flex-direction:column;gap:12px}.conjure .cj-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.conjure button.cj-primary{background:var(--cj-accent);color:var(--cj-onAccent);border:0;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer}.conjure button.cj-primary:disabled{opacity:.6;cursor:not-allowed}.conjure button.cj-primary .cj-label-plain{color:var(--cj-onAccent)}.conjure button.cj-secondary{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:8px 12px;cursor:pointer}.conjure button:focus-visible,.conjure input:focus-visible,.conjure textarea:focus-visible,.conjure summary:focus-visible{outline:2px solid var(--cj-accent);outline-offset:2px}.conjure textarea,.conjure input[type=text]{width:100%;background:var(--cj-bg);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:10px;font:inherit}.conjure textarea:focus,.conjure input[type=text]:focus{border-color:var(--cj-accent);outline:1px solid var(--cj-accent);outline-offset:0}.conjure .cj-tag{display:inline-block;border:1px solid var(--cj-bruise);color:var(--cj-bruise);border-radius:999px;padding:0 8px;font-size:.75em}.conjure .cj-warn{color:var(--cj-warn)}.conjure .cj-ok{color:var(--cj-ghost)}.conjure .cj-error{color:var(--cj-danger)}.conjure .cj-stages{display:flex;gap:2px;row-gap:6px;align-items:center;flex-wrap:wrap;flex:1 1 auto;min-width:0;list-style:none;padding:0;margin:0}.conjure .cj-stage{border:1px solid var(--cj-border);border-radius:8px;padding:3px 8px;font-size:.85em;white-space:nowrap;color:var(--cj-muted)}.conjure .cj-stage[data-state=done]{color:var(--cj-accentText);border-color:var(--cj-accentText)}.conjure .cj-stage[data-state=current]{color:var(--cj-onAccent);background:var(--cj-accent);border-color:var(--cj-accent);font-weight:700}.conjure .cj-stage[data-state=failed]{color:var(--cj-danger);border-color:var(--cj-danger)}.conjure .cj-arrow{display:inline-flex;list-style:none;color:var(--cj-muted)}.conjure .cj-stage[data-state=current] .cj-label-plain{color:var(--cj-onAccent)}.conjure .cj-arrow[data-state=reached],.conjure .cj-arrow[data-state=working]{color:var(--cj-accentText)}.conjure .cj-spin{display:inline-flex;transform-origin:50% 50%;animation:cj-spin 1s linear infinite}.conjure table{width:100%;border-collapse:collapse}.conjure th,.conjure td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--cj-border)}.conjure .cj-with-icon{display:inline-flex;align-items:center;gap:8px}.conjure .cj-ghost{display:inline-flex;vertical-align:middle;color:var(--cj-ghost)}.conjure .cj-ghost[data-running=true]{animation:cj-float 1.4s ease-in-out infinite}@keyframes cj-float{0%,to{transform:translateY(0)}50%{transform:translateY(-3px)}}@keyframes cj-spin{0%{transform:rotate(0)}to{transform:rotate(360deg)}}@media (prefers-reduced-motion: reduce){.conjure .cj-ghost[data-running=true],.conjure .cj-spin{animation:none}}.conjure .cj-pass{color:var(--cj-accentText)}.conjure .cj-rules{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:6px}.conjure .cj-rule{display:grid;grid-template-columns:18px 76px 1fr;gap:6px;align-items:start}.conjure .cj-rule>.cj-small{grid-column:3}.conjure button.cj-link.cj-plain-link{color:var(--cj-accent);text-decoration:none;font-weight:600}.conjure button.cj-link.cj-plain-link:hover{text-decoration:underline}.conjure button.cj-build strong{font-size:.85em;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.conjure button.cj-icon{position:relative}.conjure button.cj-icon[data-tip]:hover:after,.conjure button.cj-icon[data-tip]:focus-visible:after{content:attr(data-tip);position:absolute;right:0;top:calc(100% + 4px);z-index:20;white-space:nowrap;font-size:11px;padding:3px 6px;border-radius:4px;background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);pointer-events:none;box-shadow:0 2px 6px #00000040}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat,.conjure .cj-scrollbox{overscroll-behavior:contain}.conjure .cj-scrollbox{overflow-y:auto}.conjure .cj-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.conjure .cj-track{flex-wrap:nowrap;min-width:0}.conjure button.cj-cancel:hover,.conjure button.cj-cancel:focus-visible{border-color:var(--cj-danger);color:var(--cj-danger)}@media (min-width: 901px){.conjure .cj-main{display:flex;flex-direction:column;overflow:hidden}.conjure .cj-main>*{flex:0 1 auto;min-height:0;overflow-y:auto}.conjure .cj-main>.cj-fixed{flex:none;overflow:visible}}.conjure .cj-model{position:relative;display:flex;flex-direction:column;gap:4px;padding-top:4px}.conjure button.cj-model-trigger{display:inline-flex;align-items:center;gap:6px;height:28px;min-width:0;align-self:flex-start;background:transparent;border:0;padding:0 4px;border-radius:6px;color:var(--cj-muted);font:inherit;font-size:12px;cursor:pointer}.conjure button.cj-model-trigger:hover{color:var(--cj-text)}.conjure .cj-model-name{max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}.conjure .cj-model-chev{flex:none}.conjure .cj-model-menu{position:absolute;bottom:calc(100% + 4px);left:0;z-index:30;width:min(320px,100%);max-height:300px;display:flex;flex-direction:column;background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:12px;box-shadow:0 8px 24px #00000059;overflow:hidden}.conjure .cj-model-menu input[type=text]{margin:6px;width:calc(100% - 12px);padding:4px 8px;font-size:13px}.conjure .cj-model-list{list-style:none;margin:0;padding:4px;overflow-y:auto;flex:1;min-height:0}.conjure .cj-model-row{display:flex;align-items:center;gap:10px;padding:6px 10px;border-radius:8px;cursor:pointer}.conjure .cj-model-row[data-active=true]{background:var(--cj-bg)}.conjure .cj-model-check{width:14px;flex:none;color:var(--cj-accent);display:inline-flex}.conjure .cj-model-text{display:flex;flex-direction:column;min-width:0}.conjure .cj-model-title{font-size:13px;font-weight:600;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.conjure .cj-model-row[aria-selected=true] .cj-model-title{color:var(--cj-accent)}.conjure .cj-model-id{font-size:11px;color:var(--cj-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.conjure .cj-model-empty{padding:10px;font-size:12px;color:var(--cj-muted)}.conjure .cj-model-foot{padding:6px 12px;font-size:11px;color:var(--cj-muted);border-top:1px solid var(--cj-border)}.conjure button.cj-secondary.cj-go:hover,.conjure button.cj-secondary.cj-go:focus-visible{border-color:var(--cj-accent);color:var(--cj-accent)}.conjure button.cj-secondary.cj-go:disabled{cursor:not-allowed}.conjure .cj-report{display:flex;flex-direction:column;gap:20px;padding-top:10px}.conjure .cj-report-section+.cj-report-section{border-top:1px solid var(--cj-border);padding-top:16px}.conjure .cj-folders{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.conjure .cj-builds li:nth-last-child(-n+2) button.cj-icon[data-tip]:hover:after,.conjure .cj-builds li:nth-last-child(-n+2) button.cj-icon[data-tip]:focus-visible:after{top:auto;bottom:calc(100% + 4px)}.conjure .cj-busy-note{margin:0;padding:6px 4px}.conjure .cj-dialog{padding:12px;gap:10px}.conjure .cj-rail .cj-dialog:not(.cj-panel){border:1px solid var(--cj-border);border-radius:12px}.conjure .cj-dialog-title{display:flex;flex-direction:column;gap:2px;margin:0;font-size:1em}.conjure .cj-dialog-app{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.85em;font-weight:600;overflow-wrap:anywhere;color:var(--cj-text)}.conjure .cj-facts{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;margin:0;font-size:.85em}.conjure .cj-facts dt{color:var(--cj-muted)}.conjure .cj-facts dd{margin:0;overflow-wrap:anywhere}.conjure .cj-facts code{font-size:.95em}.conjure .cj-note{margin:0;font-size:.85em;color:var(--cj-muted)}.conjure .cj-steps{margin:0;padding-left:18px;font-size:.9em;display:flex;flex-direction:column;gap:4px}.conjure .cj-actions{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.conjure .cj-actions button{white-space:nowrap}.conjure .cj-dialog pre,.conjure pre.cj-cmds{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:.8em;padding:8px;border-radius:8px;background:var(--cj-bg);border:1px solid var(--cj-border)}.conjure details>summary.cj-small{cursor:pointer;color:var(--cj-muted)}.conjure button.cj-secondary.cj-small{padding:5px 10px}.conjure button.cj-danger-fill{background:var(--cj-dangerFill);color:var(--cj-onAccent);border:0;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer}.conjure button.cj-danger-fill.cj-small{padding:5px 10px}.conjure button.cj-danger-fill:disabled{opacity:.6;cursor:not-allowed}.conjure button.cj-danger-fill .cj-label-plain{color:var(--cj-onAccent)}.conjure button.cj-primary:hover:not(:disabled),.conjure button.cj-danger-fill:hover:not(:disabled){filter:brightness(1.15)}.conjure button.cj-primary:active:not(:disabled),.conjure button.cj-danger-fill:active:not(:disabled){filter:brightness(.92)}.conjure .cj-resize{position:absolute;top:0;bottom:0;width:12px;z-index:3;cursor:col-resize;touch-action:none;outline:none}.conjure .cj-resize[data-side=rail]{left:var(--cj-rail, 176px)}.conjure .cj-resize[data-side=chat]{right:var(--cj-chat, 420px)}.conjure .cj-resize:after{content:"";position:absolute;top:8px;bottom:8px;left:5px;width:2px;border-radius:2px;background:transparent}.conjure .cj-resize:hover:after,.conjure .cj-resize:focus-visible:after,.conjure .cj-resize[data-dragging=true]:after{background:#8e48ff}.conjure .cj-resize:after{transition:background-color 0s linear 0s}.conjure .cj-resize:hover:after{transition-delay:.4s}.conjure .cj-resize:focus-visible:after,.conjure .cj-resize[data-dragging=true]:after{transition-delay:0s}.conjure .cj-resize:focus:not(:focus-visible):after{background:transparent}@media (max-width: 900px){.conjure .cj-resize{display:none}}.conjure .cj-description-wrap{position:relative}.conjure .cj-description-wrap textarea{padding-right:44px;display:block}.conjure button.cj-optimize{position:absolute;right:6px;bottom:6px;width:32px;height:32px;border-radius:8px;border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;background:transparent;color:var(--cj-muted)}.conjure button.cj-optimize:hover:not(:disabled){color:var(--cj-accent);background:color-mix(in srgb,var(--cj-accent) 10%,transparent)}.conjure button.cj-optimize:disabled{opacity:.4;cursor:not-allowed}.conjure button.cj-optimize[data-active]{opacity:1;color:var(--cj-accent);background:color-mix(in srgb,var(--cj-accent) 20%,transparent)}.conjure .cj-optimize-overlay{position:absolute;top:0;right:0;bottom:0;left:0;z-index:10;display:flex;align-items:center;justify-content:center;border-radius:8px;pointer-events:none;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);background:color-mix(in srgb,var(--cj-surface) 62%,transparent)}.conjure .cj-optimize-pill{display:inline-flex;align-items:center;gap:8px;padding:6px 6px 6px 16px;border-radius:999px;font-size:14px;font-weight:500;color:var(--cj-text);background:color-mix(in srgb,var(--cj-accent) 12%,var(--cj-surface));border:1px solid color-mix(in srgb,var(--cj-accent) 35%,transparent);box-shadow:0 8px 24px color-mix(in srgb,var(--cj-accent) 30%,transparent),0 1px 3px #0000001f}.conjure .cj-optimize-pill .cj-spin{color:var(--cj-accent)}.conjure button.cj-optimize-cancel{pointer-events:auto;width:28px;height:28px;flex:none;border-radius:999px;border:none;padding:0;display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;background:transparent;color:var(--cj-muted)}.conjure button.cj-optimize-cancel:hover{color:var(--cj-text);background:color-mix(in srgb,var(--cj-text) 10%,transparent)}.conjure .cj-optimize-cancel-label{display:none}@media (pointer: coarse){.conjure button.cj-optimize-cancel{width:auto;min-width:44px;height:44px;padding:0 14px 0 12px;color:var(--cj-text);background:color-mix(in srgb,var(--cj-text) 8%,transparent)}.conjure .cj-optimize-cancel-label{display:inline}}.conjure .cj-tight-row{display:inline-flex;align-items:center;gap:4px}', ce = { ingredients: [], backendRuntime: "python", os: ["macos", "linux", "windows"], lifecycle: "gateway", letConjureDecide: !0 };
function Mn(t, n) {
  return t.letConjureDecide || t.ingredients.length === 0 ? "Conjure decides" : t.ingredients.map((r) => {
    var i;
    return ((i = n.find((c) => c.id === r)) == null ? void 0 : i.label) ?? r;
  }).join(", ");
}
const _e = "conjure.seenPassed", pe = "conjure.openBuild";
function In() {
  try {
    return window.localStorage.getItem(pe);
  } catch {
    return null;
  }
}
function Ie(t) {
  try {
    t ? window.localStorage.setItem(pe, t) : window.localStorage.removeItem(pe);
  } catch {
  }
}
function Un() {
  try {
    const t = JSON.parse(localStorage.getItem(_e) || "{}");
    return t && typeof t == "object" && !Array.isArray(t) ? t : {};
  } catch {
    return {};
  }
}
function Bn(t) {
  try {
    localStorage.setItem(_e, JSON.stringify(t));
  } catch {
  }
}
function Yn(t, n) {
  return t.filter((r) => r.status === "waiting_user" || r.status === "passed" && n[r.id] !== r.updatedAt).length;
}
function Fn() {
  const t = R(null);
  return ht(() => {
    const n = t.current;
    if (!n || typeof window > "u") return;
    const r = () => {
      if (window.innerWidth <= 900) {
        n.style.height = "";
        return;
      }
      n.style.height = `${Math.max(520, window.innerHeight - n.getBoundingClientRect().top)}px`;
    };
    r(), window.addEventListener("resize", r);
    const i = typeof ResizeObserver < "u" ? new ResizeObserver(r) : null;
    return i == null || i.observe(document.body), () => {
      window.removeEventListener("resize", r), i == null || i.disconnect();
    };
  }, []), t;
}
function Dn({ renderBuild: t, renderCrypt: n }) {
  var be, ye;
  const r = $e((be = Yt()) == null ? void 0 : be.mode), i = Fn(), c = Cn(), s = (ye = Ft) == null ? void 0 : ye(), [l, o] = f([]), [h, d] = f([]), [p, g] = f(null), [v, C] = f(null), [k, N] = f([]), [x, y] = f(ce), [I, A] = f({}), [S, m] = f(""), [Y, U] = f(null), O = R(In()), T = R(!1), [j, E] = f(!1), [u, w] = f(null), [K, V] = f(!1), [tt, fe] = f(!1), [te, nt] = Vt(), [ne, at] = f(() => Un());
  F(() => {
    const b = k.find((z) => z.id === Y);
    if (b && b.status === "passed" && ne[b.id] !== b.updatedAt) {
      const z = { ...ne, [b.id]: b.updatedAt };
      at(z), Bn(z);
    }
  }, [Y, k, ne]);
  const ge = Yn(k, ne);
  F(() => {
    try {
      s == null || s(ge);
    } catch {
    }
  }, [ge, s]);
  const P = re(async () => {
    const z = ((await B.get("/builds")).builds ?? []).filter((W) => W.status !== "removed");
    return N(z), U((W) => W && !z.some((H) => H.id === W) ? null : W), z;
  }, []);
  F(() => {
    B.get("/ingredients").then((b) => o(b.ingredients ?? [])).catch(() => w("Could not load the app parts.")), B.get("/spells").then((b) => d(b.spells ?? [])).catch(() => {
    }), B.get("/docs/status").then(C).catch(() => {
    }), P().then((b) => {
      const z = O.current, W = z && b.some((X) => X.id === z) ? z : null, H = b.find((X) => X.status === "running" || X.status === "waiting_user"), de = W ?? (H == null ? void 0 : H.id) ?? null;
      de && U((X) => X ?? de), T.current = !0, Ie(de);
    }).catch(() => w("Could not load your past builds. Reload the page to try again.")).finally(() => {
      T.current = !0;
    });
  }, [P]);
  const xe = k.some((b) => b.awaiting === "uninstall");
  F(() => {
    if (!xe) return;
    const b = setInterval(() => {
      P().catch(() => {
      });
    }, 3e3);
    return () => clearInterval(b);
  }, [xe, P]), F(() => {
    T.current && Ie(Y);
  }, [Y]);
  function ct() {
    m(""), y(ce), A({}), g(null);
  }
  function rt(b) {
    m(b), p && !b.trim() && g(null);
  }
  function it(b) {
    if (b.id === p) {
      ct();
      return;
    }
    const z = Xe(b.ingredients, l);
    m(b.description), y({ ...ce, letConjureDecide: !1, ingredients: z.ids, backendRuntime: b.options.backendRuntime ?? "python" }), A(z.added), g(b.id), w(null);
  }
  async function ot() {
    w(null), fe(!0);
    try {
      const b = await B.post("/builds", { description: S, selections: x, spellId: p });
      U(b.build.id), E(!1), y(ce), A({}), g(null), P().catch(() => {
      });
    } catch (b) {
      if (b instanceof L && b.code === "busy") {
        const z = b.body.running;
        w(`The cauldron is busy with ${(z == null ? void 0 : z.appName) || (z == null ? void 0 : z.id) || "another build"}. Wait for it, or cancel it first.`);
      } else
        w(b instanceof Error ? b.message : "Could not start the build.");
    } finally {
      fe(!1);
    }
  }
  async function st() {
    V(!0);
    try {
      await B.post("/docs/sync"), C(await B.get("/docs/status"));
    } catch (b) {
      w(b instanceof Error ? `Could not sync the docs: ${b.message}` : "Could not sync the docs.");
    } finally {
      V(!1);
    }
  }
  const lt = /* @__PURE__ */ a("div", { className: "cj-main cj-stack", "aria-label": "New app", children: [
    /* @__PURE__ */ a(Lt, { value: S, onChange: rt, onPlan: ot, disabled: tt, error: u, children: [
      /* @__PURE__ */ a("div", { className: "cj-row cj-small", children: [
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ e(D, { name: "ingredients" }),
          ": ",
          /* @__PURE__ */ e("strong", { children: Mn(x, l) })
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-link cj-plain-link", "aria-expanded": j, onClick: () => E((b) => !b), children: j ? "Hide parts" : "Edit parts" })
      ] }),
      /* @__PURE__ */ e(kn, { spells: h, onPick: it, picked: p })
    ] }),
    j && /* @__PURE__ */ e(
      xn,
      {
        all: l,
        value: x,
        added: I,
        onChange: (b, z) => {
          y(b), A(z);
        }
      }
    )
  ] });
  return /* @__PURE__ */ e(Je.Provider, { value: te, children: /* @__PURE__ */ a("div", { ref: i, className: "conjure", "data-mode": r, style: zn(r), children: [
    /* @__PURE__ */ e("style", { children: Sn }),
    /* @__PURE__ */ e(mn, { level: te }),
    /* @__PURE__ */ a("header", { className: "cj-row cj-header", children: [
      /* @__PURE__ */ a("div", { className: "cj-header-start", children: [
        /* @__PURE__ */ a("h1", { children: [
          /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": k.some((b) => b.status === "running"), "aria-hidden": "true", children: /* @__PURE__ */ e(Qe, { size: 22 }) }),
          " ",
          /* @__PURE__ */ e(D, { name: "builder" }),
          /* @__PURE__ */ e(Xt, { level: te })
        ] }),
        /* @__PURE__ */ e(Wt, { level: te, onChange: nt })
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-header-end", children: [
        /* @__PURE__ */ e(Ce, { place: "header" }),
        (v == null ? void 0 : v.stale) && /* @__PURE__ */ a("div", { role: "status", className: "cj-row cj-warn cj-small", children: [
          /* @__PURE__ */ a("span", { children: [
            /* @__PURE__ */ e(D, { name: "docs" }),
            " are over ",
            v.staleDays,
            " days old."
          ] }),
          /* @__PURE__ */ a("button", { className: "cj-secondary cj-with-icon", onClick: st, disabled: K, "aria-busy": K, children: [
            K && /* @__PURE__ */ e(M, {}),
            K ? "Syncing…" : "Sync docs"
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ a(
      "div",
      {
        ref: c.shell,
        className: "cj-shell",
        style: { "--cj-rail": `${c.fit.rail}px`, "--cj-chat": `${c.fit.chat}px` },
        children: [
          /* @__PURE__ */ e(
            Me,
            {
              side: "rail",
              value: c.fit.rail,
              onChange: (b, z) => c.set({ ...c.fit, rail: b }, z),
              onReset: () => c.set({ ...c.fit, rail: $.rail })
            }
          ),
          /* @__PURE__ */ e(
            Me,
            {
              side: "chat",
              value: c.fit.chat,
              onChange: (b, z) => c.set({ ...c.fit, chat: b }, z),
              onReset: () => c.set({ ...c.fit, chat: $.chat })
            }
          ),
          /* @__PURE__ */ a("aside", { className: "cj-rail cj-stack", "aria-label": "Builds", children: [
            /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", onClick: () => {
              U(null), w(null);
            }, "aria-pressed": Y === null, children: [
              /* @__PURE__ */ e(bt, { size: 16, "aria-hidden": "true" }),
              " New app"
            ] }),
            n == null ? void 0 : n(k, U, () => {
              P().catch(() => {
              });
            }, Y)
          ] }),
          Y && t ? t(Y, () => {
            P().catch(() => {
            });
          }) : /* @__PURE__ */ a(Z, { children: [
            lt,
            /* @__PURE__ */ a("section", { className: "cj-chat cj-panel", "aria-label": "Chat with the build agent", children: [
              /* @__PURE__ */ e("strong", { children: "Conversation" }),
              /* @__PURE__ */ a("p", { className: "cj-muted", children: [
                /* @__PURE__ */ e(D, { name: "agent" }),
                " talks to you here once you start a plan."
              ] }),
              /* @__PURE__ */ e("div", { style: { marginTop: "auto" }, children: /* @__PURE__ */ e(Ge, {}) })
            ] })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ e(Ce, { place: "bottom" })
  ] }) });
}
async function Rn() {
  throw new Error("The Conjurer is busy with this stage.");
}
function On({ buildId: t, slotKey: n, canReply: r, questions: i, onReply: c, version: s, model: l, busy: o = !1 }) {
  const h = se(), d = r && i && i.length > 0, [p, g] = f(null), [v, C] = f(null);
  async function k(y, I) {
    g(y), C(null);
    try {
      await c(I);
    } catch (A) {
      C(A instanceof Error ? A.message : "Could not send the answer.");
    } finally {
      g(null);
    }
  }
  const N = /* @__PURE__ */ e("p", { className: "cj-muted cj-small cj-busy-note", role: "status", children: "The Conjurer is busy with this stage. You can send messages again when it stops, or press Cancel build." }), x = d ? /* @__PURE__ */ a("div", { className: "cj-questions", role: "group", "aria-label": "Questions", children: [
    i.map((y, I) => /* @__PURE__ */ a("div", { className: "cj-question", children: [
      /* @__PURE__ */ e("strong", { children: y.question }),
      /* @__PURE__ */ a(
        "button",
        {
          className: "cj-chip cj-with-icon",
          disabled: p !== null,
          "aria-busy": p === I,
          onClick: () => k(I, y.recommended),
          title: "Send the recommended answer",
          children: [
            p === I && /* @__PURE__ */ e(M, {}),
            "Use recommended: ",
            y.recommended
          ]
        }
      )
    ] }, I)),
    v && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error cj-small", children: v })
  ] }) : null;
  return /* @__PURE__ */ a("section", { className: "cj-chat cj-panel", "aria-label": "Chat with the build agent", children: [
    /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
      /* @__PURE__ */ e("strong", { children: "Conversation" }),
      /* @__PURE__ */ a("button", { className: "cj-primary cj-small cj-with-icon", onClick: () => h(`/chat?sid=${encodeURIComponent(n)}`), children: [
        /* @__PURE__ */ e(yt, { size: 14, "aria-hidden": "true" }),
        " Open full chat"
      ] })
    ] }),
    we ? /* @__PURE__ */ e("div", { className: "cj-embed", children: /* @__PURE__ */ e(
      we,
      {
        slotKey: n,
        frameless: !0,
        startAtBottom: !0,
        hide: ["header"],
        placeholder: r ? "Answer the Conjurer, or ask for changes" : "Message the Conjurer",
        aboveComposer: o ? N : x,
        onSend: o ? Rn : r ? (y) => c(y) : void 0
      }
    ) }) : /* @__PURE__ */ e(Tn, { buildId: t, version: s, canReply: r, askBox: x, onReply: c }),
    /* @__PURE__ */ e(Ge, { buildId: t, current: l })
  ] });
}
function Tn({ buildId: t, version: n, canReply: r, askBox: i, onReply: c }) {
  const [s, l] = f([]), [o, h] = f(""), [d, p] = f(!1), g = R(null);
  F(() => {
    B.get(`/builds/${t}/messages?limit=30`).then((C) => l(C.messages ?? [])).catch(() => l([]));
  }, [t, n]), F(() => {
    g.current && (g.current.scrollTop = g.current.scrollHeight);
  }, [s]);
  async function v() {
    p(!0);
    try {
      await c(o), h("");
    } finally {
      p(!1);
    }
  }
  return /* @__PURE__ */ a(Z, { children: [
    /* @__PURE__ */ e("ul", { className: "cj-stack cj-messages", ref: g, children: s.slice(-30).map((C, k) => /* @__PURE__ */ e("li", { className: C.role === "user" ? "cj-bubble cj-bubble-user" : "cj-bubble", children: (C.content ?? C.text ?? "").slice(0, 600) }, k)) }),
    i,
    r && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Reply", value: o, onChange: (C) => h(C.target.value), placeholder: "Answer the questions" }),
      /* @__PURE__ */ a("button", { className: "cj-secondary cj-with-icon", onClick: v, disabled: !o.trim() || d, "aria-busy": d, children: [
        d && /* @__PURE__ */ e(M, {}),
        "Send"
      ] })
    ] })
  ] });
}
function Ln({ findings: t, round: n }) {
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Check findings", children: [
    /* @__PURE__ */ a("h3", { children: [
      /* @__PURE__ */ e(D, { name: "checker" }),
      " ",
      /* @__PURE__ */ a("span", { className: "cj-muted", children: [
        "round ",
        n
      ] })
    ] }),
    t.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-ok", children: "No findings." }) : /* @__PURE__ */ a("table", { children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("th", { children: "Rule" }),
        /* @__PURE__ */ e("th", { children: "File" }),
        /* @__PURE__ */ e("th", { children: "Message" })
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: t.map((r, i) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { className: r.severity === "error" ? "cj-error" : "cj-warn", children: r.rule }),
        /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("code", { children: r.path }) }),
        /* @__PURE__ */ e("td", { children: r.message })
      ] }, i)) })
    ] })
  ] });
}
function Ue(t) {
  const n = t.handOff;
  return n && n.verb === "install" && t.status === "passed" ? n : null;
}
const Be = ee[5], Zn = 'From a terminal, `kirocrew app enable` is refused until you trust the app in the dashboard ("third-party app execution is disabled"). Trust it in Apps → Library instead. `kirocrew config set agent.apps_allow_third_party true` lifts this for every third-party app, so their code runs without asking.';
function Ye(t) {
  return t.split("`").map((n, r) => r % 2 ? /* @__PURE__ */ e("code", { children: n }, r) : /* @__PURE__ */ e(oe, { children: n }, r));
}
function Kn(t) {
  return Array.isArray(t) ? t.length ? t.join(", ") : "None" : t === !0 ? "Yes" : t === !1 ? "No" : t && typeof t == "object" ? Object.keys(t).length ? JSON.stringify(t) : "None" : String(t);
}
function Fe(t, n) {
  t(n), window.setTimeout(() => window.location.reload(), 50);
}
function Vn({ build: t, permissions: n, pageRoute: r, onChanged: i }) {
  const c = se(), [s, l] = f(!1), [o, h] = f(!1), [d, p] = f(() => Ue(t)), g = Ue(t);
  F(() => {
    g && p((U) => U ?? g);
  }, [g]);
  const [v, C] = f(null), [k, N] = f(null), x = k !== null, [y, I] = f(!1);
  if (t.status === "failed" || t.status === "cancelled") return null;
  const A = t.status === "installed", S = [`kirocrew app install ${t.sourcePath}`, `kirocrew app enable ${t.appName}`, `kirocrew app dev ${t.appName}`];
  async function m(U, O = {}, T = U) {
    N(T), C(null);
    try {
      const j = await B.post(U, O);
      p(j.handOff ?? null), h(!1), i();
    } catch (j) {
      j instanceof L && j.code === "name_clash" ? h(!0) : j instanceof L ? C({ text: j.message, commands: j.body.commands }) : C({ text: "Something went wrong." });
    } finally {
      N(null);
    }
  }
  async function Y(U) {
    var O;
    try {
      await ((O = navigator.clipboard) == null ? void 0 : O.writeText(U)), I(!0);
    } catch {
      I(!1);
    }
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack cj-fixed", "aria-label": "Install", children: [
    /* @__PURE__ */ e("h3", { children: /* @__PURE__ */ e(D, { themed: Be.themed, plain: Be.plain }) }),
    A ? /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("span", { className: "cj-ok", children: "Installed and enabled." }),
      r && /* @__PURE__ */ e("button", { className: "cj-primary", onClick: () => c(r), children: "Open app" })
    ] }) : d ? /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", children: [
      /* @__PURE__ */ e("p", { className: "cj-note", children: d.sync ? `${t.appName} changed. Crew asks you, the owner, to Sync it in the Library. No uninstall is needed. Do this, then press Done:` : d.enableOnly ? `${t.appName} is installed. Crew asks you, the owner, to trust a new app before it runs. Do this, then press Done:` : `Only you, the owner, can ${d.verb} apps in Crew. Do this, then press Done:` }),
      /* @__PURE__ */ e("ol", { className: "cj-steps", children: d.steps.map((U, O) => /* @__PURE__ */ e("li", { children: U }, O)) }),
      !d.enableOnly && !d.sync && /* @__PURE__ */ a("dl", { className: "cj-facts", children: [
        /* @__PURE__ */ e("dt", { children: "Path" }),
        /* @__PURE__ */ e("dd", { children: /* @__PURE__ */ e("code", { children: d.sourcePath }) })
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-actions", children: [
        d.enableOnly || d.sync ? /* @__PURE__ */ e("button", { className: "cj-primary cj-small", onClick: () => Fe(c, d.appStoreRoute), children: "Open Apps → Library" }) : /* @__PURE__ */ e(
          "button",
          {
            className: "cj-primary cj-small",
            onClick: async () => {
              await Y(d.sourcePath), Fe(c, d.appStoreRoute);
            },
            children: "Copy path and open the App Store"
          }
        ),
        /* @__PURE__ */ a("button", { className: "cj-secondary cj-small cj-go cj-with-icon", disabled: x, "aria-busy": k === "done", onClick: () => m(`/builds/${t.id}/${d.verb}/confirm`, {}, "done"), children: [
          k === "done" && /* @__PURE__ */ e(M, {}),
          "Done"
        ] })
      ] }),
      y && /* @__PURE__ */ e("p", { className: "cj-note cj-ok", children: "Path copied. Paste it in Sources → Install from a local directory." }),
      /* @__PURE__ */ a("details", { children: [
        /* @__PURE__ */ e("summary", { className: "cj-small", children: "Or use a terminal on the Crew host" }),
        /* @__PURE__ */ e("pre", { className: "cj-cmds", children: d.commands.join(`
`) }),
        d.policyNote && /* @__PURE__ */ e("p", { className: "cj-note cj-warn", children: Ye(d.policyNote) })
      ] })
    ] }) : s ? /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", children: [
      /* @__PURE__ */ e("p", { className: "cj-note", children: "No problem. To install it later, run:" }),
      /* @__PURE__ */ e("pre", { className: "cj-cmds", children: S.join(`
`) }),
      /* @__PURE__ */ e("p", { className: "cj-note cj-warn", children: Ye(Zn) })
    ] }) : o ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack cj-tight", children: [
      /* @__PURE__ */ a("dl", { className: "cj-facts", children: [
        /* @__PURE__ */ e("dt", { children: "App" }),
        /* @__PURE__ */ e("dd", { children: /* @__PURE__ */ e("code", { children: t.appName }) }),
        /* @__PURE__ */ e("dt", { children: "Problem" }),
        /* @__PURE__ */ e("dd", { className: "cj-warn", children: "An app with this name is already installed" })
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-actions", children: [
        /* @__PURE__ */ a("button", { className: "cj-primary cj-small cj-with-icon", disabled: x, "aria-busy": k === "replace", onClick: () => m(`/builds/${t.id}/install`, { replaceExisting: !0 }, "replace"), children: [
          k === "replace" && /* @__PURE__ */ e(M, {}),
          "Yes, replace it"
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary cj-small", onClick: () => {
          h(!1), l(!0);
        }, children: "No, keep the installed one" })
      ] })
    ] }) : /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", children: [
      /* @__PURE__ */ e("p", { className: "cj-note", children: "Install and enable this app now?" }),
      /* @__PURE__ */ a("dl", { className: "cj-facts", children: [
        /* @__PURE__ */ e("dt", { children: "App" }),
        /* @__PURE__ */ e("dd", { children: /* @__PURE__ */ e("code", { children: t.appName }) }),
        Object.keys(n).length === 0 ? /* @__PURE__ */ a(Z, { children: [
          /* @__PURE__ */ e("dt", { children: "Permissions" }),
          /* @__PURE__ */ e("dd", { children: "None" })
        ] }) : Object.entries(n).map(([U, O]) => /* @__PURE__ */ a(oe, { children: [
          /* @__PURE__ */ e("dt", { children: U }),
          /* @__PURE__ */ e("dd", { children: Kn(O) })
        ] }, U))
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-actions", children: [
        /* @__PURE__ */ a("button", { className: "cj-primary cj-small cj-with-icon", disabled: x, "aria-busy": k === "install", onClick: () => m(`/builds/${t.id}/install`, {}, "install"), children: [
          k === "install" && /* @__PURE__ */ e(M, {}),
          "Yes, install it"
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary cj-small", onClick: () => l(!0), children: "Not now" })
      ] })
    ] }),
    v && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error cj-stack cj-tight", children: [
      /* @__PURE__ */ e("p", { className: "cj-note cj-error", children: v.text }),
      v.commands && /* @__PURE__ */ e("pre", { className: "cj-cmds", children: v.commands.join(`
`) })
    ] })
  ] });
}
const Qn = { build: "cj-ok", unchecked: "cj-warn", "not built": "cj-error" };
function qn({ plan: t, onApprove: n, onAskChanges: r, nameClash: i, busy: c, busyKey: s = null }) {
  const [l, o] = f(""), [h, d] = f("");
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Build plan", children: [
    /* @__PURE__ */ a("h3", { children: [
      t.displayName,
      " ",
      /* @__PURE__ */ a("span", { className: "cj-muted", children: [
        "(",
        t.name,
        ")"
      ] })
    ] }),
    /* @__PURE__ */ e("p", { children: t.description }),
    /* @__PURE__ */ a("table", { children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("th", { children: "Part" }),
        /* @__PURE__ */ e("th", { children: "Label" }),
        /* @__PURE__ */ e("th", { children: "What and why" })
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: t.contributions.map((p, g) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { children: p.ingredient }),
        /* @__PURE__ */ e("td", { className: Qn[p.label], children: p.label }),
        /* @__PURE__ */ a("td", { children: [
          p.summary,
          p.reason && /* @__PURE__ */ e("div", { className: "cj-muted", children: p.reason }),
          p.docRef && /* @__PURE__ */ e("code", { className: "cj-muted", children: p.docRef })
        ] })
      ] }, g)) })
    ] }),
    /* @__PURE__ */ a("div", { children: [
      /* @__PURE__ */ e("strong", { children: "Permissions it will declare" }),
      t.permissions.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted", children: "None." }) : /* @__PURE__ */ e("ul", { children: t.permissions.map((p, g) => /* @__PURE__ */ a("li", { children: [
        /* @__PURE__ */ e("code", { children: p.field }),
        ": ",
        p.why,
        p.advisory && /* @__PURE__ */ e("span", { className: "cj-tag", style: { marginLeft: 6 }, children: "advisory: not enforced by Crew yet" })
      ] }, g)) })
    ] }),
    t.notBuilt.length > 0 && /* @__PURE__ */ a("div", { children: [
      /* @__PURE__ */ e("strong", { children: "Not built" }),
      /* @__PURE__ */ e("ul", { children: t.notBuilt.map((p, g) => /* @__PURE__ */ a("li", { children: [
        p.feature,
        ": ",
        p.reason
      ] }, g)) })
    ] }),
    t.credentials && t.credentials.length > 0 && /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", children: [
      /* @__PURE__ */ e("p", { className: "cj-note cj-warn", children: "You will supply:" }),
      /* @__PURE__ */ e("dl", { className: "cj-facts", children: t.credentials.map((p) => /* @__PURE__ */ a(oe, { children: [
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e("code", { children: p.name }) }),
        /* @__PURE__ */ e("dd", { children: p.where })
      ] }, p.name)) })
    ] }),
    t.suggestions && t.suggestions.length > 0 && /* @__PURE__ */ e("ul", { className: "cj-muted", children: t.suggestions.map((p, g) => /* @__PURE__ */ a("li", { children: [
      "Suggestion: ",
      p
    ] }, g)) }),
    t.filesToChange && t.filesToChange.length > 0 && /* @__PURE__ */ a("p", { children: [
      "Files that will change: ",
      /* @__PURE__ */ e("code", { children: t.filesToChange.join(", ") }),
      t.bump && /* @__PURE__ */ a(Z, { children: [
        " (version bump: ",
        t.bump,
        ")"
      ] })
    ] }),
    i ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { className: "cj-warn", children: [
        "An app named ",
        t.name,
        " already exists. Pick a new name, or make a new version of it."
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("input", { type: "text", "aria-label": "New app name", value: h, onChange: (p) => d(p.target.value), placeholder: "new-app-name" }),
        /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", disabled: !h || c, "aria-busy": s === "rename", onClick: () => n({ rename: h }), children: [
          s === "rename" && /* @__PURE__ */ e(M, {}),
          "Use this name"
        ] }),
        /* @__PURE__ */ a("button", { className: "cj-secondary cj-with-icon", disabled: c, "aria-busy": s === "newVersion", onClick: () => n({ asNewVersion: !0 }), children: [
          s === "newVersion" && /* @__PURE__ */ e(M, {}),
          "Make a new version"
        ] })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", disabled: c, "aria-busy": s === "approve", onClick: () => n(), children: [
      s === "approve" && /* @__PURE__ */ e(M, {}),
      "Approve plan"
    ] }) }),
    /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Ask for plan changes", value: l, onChange: (p) => o(p.target.value), placeholder: "Ask for changes to the plan" }),
      /* @__PURE__ */ a("button", { className: "cj-secondary cj-go cj-with-icon", disabled: !l.trim() || c, "aria-busy": s === "changes", onClick: async () => {
        const p = l;
        await r(p) !== !1 && o((g) => g === p ? "" : g);
      }, children: [
        s === "changes" && /* @__PURE__ */ e(M, {}),
        "Ask for changes"
      ] })
    ] })
  ] });
}
const G = 3, De = { fail: 0, warning: 1, "not run": 2, "reviewed by the Conjurer": 3, pass: 4 };
function Jn(t) {
  return t.replace(/## Checks against the Pact[\s\S]*?(?=\n## |$)/, "");
}
function Pn({ result: t }) {
  return t === "pass" ? /* @__PURE__ */ e(wt, { size: 15, className: "cj-pass", "aria-label": "pass" }) : t === "fail" ? /* @__PURE__ */ e(vt, { size: 15, className: "cj-error", "aria-label": "fail" }) : t === "warning" ? /* @__PURE__ */ e(Nt, { size: 15, className: "cj-warn", "aria-label": "warning" }) : t === "not run" ? /* @__PURE__ */ e(At, { size: 15, className: "cj-muted", "aria-label": "not run" }) : /* @__PURE__ */ e(Ct, { size: 15, className: "cj-muted", "aria-label": t });
}
function Re({ r: t }) {
  return /* @__PURE__ */ a("li", { className: "cj-rule", children: [
    /* @__PURE__ */ e(Pn, { result: t.result }),
    /* @__PURE__ */ e("code", { children: t.id }),
    /* @__PURE__ */ e("span", { children: t.statement }),
    t.findings.map((n, r) => /* @__PURE__ */ a("span", { className: n.severity === "error" ? "cj-error cj-small" : "cj-warn cj-small", children: [
      "↳ ",
      n.path,
      ": ",
      n.message
    ] }, r))
  ] });
}
function Wn({ rows: t }) {
  const [n, r] = f(!1), i = t.filter((o) => o.result !== "not applicable").sort((o, h) => (De[o.result] ?? 5) - (De[h.result] ?? 5)), c = t.filter((o) => o.result === "not applicable"), s = i.filter((o) => o.result === "pass").length, l = n ? i : i.slice(0, G);
  return /* @__PURE__ */ a("section", { className: "cj-stack cj-tight", "aria-label": "Checks against the Pact", children: [
    /* @__PURE__ */ a("strong", { children: [
      "Checks against ",
      /* @__PURE__ */ e(D, { name: "rules" }),
      ": ",
      s,
      " of ",
      i.length,
      " passed"
    ] }),
    /* @__PURE__ */ e("ul", { className: "cj-rules", children: l.map((o) => /* @__PURE__ */ e(Re, { r: o }, o.id)) }),
    i.length > G && /* @__PURE__ */ e("button", { className: "cj-link", onClick: () => r((o) => !o), children: n ? "Show less" : `View ${i.length - G} more` }),
    c.length > 0 && /* @__PURE__ */ a("details", { children: [
      /* @__PURE__ */ a("summary", { className: "cj-muted", children: [
        "Not applicable (",
        c.length,
        ")"
      ] }),
      /* @__PURE__ */ e("ul", { className: "cj-rules", children: c.map((o) => /* @__PURE__ */ e(Re, { r: o }, o.id)) })
    ] })
  ] });
}
function Xn(t) {
  return t.split(/\n(?=## )/).map((n) => n.trim()).filter(Boolean);
}
const Oe = /^- (\[[ x]\]|n\/a) /;
function Gn({ section: t }) {
  const [n, r] = f(!1), i = t.split(`
`), c = i.findIndex((h) => Oe.test(h));
  if (c < 0) return /* @__PURE__ */ e(ue, { content: t });
  const s = i.slice(c).filter((h) => Oe.test(h)), l = i.slice(0, c).join(`
`), o = n ? s : s.slice(0, G);
  return /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", children: [
    /* @__PURE__ */ e(ue, { content: `${l}

${o.join(`
`)}` }),
    s.length > G && /* @__PURE__ */ e("button", { className: "cj-link cj-plain-link", onClick: () => r((h) => !h), children: n ? "Show less" : `View ${s.length - G} more` })
  ] });
}
function Hn({ report: t, pact: n }) {
  const r = Xn(n ? Jn(t) : t);
  return /* @__PURE__ */ a("details", { className: "cj-panel", "aria-label": ie.report.plain, children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(D, { name: "report" }) }),
    /* @__PURE__ */ a("div", { className: "cj-report", children: [
      r.map((i, c) => /* @__PURE__ */ e("div", { className: "cj-report-section", children: i.startsWith("## Publish") ? /* @__PURE__ */ e(Gn, { section: i }) : /* @__PURE__ */ e(ue, { content: i }) }, c)),
      n && n.length > 0 && /* @__PURE__ */ e("div", { className: "cj-report-section", children: /* @__PURE__ */ e(Wn, { rows: n }) })
    ] })
  ] });
}
function he(t, n) {
  const r = ee.findIndex((i) => i.id === t.stage);
  return n < r ? "done" : n > r ? "todo" : t.status === "failed" || t.status === "cancelled" ? "failed" : t.status === "installed" || t.status === "passed" && t.stage === "report" ? "done" : "current";
}
function $n(t, n) {
  return t.status === "running" && he(t, n - 1) === "current" ? "working" : he(t, n) === "todo" ? "todo" : "reached";
}
const Te = "cj-spin animate-spin";
function _n({ build: t }) {
  const n = t.status === "running";
  return /* @__PURE__ */ a("div", { className: "cj-row cj-track", "aria-label": "Build stages", children: [
    /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": n, "aria-hidden": "true", children: /* @__PURE__ */ e(Qe, { size: 22 }) }),
    /* @__PURE__ */ e("ol", { className: "cj-stages", children: ee.map((r, i) => {
      const c = he(t, i), s = i > 0 ? $n(t, i) : null;
      return /* @__PURE__ */ a(oe, { children: [
        s && /* @__PURE__ */ e("li", { className: "cj-arrow", "data-state": s, "aria-hidden": "true", children: s === "working" ? /* @__PURE__ */ e("span", { className: Te, children: /* @__PURE__ */ e(_, { size: 16 }) }) : /* @__PURE__ */ e(kt, { size: 16 }) }),
        /* @__PURE__ */ a("li", { className: "cj-stage cj-with-icon", "data-state": c, "aria-current": c === "current" ? "step" : void 0, children: [
          i === ee.length - 1 && c === "current" && n && /* @__PURE__ */ e("span", { className: Te, "aria-hidden": "true", children: /* @__PURE__ */ e(_, { size: 14 }) }),
          /* @__PURE__ */ e(D, { themed: r.themed, plain: r.plain })
        ] })
      ] }, r.id);
    }) }),
    t.stage === "fix" && /* @__PURE__ */ a("span", { className: "cj-warn", children: [
      "Fix round ",
      t.fixRound,
      " of 3"
    ] })
  ] });
}
const ea = 2e3;
function ta({ buildId: t, onChanged: n, pollMs: r = ea }) {
  var T;
  const [i, c] = f(null), [s, l] = f(null), [o, h] = f(null), [d, p] = f(null), g = d !== null, v = R(null), [C, k] = f(null), N = R(n);
  F(() => {
    N.current = n;
  });
  const x = R(!0), y = R(0), I = re(async () => B.get(`/builds/${t}`), [t]), A = re(() => {
    v.current && clearTimeout(v.current), v.current = null;
    const j = ++y.current, E = async () => {
      try {
        const u = await I();
        if (!x.current || j !== y.current) return;
        c(u), k(null), u.build.status === "running" ? v.current = setTimeout(E, r) : N.current();
      } catch {
        if (!x.current || j !== y.current) return;
        k("Could not load this build. Trying again…"), v.current = setTimeout(E, r * 2);
      }
    };
    return E();
  }, [I, r]);
  F(() => (x.current = !0, A(), () => {
    x.current = !1, y.current++, v.current && clearTimeout(v.current);
  }), [A]);
  async function S(j, E = {}, u = j) {
    p(u), l(null);
    try {
      return await B.post(j, E), h(null), await A(), !0;
    } catch (w) {
      return w instanceof L && w.code === "name_exists" ? h({ choices: w.body.choices ?? [] }) : l(w instanceof Error ? w.message : "Something went wrong."), !1;
    } finally {
      x.current && p(null);
    }
  }
  if (!i) return /* @__PURE__ */ e("section", { className: "cj-main cj-panel", children: C ?? s ?? "Loading the build…" });
  const m = i.build, Y = m.stage === "plan" && m.status === "waiting_user", U = (m.status === "passed" || m.status === "installed") && m.stage !== "plan", O = m.status === "running" && !i.findings;
  return /* @__PURE__ */ a(Z, { children: [
    /* @__PURE__ */ a("div", { className: "cj-main cj-stack", "aria-label": "Current build", children: [
      /* @__PURE__ */ a("div", { className: "cj-panel cj-stack cj-fixed", children: [
        /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("strong", { children: m.displayName || ((T = m.plan) == null ? void 0 : T.displayName) || m.appName || "New app" }),
          /* @__PURE__ */ a("div", { className: "cj-row", children: [
            (m.status === "running" || m.status === "waiting_user") && /* @__PURE__ */ a("button", { className: "cj-secondary cj-cancel cj-with-icon", disabled: g, "aria-busy": d === "cancel", onClick: () => S(`/builds/${m.id}/cancel`, {}, "cancel"), children: [
              d === "cancel" && /* @__PURE__ */ e(M, {}),
              "Cancel build"
            ] }),
            m.status === "failed" && (m.failure ?? "").includes("error(s) remain") && /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", disabled: g, "aria-busy": d === "fix", title: "The Conjurer fixes the errors again, up to 3 more rounds", onClick: () => S(`/builds/${m.id}/retry`, { fix: !0 }, "fix"), children: [
              d === "fix" && /* @__PURE__ */ e(M, {}),
              "Fix again"
            ] }),
            m.status === "failed" && /did not finish|error\(s\) remain/.test(m.failure ?? "") && /* @__PURE__ */ a("button", { className: "cj-secondary cj-with-icon", disabled: g, "aria-busy": d === "retry", onClick: () => S(`/builds/${m.id}/retry`, {}, "retry"), children: [
              d === "retry" && /* @__PURE__ */ e(M, {}),
              (m.failure ?? "").includes("did not finish") ? "Try again" : "Check again"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ e(_n, { build: m }),
        m.failure && /* @__PURE__ */ a("p", { className: "cj-error", children: [
          "Stopped: ",
          m.failure
        ] }),
        m.status === "cancelled" && /* @__PURE__ */ e("p", { className: "cj-muted", children: "Cancelled. Files were kept; nothing was installed." }),
        (s ?? C) && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: s ?? C })
      ] }),
      Y && m.plan && /* @__PURE__ */ e(
        qn,
        {
          plan: m.plan,
          busy: g,
          busyKey: d,
          nameClash: o,
          onApprove: (j) => S(`/builds/${m.id}/approve`, j ?? {}, j != null && j.rename ? "rename" : j != null && j.asNewVersion ? "newVersion" : "approve"),
          onAskChanges: (j) => S(`/builds/${m.id}/messages`, { text: j }, "changes")
        }
      ),
      Y && m.planErrors && m.planErrors.length > 0 && /* @__PURE__ */ a("section", { className: "cj-panel cj-error", children: [
        "The plan did not match the schema: ",
        m.planErrors.join("; ")
      ] }),
      O && /* @__PURE__ */ e("p", { className: "cj-panel cj-muted", children: "Working on it. The chat on the right shows each step." }),
      U && /* @__PURE__ */ e(Vn, { build: m, permissions: i.permissions ?? {}, pageRoute: i.pageRoute, onChanged: () => {
        A(), n();
      } }),
      i.findings && !Y && (!U || i.findings.findings.length > 0) && /* @__PURE__ */ e(Ln, { findings: i.findings.findings, round: i.findings.round }),
      i.report && /* @__PURE__ */ e(Hn, { report: i.report, pact: i.pact })
    ] }),
    /* @__PURE__ */ e(
      On,
      {
        buildId: m.id,
        slotKey: m.slotKey,
        version: m.updatedAt,
        canReply: Y,
        questions: m.questions,
        model: m.model,
        busy: m.status === "running",
        onReply: async (j) => {
          if (!await S(`/builds/${m.id}/messages`, { text: j })) throw new Error("The message was not sent.");
        }
      }
    )
  ] });
}
const Le = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
function et(t, n, r, i = !0) {
  F(() => {
    var o;
    if (!n) return;
    const c = document.activeElement, s = t.current;
    (o = s == null ? void 0 : s.querySelector(Le)) == null || o.focus();
    function l(h) {
      const d = t.current;
      if (!d) return;
      if (h.key === "Escape" && i) {
        h.preventDefault(), r();
        return;
      }
      if (h.key !== "Tab") return;
      const p = Array.from(d.querySelectorAll(Le));
      if (!p.length) return;
      const g = p[0], v = p[p.length - 1];
      h.shiftKey && document.activeElement === g ? (h.preventDefault(), v.focus()) : !h.shiftKey && document.activeElement === v && (h.preventDefault(), g.focus());
    }
    return document.addEventListener("keydown", l), () => {
      document.removeEventListener("keydown", l), c && document.contains(c) && c.focus();
    };
  }, [n, i, t]);
}
function na({ build: t, installed: n, onClose: r, onDone: i, onCopyFirst: c }) {
  const s = se(), [l, o] = f(!1), [h, d] = f(null), [p, g] = f(null), v = R(null);
  et(v, !0, r, !l);
  async function C(k, N = {}) {
    var x;
    o(!0), g(null);
    try {
      const y = await B.post(k, N);
      ((x = y.handOff) == null ? void 0 : x.mode) === "watch" && y.handOff.appPageRoute ? (i(), s(y.handOff.appPageRoute)) : y.handOff ? d(y.handOff) : i();
    } catch (y) {
      g(y instanceof L ? { text: y.message, commands: y.body.commands } : { text: "Something went wrong." });
    } finally {
      o(!1);
    }
  }
  return /* @__PURE__ */ a("div", { ref: v, role: "dialog", "aria-modal": "true", "aria-labelledby": "cj-uninstall-title", className: "cj-panel cj-stack cj-dialog", children: [
    /* @__PURE__ */ a("h3", { id: "cj-uninstall-title", className: "cj-dialog-title", children: [
      /* @__PURE__ */ e(D, { name: "uninstall" }),
      /* @__PURE__ */ e("span", { className: "cj-dialog-app", children: t.appName })
    ] }),
    h ? /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", children: [
      /* @__PURE__ */ e("p", { className: "cj-note", children: "Only you, the owner, can uninstall apps in Crew. Do this, then press Done:" }),
      /* @__PURE__ */ e("ol", { className: "cj-steps", children: h.steps.map((k, N) => /* @__PURE__ */ e("li", { children: k }, N)) }),
      /* @__PURE__ */ e("pre", { children: h.commands.join(`
`) }),
      /* @__PURE__ */ a("div", { className: "cj-actions", children: [
        /* @__PURE__ */ e("button", { className: "cj-secondary cj-small", onClick: () => s("/apps/library"), children: "Open Apps → Library" }),
        /* @__PURE__ */ a("button", { className: "cj-primary cj-small cj-with-icon", disabled: l, "aria-busy": l, onClick: () => C(`/builds/${t.id}/uninstall/confirm`), children: [
          l && /* @__PURE__ */ e(M, {}),
          "Done"
        ] })
      ] })
    ] }) : /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", children: [
      /* @__PURE__ */ a("dl", { className: "cj-facts", children: [
        /* @__PURE__ */ e("dt", { children: "App" }),
        /* @__PURE__ */ e("dd", { children: n ? "Opens its page in Crew; you press Uninstall there, app data kept" : "Marked as removed (not installed)" }),
        /* @__PURE__ */ e("dt", { children: "Source" }),
        /* @__PURE__ */ e("dd", { className: "cj-warn", children: "Deleted. This cannot be undone." }),
        /* @__PURE__ */ e("dt", { children: "Report" }),
        /* @__PURE__ */ e("dd", { children: "Kept with the build record" })
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-actions", children: [
        c && /* @__PURE__ */ e("button", { className: "cj-secondary cj-small", onClick: c, children: "Copy source first" }),
        /* @__PURE__ */ a("button", { className: "cj-danger-fill cj-small cj-with-icon", disabled: l, "aria-busy": l, onClick: () => C(`/builds/${t.id}/uninstall`, { deleteSource: !0 }), children: [
          l && /* @__PURE__ */ e(M, {}),
          /* @__PURE__ */ e(D, { name: "uninstall", compact: !0 })
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary cj-small cj-go", onClick: r, children: "Keep it" })
      ] })
    ] }),
    p && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error cj-stack cj-tight", children: [
      /* @__PURE__ */ e("p", { className: "cj-note cj-error", children: p.text }),
      p.commands && /* @__PURE__ */ e("pre", { children: p.commands.join(`
`) })
    ] })
  ] });
}
const aa = {
  running: "Working",
  waiting_user: "Waiting for you",
  passed: "Passed",
  failed: "Failed",
  cancelled: "Cancelled",
  installed: "Installed"
}, Ze = `${ie.uninstall.themed} (${ie.uninstall.plain})`, ca = 200;
let ra = 1e3;
function Ke(t, n) {
  const r = t.trim().replace(/\/+$/, ""), i = n.appName ?? n.id;
  return r.split("/").pop() === i ? r : `${r}/${i}`;
}
function ia(t) {
  const n = (c, s) => (s.createdAt || "").localeCompare(c.createdAt || ""), r = [], i = /* @__PURE__ */ new Map();
  for (const c of [...t].sort(n)) {
    if (!c.appName) {
      r.push({ ...c, ids: [c.id] });
      continue;
    }
    const s = i.get(c.appName);
    if (s) s.ids.push(c.id);
    else {
      const l = { ...c, ids: [c.id] };
      i.set(c.appName, l), r.push(l);
    }
  }
  return r;
}
function q(t) {
  return (t.displayName || "").trim() || t.appName || t.id;
}
function oa({ builds: t, onOpen: n, refresh: r, selected: i = null }) {
  const [c, s] = f(null), [l, o] = f(""), [h, d] = f(null), [p, g] = f([]), [v, C] = f(!1), [k, N] = f(null), [x, y] = f(!1);
  async function I(u) {
    if (c) {
      d(null), N(null), y(!0);
      try {
        if (c.kind === "change") {
          const w = await B.post(`/builds/${c.build.id}/change`, { description: l });
          n(w.build.id);
        } else if (c.kind === "rename") {
          const w = await B.post(`/builds/${c.build.id}/rename`, { displayName: l });
          n(w.build.id);
        } else if (c.kind === "copy") {
          const w = await B.post(`/builds/${c.build.id}/copy`, { target: u ?? Ke(l, c.build) });
          d(`Copied to ${w.copiedTo}`);
        }
        s(null), o(""), r();
      } catch (w) {
        w instanceof L && w.code === "target_exists" && typeof w.body.suggestion == "string" && N(w.body.suggestion), d(w instanceof L ? w.message : "Something went wrong.");
      } finally {
        y(!1);
      }
    }
  }
  F(() => {
    (c == null ? void 0 : c.kind) !== "copy" || p.length || B.get("/folders/presets").then((u) => g(u.presets ?? [])).catch(() => {
    });
  }, [c, p.length]);
  const A = R(null);
  et(A, !!c && c.kind !== "uninstall", () => s(null), !x);
  const S = R(0);
  F(() => (S.current++, C(!1), () => {
    S.current++;
  }), [c]);
  async function m() {
    const u = ++S.current;
    C(!0), d(null);
    try {
      let w = await B.post("/folders/pick");
      for (let K = 0; w.pending && K < ca && u === S.current; K++)
        await new Promise((V) => setTimeout(V, ra)), w = await B.get("/folders/pick");
      if (u !== S.current) return;
      w.path ? o(w.path) : w.unsupported && d("This computer has no folder dialog Conjure can open. Pick a place below or type a path.");
    } catch (w) {
      u === S.current && d(w instanceof L ? w.message : "Could not open the folder dialog.");
    } finally {
      u === S.current && C(!1);
    }
  }
  async function Y() {
    if (c) {
      d(null), y(!0);
      try {
        await B.post(`/builds/${c.build.id}/delete`), s(null), r();
      } catch (u) {
        d(u instanceof L ? u.message : "Something went wrong.");
      } finally {
        y(!1);
      }
    }
  }
  const U = (u) => (u.status === "passed" || u.status === "installed") && u.awaiting !== "uninstall", O = se(), [T, j] = f(null);
  async function E(u) {
    j(u.id);
    try {
      await B.post(`/builds/${u.id}/uninstall/stop`), r();
    } catch (w) {
      d(w instanceof L ? w.message : "Could not stop waiting.");
    } finally {
      j(null);
    }
  }
  return /* @__PURE__ */ a("section", { className: "cj-stack cj-tight", "aria-labelledby": "cj-past-builds", children: [
    /* @__PURE__ */ e("h2", { id: "cj-past-builds", className: "cj-small", children: /* @__PURE__ */ e(D, { name: "pastBuilds" }) }),
    t.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted cj-small", children: "Nothing built yet." }) : /* @__PURE__ */ e("ul", { className: "cj-builds", children: ia(t).map((u) => /* @__PURE__ */ a("li", { className: "cj-card", "data-selected": !!i && u.ids.includes(i), children: [
      /* @__PURE__ */ a("button", { className: "cj-build", "aria-current": i && u.ids.includes(i) ? "true" : void 0, onClick: () => n(u.id), children: [
        /* @__PURE__ */ e("strong", { children: q(u) }),
        u.appName && q(u) !== u.appName && /* @__PURE__ */ e("span", { className: "cj-muted cj-small", children: u.appName }),
        /* @__PURE__ */ e("span", { className: "cj-muted cj-small", children: u.awaiting === "uninstall" ? /* @__PURE__ */ a("span", { className: "cj-row cj-tight-row", children: [
          /* @__PURE__ */ e(M, { size: 12 }),
          " Waiting for Uninstall"
        ] }) : u.status === "removed" ? /* @__PURE__ */ e(D, { name: "removed" }) : aa[u.status] ?? u.status })
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-icons", children: [
        U(u) && /* @__PURE__ */ a(Z, { children: [
          /* @__PURE__ */ e("button", { className: "cj-icon", "aria-label": "Change this app", "data-tip": "Change this app", onClick: () => {
            s({ kind: "change", build: u }), o("");
          }, children: /* @__PURE__ */ e(Et, { size: 14, "aria-hidden": "true" }) }),
          /* @__PURE__ */ e("button", { className: "cj-icon", "aria-label": "Rename", "data-tip": "Rename this app", onClick: () => {
            s({ kind: "rename", build: u }), o(q(u));
          }, children: /* @__PURE__ */ e(zt, { size: 14, "aria-hidden": "true" }) }),
          /* @__PURE__ */ e("button", { className: "cj-icon", "aria-label": "Copy source", "data-tip": "Copy the source to a folder", onClick: () => {
            s({ kind: "copy", build: u }), o("");
          }, children: /* @__PURE__ */ e(St, { size: 14, "aria-hidden": "true" }) })
        ] }),
        u.status === "cancelled" && /* @__PURE__ */ e("button", { className: "cj-icon cj-error", "aria-label": "Delete this build", "data-tip": "Delete this build", onClick: () => s({ kind: "delete", build: u }), children: /* @__PURE__ */ e(Ve, { size: 14, "aria-hidden": "true" }) }),
        u.awaiting === "uninstall" && u.appName && /* @__PURE__ */ a(Z, { children: [
          /* @__PURE__ */ e("button", { className: "cj-icon", "aria-label": "Open app page", "data-tip": "Open the app's page to press Uninstall", onClick: () => O(`/apps/detail/${encodeURIComponent(u.appName)}`), children: /* @__PURE__ */ e(Mt, { size: 14, "aria-hidden": "true" }) }),
          /* @__PURE__ */ e("button", { className: "cj-icon", "aria-label": "Stop waiting", "data-tip": "Stop waiting; keep the app", disabled: T !== null, "aria-busy": T === u.id, onClick: () => E(u), children: T === u.id ? /* @__PURE__ */ e(M, { size: 14 }) : /* @__PURE__ */ e(It, { size: 14, "aria-hidden": "true" }) })
        ] }),
        u.awaiting !== "uninstall" && u.status !== "removed" && u.status !== "running" && u.status !== "cancelled" && u.appName && /* @__PURE__ */ e("button", { className: "cj-icon cj-error", "aria-label": Ze, "data-tip": Ze, onClick: () => s({ kind: "uninstall", build: u }), children: /* @__PURE__ */ e(Ut, { size: 14, "aria-hidden": "true" }) })
      ] })
    ] }, u.id)) }),
    (c == null ? void 0 : c.kind) === "delete" && /* @__PURE__ */ a("div", { ref: A, className: "cj-stack cj-dialog", role: "dialog", "aria-modal": "true", "aria-label": "Delete build", children: [
      /* @__PURE__ */ a("h3", { className: "cj-dialog-title", children: [
        "Delete build",
        /* @__PURE__ */ e("span", { className: "cj-dialog-app", children: q(c.build) })
      ] }),
      /* @__PURE__ */ a("dl", { className: "cj-facts", children: [
        /* @__PURE__ */ e("dt", { children: "Status" }),
        /* @__PURE__ */ e("dd", { children: "Cancelled" }),
        /* @__PURE__ */ e("dt", { children: "Files" }),
        /* @__PURE__ */ e("dd", { children: "Removed from Conjure" }),
        /* @__PURE__ */ e("dt", { children: "Undo" }),
        /* @__PURE__ */ e("dd", { className: "cj-warn", children: "Not possible. This cannot be undone." })
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-actions", children: [
        /* @__PURE__ */ a("button", { className: "cj-danger-fill cj-small cj-with-icon", disabled: x, "aria-busy": x, onClick: Y, children: [
          x && /* @__PURE__ */ e(M, {}),
          "Yes, delete it"
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary cj-small cj-go", onClick: () => s(null), children: "Keep it" })
      ] })
    ] }),
    (c == null ? void 0 : c.kind) === "copy" && /* @__PURE__ */ a("div", { ref: A, className: "cj-stack cj-dialog", role: "dialog", "aria-modal": "true", "aria-label": "Copy source", children: [
      /* @__PURE__ */ a("h3", { className: "cj-dialog-title", children: [
        "Copy source",
        /* @__PURE__ */ e("span", { className: "cj-dialog-app", children: q(c.build) })
      ] }),
      /* @__PURE__ */ e("p", { className: "cj-note", children: "Pick a folder. The app gets its own folder inside it." }),
      /* @__PURE__ */ a("div", { className: "cj-folders", children: [
        /* @__PURE__ */ a("button", { className: "cj-primary cj-small cj-with-icon", disabled: v, "aria-busy": v, onClick: m, children: [
          v ? /* @__PURE__ */ e(M, {}) : /* @__PURE__ */ e(Bt, { size: 14, "aria-hidden": "true" }),
          " ",
          v ? "Waiting for you…" : "Choose folder…"
        ] }),
        p.map((u) => /* @__PURE__ */ e("button", { className: "cj-chip", "aria-pressed": l === u.path, onClick: () => o(u.path), children: u.label }, u.path))
      ] }),
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Folder to copy to", placeholder: "Or type a folder path", value: l, onChange: (u) => o(u.target.value) }),
      l.trim() && /* @__PURE__ */ a("dl", { className: "cj-facts", children: [
        /* @__PURE__ */ e("dt", { children: "To" }),
        /* @__PURE__ */ e("dd", { children: /* @__PURE__ */ e("code", { children: Ke(l, c.build) }) })
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-actions", children: [
        /* @__PURE__ */ a("button", { className: "cj-primary cj-small cj-with-icon", disabled: !l.trim() || x, "aria-busy": x, onClick: () => I(), children: [
          x && /* @__PURE__ */ e(M, {}),
          "Copy"
        ] }),
        k && /* @__PURE__ */ a("button", { className: "cj-secondary cj-small cj-go cj-with-icon", disabled: x, "aria-busy": x, onClick: () => I(k), children: [
          x && /* @__PURE__ */ e(M, {}),
          "Copy to ",
          k.split("/").pop(),
          " instead"
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary cj-small", onClick: () => s(null), children: "Close" })
      ] })
    ] }),
    (c == null ? void 0 : c.kind) === "change" && /* @__PURE__ */ a("div", { ref: A, className: "cj-stack cj-dialog", role: "dialog", "aria-modal": "true", "aria-label": "Change this app", children: [
      /* @__PURE__ */ a("h3", { className: "cj-dialog-title", children: [
        "Change this app",
        /* @__PURE__ */ e("span", { className: "cj-dialog-app", children: q(c.build) })
      ] }),
      /* @__PURE__ */ e("p", { className: "cj-note", children: "Say what should change. You see a new plan before anything is written." }),
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Describe the change", placeholder: "What should change?", value: l, onChange: (u) => o(u.target.value) }),
      /* @__PURE__ */ a("div", { className: "cj-actions", children: [
        /* @__PURE__ */ a("button", { className: "cj-primary cj-small cj-with-icon", disabled: !l.trim() || x, "aria-busy": x, onClick: () => I(), children: [
          x && /* @__PURE__ */ e(M, {}),
          "Plan the change"
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary cj-small", onClick: () => s(null), children: "Close" })
      ] })
    ] }),
    (c == null ? void 0 : c.kind) === "rename" && /* @__PURE__ */ a("div", { ref: A, className: "cj-stack cj-dialog", role: "dialog", "aria-modal": "true", "aria-label": "Rename this app", children: [
      /* @__PURE__ */ a("h3", { className: "cj-dialog-title", children: [
        "Rename this app",
        /* @__PURE__ */ e("span", { className: "cj-dialog-app", children: q(c.build) })
      ] }),
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "New name", placeholder: "New name", maxLength: 60, value: l, onChange: (u) => o(u.target.value) }),
      /* @__PURE__ */ a("dl", { className: "cj-facts", children: [
        /* @__PURE__ */ e("dt", { children: "Changes" }),
        /* @__PURE__ */ e("dd", { children: "Name in the sidebar, page title and README" }),
        /* @__PURE__ */ e("dt", { children: "App id" }),
        /* @__PURE__ */ a("dd", { children: [
          /* @__PURE__ */ e("code", { children: c.build.appName }),
          " stays, so data and install are kept"
        ] }),
        /* @__PURE__ */ e("dt", { children: "Next" }),
        /* @__PURE__ */ e("dd", { children: "You approve a plan, then Sync in Apps → Library" })
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-actions", children: [
        /* @__PURE__ */ a("button", { className: "cj-primary cj-small cj-with-icon", disabled: !l.trim() || l.trim() === q(c.build) || x, "aria-busy": x, onClick: () => I(), children: [
          x && /* @__PURE__ */ e(M, {}),
          "Plan the rename"
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary cj-small", onClick: () => s(null), children: "Close" })
      ] })
    ] }),
    (c == null ? void 0 : c.kind) === "uninstall" && /* @__PURE__ */ e(
      na,
      {
        build: c.build,
        installed: c.build.status === "installed",
        onClose: () => s(null),
        onDone: () => {
          s(null), r();
        },
        onCopyFirst: () => {
          s({ kind: "copy", build: c.build }), o("");
        }
      }
    ),
    h && /* @__PURE__ */ e("p", { role: "status", children: h })
  ] });
}
function ha() {
  return /* @__PURE__ */ e(
    Dn,
    {
      renderBuild: (t, n) => /* @__PURE__ */ e(ta, { buildId: t, onChanged: n }, t),
      renderCrypt: (t, n, r, i) => /* @__PURE__ */ e(oa, { builds: t, onOpen: n, refresh: r, selected: i })
    }
  );
}
export {
  ha as default
};
