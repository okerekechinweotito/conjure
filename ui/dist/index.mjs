import { jsxs as a, jsx as e, Fragment as L } from "react/jsx-runtime";
import { useState as h, useCallback as te, useEffect as R, useRef as _, useLayoutEffect as he, Fragment as pe } from "react";
import { WandSparkles as me, Ghost as ce, Plus as je, MessageSquare as ge, CircleCheck as fe, CircleX as be, TriangleAlert as ye, Pause as xe, Eye as we, LoaderCircle as V, ChevronRight as ve, Pencil as ke, Copy as Ne, X as Ce, Trash2 as Ae } from "lucide-react";
import { useTheme as Se, useNavigate as Y, ChatEmbed as G } from "@kirocrew/app-sdk";
import { MarkdownRenderer as Te } from "@kirocrew/app-sdk/ui";
const Ee = "/apps/conjure/api";
class B extends Error {
  constructor(t, c) {
    super(String(c.error ?? `HTTP ${t}`)), this.status = t, this.code = String(c.code ?? ""), this.body = c;
  }
}
async function X(n, t, c) {
  const r = await fetch(`${Ee}${t}`, {
    method: n,
    credentials: "same-origin",
    headers: c === void 0 ? {} : { "Content-Type": "application/json" },
    body: c === void 0 ? void 0 : JSON.stringify(c)
  }), i = await r.json().catch(() => ({}));
  if (!r.ok) throw new B(r.status, i);
  return i;
}
const N = {
  get: (n) => X("GET", n),
  post: (n, t = {}) => X("POST", n, t)
}, O = {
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
}, z = [
  { id: "plan", themed: "Divine", plain: "Plan" },
  { id: "generate", themed: "Brew", plain: "Generate" },
  { id: "check", themed: "Taste", plain: "Check" },
  { id: "fix", themed: "Exorcise", plain: "Fix" },
  { id: "report", themed: "Omen", plain: "Report" },
  { id: "install", themed: "Summon", plain: "Install" }
];
function w(n) {
  const { themed: t, plain: c } = n.name ? O[n.name] : { themed: n.themed, plain: n.plain }, r = n.as ?? "span";
  return /* @__PURE__ */ a(r, { className: "cj-label", title: c, children: [
    /* @__PURE__ */ e("span", { className: "cj-label-themed", children: t }),
    /* @__PURE__ */ a("span", { className: "cj-label-plain", children: [
      " (",
      c,
      ")"
    ] })
  ] });
}
function Pe({ value: n, onChange: t, onPlan: c, disabled: r, error: i, children: u }) {
  const p = z[0];
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-labelledby": "cj-description", children: [
    /* @__PURE__ */ e("label", { htmlFor: "cj-description-text", id: "cj-description", children: /* @__PURE__ */ e(w, { name: "description", as: "h2" }) }),
    /* @__PURE__ */ e(
      "textarea",
      {
        id: "cj-description-text",
        rows: 4,
        value: n,
        placeholder: "Build me a Kiro Crew app that every Friday lists my merged git branches and asks before deleting them.",
        onChange: (s) => t(s.target.value)
      }
    ),
    u,
    i && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: i }),
    /* @__PURE__ */ e("div", { className: "cj-row", style: { justifyContent: "flex-end" }, children: /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", onClick: c, disabled: r, children: [
      /* @__PURE__ */ e(me, { size: 16, "aria-hidden": "true" }),
      /* @__PURE__ */ e(w, { themed: p.themed, plain: p.plain })
    ] }) })
  ] });
}
const Be = {
  "self-managed": "Conjure checks the files and the registration code, but cannot start your program. Start it yourself and confirm it appears in Apps → Library.",
  "client-install": "Conjure checks the install command for syntax errors, but cannot run it on your machine. Run the steps yourself.",
  "native-launcher": "Conjure checks the open command, but cannot build or open native programs. Click Open in Apps → Library yourself."
};
function $e({ items: n, selected: t, onToggle: c }) {
  const r = n.filter((i) => t.includes(i.id));
  return /* @__PURE__ */ a("details", { className: "cj-panel", children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(w, { name: "advanced" }) }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "Advanced parts", children: n.map((i) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: t.includes(i.id), onChange: () => c(i.id) }),
      /* @__PURE__ */ e("strong", { children: i.label }),
      /* @__PURE__ */ e("span", { className: "cj-tag", children: "not fully checked" }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: i.reason })
    ] }, i.id)) }),
    r.length > 0 && /* @__PURE__ */ a("div", { role: "note", className: "cj-warn cj-stack", children: [
      /* @__PURE__ */ e("strong", { children: "Checks Conjure will skip, and what you must test yourself:" }),
      r.map((i) => /* @__PURE__ */ a("p", { children: [
        i.label,
        ": ",
        Be[i.id] ?? i.reason
      ] }, i.id))
    ] })
  ] });
}
function re(n, t) {
  var u, p;
  const c = Object.fromEntries(t.map((s) => [s.id, s])), r = [...new Set(n)], i = {};
  for (let s = 0; s < r.length; s++)
    for (const m of ((u = c[r[s]]) == null ? void 0 : u.needs) ?? [])
      r.includes(m) || (r.push(m), i[m] = `${c[r[s]].label} needs a ${((p = c[m]) == null ? void 0 : p.label.toLowerCase()) ?? m}`);
  return { ids: r, added: i };
}
function De({ all: n, value: t, onChange: c, added: r }) {
  const i = n.filter((s) => s.level === "full"), u = n.filter((s) => s.level === "unchecked");
  function p(s) {
    const m = t.ingredients.includes(s) ? t.ingredients.filter((j) => j !== s) : [...t.ingredients, s], o = re(m, n);
    c({ ...t, ingredients: o.ids, letConjureDecide: !1 }, o.added);
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack cj-scrollbox", "aria-labelledby": "cj-ingredients", children: [
    /* @__PURE__ */ e("h2", { id: "cj-ingredients", children: /* @__PURE__ */ e(w, { name: "ingredients" }) }),
    /* @__PURE__ */ a("fieldset", { className: "cj-stack", children: [
      /* @__PURE__ */ e("legend", { children: "Options" }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Backend runtime", children: [
        "Backend runtime:",
        ["python", "node"].map((s) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-runtime", checked: t.backendRuntime === s, onChange: () => c({ ...t, backendRuntime: s }, r) }),
          s === "python" ? "Python" : "Node"
        ] }, s))
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Lifecycle", children: [
        "Managed by:",
        ["gateway", "app"].map((s) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-lifecycle", checked: t.lifecycle === s, onChange: () => c({ ...t, lifecycle: s }, r) }),
          s === "gateway" ? "Crew (recommended)" : "The app itself"
        ] }, s))
      ] })
    ] }),
    /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "checkbox",
          checked: t.letConjureDecide,
          onChange: (s) => c({ ...t, letConjureDecide: s.target.checked, ingredients: s.target.checked ? [] : t.ingredients }, {})
        }
      ),
      "Let Conjure decide which parts the app needs"
    ] }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "App parts", children: i.map((s) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: t.ingredients.includes(s.id), onChange: () => p(s.id) }),
      /* @__PURE__ */ e("strong", { children: s.label }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: s.explain }),
      r[s.id] && /* @__PURE__ */ a("span", { className: "cj-ok", children: [
        "Added: ",
        r[s.id]
      ] })
    ] }, s.id)) }),
    /* @__PURE__ */ e($e, { items: u, selected: t.ingredients, onToggle: p })
  ] });
}
function Fe({ spells: n, onPick: t, picked: c }) {
  return n.length === 0 ? null : /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", "aria-labelledby": "cj-starters", children: [
    /* @__PURE__ */ e("span", { id: "cj-starters", className: "cj-small", children: /* @__PURE__ */ e(w, { name: "starters" }) }),
    /* @__PURE__ */ e("ul", { className: "cj-chips", children: n.map((r) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ e("button", { className: "cj-chip", title: r.summary, "aria-pressed": c === r.id, onClick: () => t(r), children: r.name }) }, r.id)) })
  ] });
}
const ze = {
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
    border: "#B8A88C"
  }
};
function ie(n) {
  const t = typeof n == "string" ? n.toLowerCase() : "";
  return t === "light" || t.endsWith("-light") ? "light" : t === "dark" || t.endsWith("-dark") ? "dark" : (typeof document < "u" ? document.documentElement.dataset.mode : void 0) === "light" ? "light" : "dark";
}
function Le(n) {
  return Object.fromEntries(Object.entries(ze[ie(n)]).map(([t, c]) => [`--cj-${t}`, c]));
}
const Ie = ".conjure{background:var(--cj-bg);color:var(--cj-text);height:100%;min-height:520px;font-family:inherit;padding:16px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px}.conjure .cj-header{justify-content:space-between;flex:none}.conjure .cj-header h1{margin:0;font-size:1.25em}.conjure .cj-shell{flex:1;min-height:0;display:grid;grid-template-columns:220px minmax(0,1fr) minmax(420px,540px);gap:12px}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{min-height:0;overflow-y:auto}.conjure .cj-chat{display:flex;flex-direction:column;gap:10px}.conjure .cj-messages{flex:1;min-height:0;overflow-y:auto;list-style:none;padding:0;margin:0}.conjure .cj-chat{padding:10px;overflow:hidden}.conjure .cj-embed{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}.conjure .cj-embed>*{flex:1;min-height:0}.conjure .cj-questions{display:flex;flex-direction:column;gap:8px;padding:8px 4px}.conjure .cj-question{display:flex;flex-direction:column;align-items:flex-start;gap:4px}.conjure .cj-bubble{border:1px solid var(--cj-border);border-radius:10px;padding:8px 10px;white-space:pre-wrap}.conjure .cj-bubble-user{align-self:flex-end;background:var(--cj-bg);color:var(--cj-muted)}.conjure button.cj-primary.cj-small{padding:5px 10px}@media (max-width: 900px){.conjure{height:auto}.conjure .cj-shell{grid-template-columns:1fr}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{overflow:visible}}.conjure .cj-small{font-size:.85em}.conjure .cj-tight{gap:6px}.conjure h2.cj-small{margin:4px 0 0}.conjure .cj-chips,.conjure .cj-builds{list-style:none;padding:0;margin:0;display:flex;gap:6px}.conjure .cj-chips{flex-wrap:wrap}.conjure .cj-builds{flex-direction:column}.conjure button.cj-chip{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:999px;padding:4px 10px;font:inherit;font-size:.85em;cursor:pointer}.conjure button.cj-chip[aria-pressed=true]{border-color:var(--cj-ghost);color:var(--cj-ghost)}.conjure button.cj-build{width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;background:transparent;color:var(--cj-text);border:1px solid transparent;border-radius:8px;padding:6px 8px;font:inherit;cursor:pointer}.conjure button.cj-build:hover{border-color:var(--cj-border)}.conjure button.cj-build[aria-current=true]{background:var(--cj-surface);border-color:var(--cj-border)}.conjure .cj-card{display:flex;align-items:center;gap:4px;border:1px solid var(--cj-border);border-radius:8px;padding-right:4px}.conjure .cj-card[data-selected=true]{background:var(--cj-surface);border-color:var(--cj-accentText)}.conjure .cj-card button.cj-build{flex:1;min-width:0;border:0;background:transparent}.conjure .cj-icons{display:flex;gap:2px;flex:none}.conjure button.cj-icon{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;background:transparent;color:var(--cj-muted);border:1px solid transparent;border-radius:6px;cursor:pointer}.conjure button.cj-icon:hover{color:var(--cj-text);border-color:var(--cj-border)}.conjure button.cj-icon.cj-error{color:var(--cj-danger)}.conjure button.cj-link{background:none;border:0;padding:0;color:var(--cj-ghost);font:inherit;cursor:pointer;text-decoration:underline}.conjure button.cj-link.cj-error{color:var(--cj-danger)}.conjure button.cj-chip:focus-visible,.conjure button.cj-build:focus-visible,.conjure button.cj-link:focus-visible{outline:2px solid var(--cj-accent);outline-offset:2px}.conjure *{box-sizing:border-box}.conjure h1,.conjure h2,.conjure h3{color:var(--cj-text);margin:0 0 8px}.conjure .cj-label-plain{color:var(--cj-muted);font-weight:400;font-size:.85em}.conjure .cj-muted{color:var(--cj-muted)}.conjure .cj-panel{background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:12px;padding:16px}.conjure .cj-stack{display:flex;flex-direction:column;gap:12px}.conjure .cj-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.conjure button.cj-primary{background:var(--cj-accent);color:var(--cj-onAccent);border:0;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer}.conjure button.cj-primary:disabled{opacity:.6;cursor:not-allowed}.conjure button.cj-primary .cj-label-plain{color:var(--cj-onAccent)}.conjure button.cj-secondary{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:8px 12px;cursor:pointer}.conjure button:focus-visible,.conjure input:focus-visible,.conjure textarea:focus-visible,.conjure summary:focus-visible{outline:2px solid var(--cj-accent);outline-offset:2px}.conjure textarea,.conjure input[type=text]{width:100%;background:var(--cj-bg);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:10px;font:inherit}.conjure textarea:focus,.conjure input[type=text]:focus{border-color:var(--cj-accent);outline:1px solid var(--cj-accent);outline-offset:0}.conjure .cj-tag{display:inline-block;border:1px solid var(--cj-bruise);color:var(--cj-bruise);border-radius:999px;padding:0 8px;font-size:.75em}.conjure .cj-warn{color:var(--cj-warn)}.conjure .cj-ok{color:var(--cj-ghost)}.conjure .cj-error{color:var(--cj-danger)}.conjure .cj-stages{display:flex;gap:4px;align-items:center;flex-wrap:wrap;list-style:none;padding:0;margin:0}.conjure .cj-stage{border:1px solid var(--cj-border);border-radius:8px;padding:6px 10px;color:var(--cj-muted)}.conjure .cj-stage[data-state=done]{color:var(--cj-accentText);border-color:var(--cj-accentText)}.conjure .cj-stage[data-state=current]{color:var(--cj-onAccent);background:var(--cj-accent);border-color:var(--cj-accent);font-weight:700}.conjure .cj-stage[data-state=failed]{color:var(--cj-danger);border-color:var(--cj-danger)}.conjure .cj-arrow{display:inline-flex;list-style:none;color:var(--cj-muted)}.conjure .cj-stage[data-state=current] .cj-label-plain{color:var(--cj-onAccent)}.conjure .cj-arrow[data-state=reached],.conjure .cj-arrow[data-state=working]{color:var(--cj-accentText)}.conjure .cj-spin{animation:cj-spin 1s linear infinite}.conjure table{width:100%;border-collapse:collapse}.conjure th,.conjure td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--cj-border)}.conjure .cj-with-icon{display:inline-flex;align-items:center;gap:8px}.conjure .cj-ghost{display:inline-flex;vertical-align:middle;color:var(--cj-ghost)}.conjure .cj-ghost[data-running=true]{animation:cj-float 1.4s ease-in-out infinite}@keyframes cj-float{0%,100% {transform: translateY(0);} 50% {transform: translateY(-3px);} @keyframes cj-spin {to {transform: rotate(360deg);}}}@media (prefers-reduced-motion: reduce){.conjure .cj-ghost[data-running=true],.conjure .cj-spin{animation:none}}.conjure .cj-pass{color:var(--cj-accentText)}.conjure .cj-rules{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:6px}.conjure .cj-rule{display:grid;grid-template-columns:18px 76px 1fr;gap:6px;align-items:start}.conjure .cj-rule>.cj-small{grid-column:3}.conjure button.cj-link.cj-plain-link{color:var(--cj-accent);text-decoration:none;font-weight:600}.conjure button.cj-link.cj-plain-link:hover{text-decoration:underline}.conjure button.cj-build strong{font-size:.85em;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.conjure button.cj-icon{position:relative}.conjure button.cj-icon[data-tip]:hover:after,.conjure button.cj-icon[data-tip]:focus-visible:after{content:attr(data-tip);position:absolute;right:0;top:calc(100% + 4px);z-index:20;white-space:nowrap;font-size:11px;padding:3px 6px;border-radius:4px;background:var(--cj-text);color:var(--cj-bg);pointer-events:none}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat,.conjure .cj-scrollbox{overscroll-behavior:contain}.conjure .cj-scrollbox{max-height:45vh;overflow-y:auto;flex:none}", J = { ingredients: [], backendRuntime: "python", os: ["macos", "linux", "windows"], lifecycle: "gateway", letConjureDecide: !0 };
function Re(n, t) {
  return n.letConjureDecide || n.ingredients.length === 0 ? "Conjure decides" : n.ingredients.map((c) => {
    var r;
    return ((r = t.find((i) => i.id === c)) == null ? void 0 : r.label) ?? c;
  }).join(", ");
}
function Oe() {
  const n = _(null);
  return he(() => {
    const t = n.current;
    if (!t || typeof window > "u") return;
    const c = () => {
      if (window.innerWidth <= 900) {
        t.style.height = "";
        return;
      }
      t.style.height = `${Math.max(520, window.innerHeight - t.getBoundingClientRect().top)}px`;
    };
    return c(), window.addEventListener("resize", c), () => window.removeEventListener("resize", c);
  }, []), n;
}
function Me({ renderBuild: n, renderCrypt: t }) {
  var K;
  const c = ie((K = Se()) == null ? void 0 : K.mode), r = Oe(), [i, u] = h([]), [p, s] = h([]), [m, o] = h(null), [j, g] = h(null), [y, l] = h([]), [d, v] = h(J), [C, D] = h({}), [b, T] = h(""), [k, S] = h(null), [$, E] = h(!1), [P, A] = h(null), [H, U] = h(!1), [se, q] = h(!1), F = te(async () => {
    const x = (await N.get("/builds")).builds ?? [];
    return l(x), x;
  }, []);
  R(() => {
    N.get("/ingredients").then((f) => u(f.ingredients ?? [])).catch(() => A("Could not load the app parts.")), N.get("/spells").then((f) => s(f.spells ?? [])).catch(() => {
    }), N.get("/docs/status").then(g).catch(() => {
    }), F().then((f) => {
      const x = f.find((I) => I.status === "running" || I.status === "waiting_user");
      x && S((I) => I ?? x.id);
    }).catch(() => {
    });
  }, [F]);
  function le(f) {
    const x = re(f.ingredients, i);
    T(f.description), v({ ...J, letConjureDecide: !1, ingredients: x.ids, backendRuntime: f.options.backendRuntime ?? "python" }), D(x.added), o(f.id), A(null);
  }
  async function oe() {
    A(null), q(!0);
    try {
      const f = await N.post("/builds", { description: b, selections: d, spellId: m });
      S(f.build.id), E(!1), await F();
    } catch (f) {
      if (f instanceof B && f.code === "busy") {
        const x = f.body.running;
        A(`The cauldron is busy with ${(x == null ? void 0 : x.appName) || (x == null ? void 0 : x.id) || "another build"}. Wait for it, or cancel it first.`);
      } else
        A(f instanceof Error ? f.message : "Could not start the build.");
    } finally {
      q(!1);
    }
  }
  async function de() {
    U(!0);
    try {
      await N.post("/docs/sync"), g(await N.get("/docs/status"));
    } finally {
      U(!1);
    }
  }
  const ue = /* @__PURE__ */ a("div", { className: "cj-main cj-stack", "aria-label": "New app", children: [
    /* @__PURE__ */ a(Pe, { value: b, onChange: T, onPlan: oe, disabled: se, error: P, children: [
      /* @__PURE__ */ a("div", { className: "cj-row cj-small", children: [
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ e(w, { name: "ingredients" }),
          ": ",
          /* @__PURE__ */ e("strong", { children: Re(d, i) })
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-link cj-plain-link", "aria-expanded": $, onClick: () => E((f) => !f), children: $ ? "Hide parts" : "Edit parts" })
      ] }),
      /* @__PURE__ */ e(Fe, { spells: p, onPick: le, picked: m })
    ] }),
    $ && /* @__PURE__ */ e(
      De,
      {
        all: i,
        value: d,
        added: C,
        onChange: (f, x) => {
          v(f), D(x);
        }
      }
    )
  ] });
  return /* @__PURE__ */ a("div", { ref: r, className: "conjure", "data-mode": c, style: Le(c), children: [
    /* @__PURE__ */ e("style", { children: Ie }),
    /* @__PURE__ */ a("header", { className: "cj-row cj-header", children: [
      /* @__PURE__ */ a("h1", { children: [
        /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": y.some((f) => f.status === "running"), "aria-hidden": "true", children: /* @__PURE__ */ e(ce, { size: 22 }) }),
        " ",
        /* @__PURE__ */ e(w, { name: "builder" })
      ] }),
      (j == null ? void 0 : j.stale) && /* @__PURE__ */ a("div", { role: "status", className: "cj-row cj-warn cj-small", children: [
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ e(w, { name: "docs" }),
          " are over ",
          j.staleDays,
          " days old."
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: de, disabled: H, children: H ? "Syncing…" : "Sync docs" })
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "cj-shell", children: [
      /* @__PURE__ */ a("aside", { className: "cj-rail cj-stack", "aria-label": "Builds", children: [
        /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", onClick: () => {
          S(null), A(null);
        }, "aria-pressed": k === null, children: [
          /* @__PURE__ */ e(je, { size: 16, "aria-hidden": "true" }),
          " New app"
        ] }),
        t == null ? void 0 : t(y, S, () => {
          F().catch(() => {
          });
        }, k)
      ] }),
      k && n ? n(k, () => {
        F().catch(() => {
        });
      }) : /* @__PURE__ */ a(L, { children: [
        ue,
        /* @__PURE__ */ a("section", { className: "cj-chat cj-panel", "aria-label": "Chat with the build agent", children: [
          /* @__PURE__ */ e("strong", { children: "Conversation" }),
          /* @__PURE__ */ a("p", { className: "cj-muted", children: [
            /* @__PURE__ */ e(w, { name: "agent" }),
            " talks to you here once you start a plan."
          ] })
        ] })
      ] })
    ] })
  ] });
}
function We({ buildId: n, slotKey: t, canReply: c, questions: r, onReply: i, version: u }) {
  const p = Y(), m = c && r && r.length > 0 ? /* @__PURE__ */ e("div", { className: "cj-questions", role: "group", "aria-label": "Questions", children: r.map((o, j) => /* @__PURE__ */ a("div", { className: "cj-question", children: [
    /* @__PURE__ */ e("strong", { children: o.question }),
    /* @__PURE__ */ a("button", { className: "cj-chip", onClick: () => i(o.recommended), title: "Send the recommended answer", children: [
      "Use recommended: ",
      o.recommended
    ] })
  ] }, j)) }) : null;
  return /* @__PURE__ */ a("section", { className: "cj-chat cj-panel", "aria-label": "Chat with the build agent", children: [
    /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
      /* @__PURE__ */ e("strong", { children: "Conversation" }),
      /* @__PURE__ */ a("button", { className: "cj-primary cj-small cj-with-icon", onClick: () => p(`/chat?sid=${encodeURIComponent(t)}`), children: [
        /* @__PURE__ */ e(ge, { size: 14, "aria-hidden": "true" }),
        " Open full chat"
      ] })
    ] }),
    G ? /* @__PURE__ */ e("div", { className: "cj-embed", children: /* @__PURE__ */ e(
      G,
      {
        slotKey: t,
        frameless: !0,
        startAtBottom: !0,
        hide: ["header"],
        placeholder: c ? "Answer the Conjurer, or ask for changes" : "Message the Conjurer",
        aboveComposer: m,
        onSend: c ? (o) => i(o) : void 0
      }
    ) }) : /* @__PURE__ */ e(_e, { buildId: n, version: u, canReply: c, askBox: m, onReply: i })
  ] });
}
function _e({ buildId: n, version: t, canReply: c, askBox: r, onReply: i }) {
  const [u, p] = h([]), [s, m] = h(""), [o, j] = h(!1), g = _(null);
  R(() => {
    N.get(`/builds/${n}/messages?limit=30`).then((l) => p(l.messages ?? [])).catch(() => p([]));
  }, [n, t]), R(() => {
    g.current && (g.current.scrollTop = g.current.scrollHeight);
  }, [u]);
  async function y() {
    j(!0);
    try {
      await i(s), m("");
    } finally {
      j(!1);
    }
  }
  return /* @__PURE__ */ a(L, { children: [
    /* @__PURE__ */ e("ul", { className: "cj-stack cj-messages", ref: g, children: u.slice(-30).map((l, d) => /* @__PURE__ */ e("li", { className: l.role === "user" ? "cj-bubble cj-bubble-user" : "cj-bubble", children: (l.content ?? l.text ?? "").slice(0, 600) }, d)) }),
    r,
    c && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Reply", value: s, onChange: (l) => m(l.target.value), placeholder: "Answer the questions" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: y, disabled: !s.trim() || o, children: "Send" })
    ] })
  ] });
}
function Ye({ findings: n, round: t }) {
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Check findings", children: [
    /* @__PURE__ */ a("h3", { children: [
      /* @__PURE__ */ e(w, { name: "checker" }),
      " ",
      /* @__PURE__ */ a("span", { className: "cj-muted", children: [
        "round ",
        t
      ] })
    ] }),
    n.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-ok", children: "No findings." }) : /* @__PURE__ */ a("table", { children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("th", { children: "Rule" }),
        /* @__PURE__ */ e("th", { children: "File" }),
        /* @__PURE__ */ e("th", { children: "Message" })
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: n.map((c, r) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { className: c.severity === "error" ? "cj-error" : "cj-warn", children: c.rule }),
        /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("code", { children: c.path }) }),
        /* @__PURE__ */ e("td", { children: c.message })
      ] }, r)) })
    ] })
  ] });
}
const Q = z[5];
function He({ build: n, permissions: t, pageRoute: c, onChanged: r }) {
  const i = Y(), [u, p] = h(!1), [s, m] = h(!1), [o, j] = h(!1), [g, y] = h(null), [l, d] = h(null), [v, C] = h(!1), [D, b] = h(!1);
  if (n.status === "failed" || n.status === "cancelled") return null;
  const T = n.status === "installed", k = [`kirocrew app install ${n.sourcePath}`, `kirocrew app enable ${n.appName}`, `kirocrew app dev ${n.appName}`];
  async function S(E, P = {}) {
    C(!0), d(null);
    try {
      const A = await N.post(E, P);
      y(A.handOff ?? null), j(!1), r();
    } catch (A) {
      A instanceof B && A.code === "name_clash" ? j(!0) : A instanceof B ? d({ text: A.message, commands: A.body.commands }) : d({ text: "Something went wrong." });
    } finally {
      C(!1);
    }
  }
  async function $(E) {
    var P;
    try {
      await ((P = navigator.clipboard) == null ? void 0 : P.writeText(E)), b(!0);
    } catch {
      b(!1);
    }
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Install", children: [
    /* @__PURE__ */ e("h3", { children: /* @__PURE__ */ e(w, { themed: Q.themed, plain: Q.plain }) }),
    T ? /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("span", { className: "cj-ok", children: "Installed and enabled." }),
      c && /* @__PURE__ */ e("button", { className: "cj-primary", onClick: () => i(c), children: "Open app" })
    ] }) : g ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { children: [
        "Crew lets only you, the owner, ",
        g.verb,
        " apps. Do this, then press Done:"
      ] }),
      /* @__PURE__ */ e("ol", { children: g.steps.map((E, P) => /* @__PURE__ */ e("li", { children: E }, P)) }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("code", { children: g.sourcePath }),
        /* @__PURE__ */ e(
          "button",
          {
            className: "cj-primary",
            onClick: async () => {
              await $(g.sourcePath), i(g.appStoreRoute);
            },
            children: "Copy path and open the App Store"
          }
        ),
        D && /* @__PURE__ */ e("span", { className: "cj-ok", children: "Path copied. Paste it in Sources → Install from a local directory." })
      ] }),
      /* @__PURE__ */ a("details", { children: [
        /* @__PURE__ */ e("summary", { children: "Or use a terminal on the Crew host" }),
        /* @__PURE__ */ e("pre", { children: g.commands.join(`
`) })
      ] }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: v, onClick: () => S(`/builds/${n.id}/${g.verb}/confirm`), children: "Done" })
    ] }) : s ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "No problem. To install it later, run:" }),
      /* @__PURE__ */ e("pre", { children: k.join(`
`) })
    ] }) : o ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { className: "cj-warn", children: [
        "An app named ",
        n.appName,
        " is already installed. Replace it?"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: v, onClick: () => S(`/builds/${n.id}/install`, { replaceExisting: !0 }), children: "Yes, replace it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => {
          j(!1), m(!0);
        }, children: "No, keep the installed one" })
      ] })
    ] }) : /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { children: [
        "Install and enable ",
        n.appName,
        " now? It declares these permissions:"
      ] }),
      /* @__PURE__ */ e("pre", { children: JSON.stringify(t, null, 2) }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: v || u, onClick: () => {
          p(!0), S(`/builds/${n.id}/install`);
        }, children: "Yes, install it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => m(!0), children: "Not now" })
      ] })
    ] }),
    l && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error cj-stack", children: [
      /* @__PURE__ */ e("p", { children: l.text }),
      l.commands && /* @__PURE__ */ e("pre", { children: l.commands.join(`
`) })
    ] })
  ] });
}
const Ue = { build: "cj-ok", unchecked: "cj-warn", "not built": "cj-error" };
function qe({ plan: n, onApprove: t, onAskChanges: c, nameClash: r, busy: i }) {
  const [u, p] = h(""), [s, m] = h("");
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Build plan", children: [
    /* @__PURE__ */ a("h3", { children: [
      n.displayName,
      " ",
      /* @__PURE__ */ a("span", { className: "cj-muted", children: [
        "(",
        n.name,
        ")"
      ] })
    ] }),
    /* @__PURE__ */ e("p", { children: n.description }),
    /* @__PURE__ */ a("table", { children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("th", { children: "Part" }),
        /* @__PURE__ */ e("th", { children: "Label" }),
        /* @__PURE__ */ e("th", { children: "What and why" })
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: n.contributions.map((o, j) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { children: o.ingredient }),
        /* @__PURE__ */ e("td", { className: Ue[o.label], children: o.label }),
        /* @__PURE__ */ a("td", { children: [
          o.summary,
          o.reason && /* @__PURE__ */ e("div", { className: "cj-muted", children: o.reason }),
          o.docRef && /* @__PURE__ */ e("code", { className: "cj-muted", children: o.docRef })
        ] })
      ] }, j)) })
    ] }),
    /* @__PURE__ */ a("div", { children: [
      /* @__PURE__ */ e("strong", { children: "Permissions it will declare" }),
      n.permissions.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted", children: "None." }) : /* @__PURE__ */ e("ul", { children: n.permissions.map((o, j) => /* @__PURE__ */ a("li", { children: [
        /* @__PURE__ */ e("code", { children: o.field }),
        ": ",
        o.why,
        o.advisory && /* @__PURE__ */ e("span", { className: "cj-tag", style: { marginLeft: 6 }, children: "advisory: not enforced by Crew yet" })
      ] }, j)) })
    ] }),
    n.notBuilt.length > 0 && /* @__PURE__ */ a("div", { children: [
      /* @__PURE__ */ e("strong", { children: "Not built" }),
      /* @__PURE__ */ e("ul", { children: n.notBuilt.map((o, j) => /* @__PURE__ */ a("li", { children: [
        o.feature,
        ": ",
        o.reason
      ] }, j)) })
    ] }),
    n.credentials && n.credentials.length > 0 && /* @__PURE__ */ a("p", { className: "cj-warn", children: [
      "You will supply: ",
      n.credentials.map((o) => `${o.name} (${o.where})`).join(", ")
    ] }),
    n.suggestions && n.suggestions.length > 0 && /* @__PURE__ */ e("ul", { className: "cj-muted", children: n.suggestions.map((o, j) => /* @__PURE__ */ a("li", { children: [
      "Suggestion: ",
      o
    ] }, j)) }),
    n.filesToChange && n.filesToChange.length > 0 && /* @__PURE__ */ a("p", { children: [
      "Files that will change: ",
      /* @__PURE__ */ e("code", { children: n.filesToChange.join(", ") }),
      n.bump && /* @__PURE__ */ a(L, { children: [
        " (version bump: ",
        n.bump,
        ")"
      ] })
    ] }),
    r ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { className: "cj-warn", children: [
        "An app named ",
        n.name,
        " already exists. Pick a new name, or make a new version of it."
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("input", { type: "text", "aria-label": "New app name", value: s, onChange: (o) => m(o.target.value), placeholder: "new-app-name" }),
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !s || i, onClick: () => t({ rename: s }), children: "Use this name" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: i, onClick: () => t({ asNewVersion: !0 }), children: "Make a new version" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-primary", disabled: i, onClick: () => t(), children: "Approve plan" }) }),
    /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Ask for plan changes", value: u, onChange: (o) => p(o.target.value), placeholder: "Ask for changes to the plan" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: !u.trim() || i, onClick: () => {
        c(u), p("");
      }, children: "Ask for changes" })
    ] })
  ] });
}
const M = 3, Z = { fail: 0, warning: 1, "not run": 2, "reviewed by the Conjurer": 3, pass: 4 };
function Ke(n) {
  return n.replace(/## Checks against the Pact[\s\S]*?(?=\n## |$)/, "");
}
function Ve({ result: n }) {
  return n === "pass" ? /* @__PURE__ */ e(fe, { size: 15, className: "cj-pass", "aria-label": "pass" }) : n === "fail" ? /* @__PURE__ */ e(be, { size: 15, className: "cj-error", "aria-label": "fail" }) : n === "warning" ? /* @__PURE__ */ e(ye, { size: 15, className: "cj-warn", "aria-label": "warning" }) : n === "not run" ? /* @__PURE__ */ e(xe, { size: 15, className: "cj-muted", "aria-label": "not run" }) : /* @__PURE__ */ e(we, { size: 15, className: "cj-muted", "aria-label": n });
}
function ee({ r: n }) {
  return /* @__PURE__ */ a("li", { className: "cj-rule", children: [
    /* @__PURE__ */ e(Ve, { result: n.result }),
    /* @__PURE__ */ e("code", { children: n.id }),
    /* @__PURE__ */ e("span", { children: n.statement }),
    n.findings.map((t, c) => /* @__PURE__ */ a("span", { className: t.severity === "error" ? "cj-error cj-small" : "cj-warn cj-small", children: [
      "↳ ",
      t.path,
      ": ",
      t.message
    ] }, c))
  ] });
}
function Ge({ rows: n }) {
  const [t, c] = h(!1), r = n.filter((s) => s.result !== "not applicable").sort((s, m) => (Z[s.result] ?? 5) - (Z[m.result] ?? 5)), i = n.filter((s) => s.result === "not applicable"), u = r.filter((s) => s.result === "pass").length, p = t ? r : r.slice(0, M);
  return /* @__PURE__ */ a("section", { className: "cj-stack cj-tight", "aria-label": "Checks against the Pact", children: [
    /* @__PURE__ */ a("strong", { children: [
      "Checks against ",
      /* @__PURE__ */ e(w, { name: "rules" }),
      ": ",
      u,
      " of ",
      r.length,
      " passed"
    ] }),
    /* @__PURE__ */ e("ul", { className: "cj-rules", children: p.map((s) => /* @__PURE__ */ e(ee, { r: s }, s.id)) }),
    r.length > M && /* @__PURE__ */ e("button", { className: "cj-link", onClick: () => c((s) => !s), children: t ? "Show less" : `View ${r.length - M} more` }),
    i.length > 0 && /* @__PURE__ */ a("details", { children: [
      /* @__PURE__ */ a("summary", { className: "cj-muted", children: [
        "Not applicable (",
        i.length,
        ")"
      ] }),
      /* @__PURE__ */ e("ul", { className: "cj-rules", children: i.map((s) => /* @__PURE__ */ e(ee, { r: s }, s.id)) })
    ] })
  ] });
}
function Xe({ report: n, pact: t }) {
  return /* @__PURE__ */ a("details", { className: "cj-panel", "aria-label": O.report.plain, children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(w, { name: "report" }) }),
    /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e(Te, { content: t ? Ke(n) : n }),
      t && /* @__PURE__ */ e(Ge, { rows: t })
    ] })
  ] });
}
function W(n, t) {
  const c = z.findIndex((r) => r.id === n.stage);
  return t < c ? "done" : t > c ? "todo" : n.status === "failed" || n.status === "cancelled" ? "failed" : n.status === "installed" || n.status === "passed" && n.stage === "report" ? "done" : "current";
}
function Je(n, t) {
  return n.status === "running" && W(n, t - 1) === "current" ? "working" : W(n, t) === "todo" ? "todo" : "reached";
}
const ne = "cj-spin animate-spin";
function Qe({ build: n }) {
  const t = n.status === "running";
  return /* @__PURE__ */ a("div", { className: "cj-row", "aria-label": "Build stages", children: [
    /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": t, "aria-hidden": "true", children: /* @__PURE__ */ e(ce, { size: 22 }) }),
    /* @__PURE__ */ e("ol", { className: "cj-stages", children: z.map((c, r) => {
      const i = W(n, r), u = r > 0 ? Je(n, r) : null;
      return /* @__PURE__ */ a(pe, { children: [
        u && /* @__PURE__ */ e("li", { className: "cj-arrow", "data-state": u, "aria-hidden": "true", children: u === "working" ? /* @__PURE__ */ e(V, { size: 16, className: ne }) : /* @__PURE__ */ e(ve, { size: 16 }) }),
        /* @__PURE__ */ a("li", { className: "cj-stage cj-with-icon", "data-state": i, "aria-current": i === "current" ? "step" : void 0, children: [
          r === z.length - 1 && i === "current" && t && /* @__PURE__ */ e(V, { size: 14, className: ne, "aria-hidden": "true" }),
          /* @__PURE__ */ e(w, { themed: c.themed, plain: c.plain })
        ] })
      ] }, c.id);
    }) }),
    n.stage === "fix" && /* @__PURE__ */ a("span", { className: "cj-warn", children: [
      "Fix round ",
      n.fixRound,
      " of 3"
    ] })
  ] });
}
const Ze = 2e3;
function en({ buildId: n, onChanged: t, pollMs: c = Ze }) {
  const [r, i] = h(null), [u, p] = h(null), [s, m] = h(null), [o, j] = h(!1), g = _(null), y = te(async () => {
    const b = await N.get(`/builds/${n}`);
    return i(b), b;
  }, [n]);
  R(() => {
    let b = !0;
    async function T() {
      try {
        const k = await y();
        b && k.build.status === "running" ? g.current = setTimeout(T, c) : b && t();
      } catch {
        b && p("Could not load this build.");
      }
    }
    return T(), () => {
      b = !1, g.current && clearTimeout(g.current);
    };
  }, [y, c, t]);
  async function l(b, T = {}) {
    j(!0), p(null);
    try {
      await N.post(b, T), m(null), (await y()).build.status === "running" && (g.current = setTimeout(function S() {
        y().then(($) => {
          $.build.status === "running" ? g.current = setTimeout(S, c) : t();
        });
      }, c));
    } catch (k) {
      k instanceof B && k.code === "name_exists" ? m({ choices: k.body.choices ?? [] }) : p(k instanceof Error ? k.message : "Something went wrong.");
    } finally {
      j(!1);
    }
  }
  if (!r) return /* @__PURE__ */ e("section", { className: "cj-main cj-panel", children: u ?? "Loading the build…" });
  const d = r.build, v = d.stage === "plan" && d.status === "waiting_user", C = (d.status === "passed" || d.status === "installed") && d.stage !== "plan", D = d.status === "running" && !r.findings;
  return /* @__PURE__ */ a(L, { children: [
    /* @__PURE__ */ a("div", { className: "cj-main cj-stack", "aria-label": "Current build", children: [
      /* @__PURE__ */ a("div", { className: "cj-panel cj-stack", children: [
        /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("strong", { children: d.appName ?? "New app" }),
          /* @__PURE__ */ a("div", { className: "cj-row", children: [
            (d.status === "running" || d.status === "waiting_user") && /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: o, onClick: () => l(`/builds/${d.id}/cancel`), children: "Cancel build" }),
            d.status === "failed" && (d.failure ?? "").includes("did not finish") && /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: o, onClick: () => l(`/builds/${d.id}/retry`), children: "Try again" })
          ] })
        ] }),
        /* @__PURE__ */ e(Qe, { build: d }),
        d.failure && /* @__PURE__ */ a("p", { className: "cj-error", children: [
          "Stopped: ",
          d.failure
        ] }),
        d.status === "cancelled" && /* @__PURE__ */ e("p", { className: "cj-muted", children: "Cancelled. Files were kept; nothing was installed." }),
        u && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: u })
      ] }),
      v && d.plan && /* @__PURE__ */ e(
        qe,
        {
          plan: d.plan,
          busy: o,
          nameClash: s,
          onApprove: (b) => l(`/builds/${d.id}/approve`, b ?? {}),
          onAskChanges: (b) => l(`/builds/${d.id}/messages`, { text: b })
        }
      ),
      v && d.planErrors && d.planErrors.length > 0 && /* @__PURE__ */ a("section", { className: "cj-panel cj-error", children: [
        "The plan did not match the schema: ",
        d.planErrors.join("; ")
      ] }),
      D && /* @__PURE__ */ e("p", { className: "cj-panel cj-muted", children: "Working on it. The chat on the right shows each step." }),
      C && /* @__PURE__ */ e(He, { build: d, permissions: r.permissions ?? {}, pageRoute: r.pageRoute, onChanged: () => {
        y(), t();
      } }),
      r.findings && !v && (!C || r.findings.findings.length > 0) && /* @__PURE__ */ e(Ye, { findings: r.findings.findings, round: r.findings.round }),
      r.report && /* @__PURE__ */ e(Xe, { report: r.report, pact: r.pact })
    ] }),
    /* @__PURE__ */ e(
      We,
      {
        buildId: d.id,
        slotKey: d.slotKey,
        version: d.updatedAt,
        canReply: v,
        questions: d.questions,
        onReply: (b) => l(`/builds/${d.id}/messages`, { text: b })
      }
    )
  ] });
}
function nn({ build: n, installed: t, onClose: c, onDone: r }) {
  const i = Y(), [u, p] = h(!1), [s, m] = h(!1), [o, j] = h(null), [g, y] = h(null);
  async function l(d, v = {}) {
    m(!0), y(null);
    try {
      const C = await N.post(d, v);
      C.handOff ? j(C.handOff) : r();
    } catch (C) {
      y(C instanceof B ? { text: C.message, commands: C.body.commands } : { text: "Something went wrong." });
    } finally {
      m(!1);
    }
  }
  return /* @__PURE__ */ a("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "cj-uninstall-title", className: "cj-panel cj-stack", children: [
    /* @__PURE__ */ a("h3", { id: "cj-uninstall-title", children: [
      /* @__PURE__ */ e(w, { name: "uninstall" }),
      " ",
      n.appName,
      "?"
    ] }),
    o ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "Crew lets only you, the owner, uninstall apps. Do this, then press Done:" }),
      /* @__PURE__ */ e("ol", { children: o.steps.map((d, v) => /* @__PURE__ */ e("li", { children: d }, v)) }),
      /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => i("/apps/library"), children: "Open Apps → Library" }) }),
      /* @__PURE__ */ e("pre", { children: o.commands.join(`
`) }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: s, onClick: () => l(`/builds/${n.id}/uninstall/confirm`), children: "Done" })
    ] }) : /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "This will:" }),
      /* @__PURE__ */ a("ul", { children: [
        t ? /* @__PURE__ */ a("li", { children: [
          "uninstall ",
          n.appName,
          " from Crew, keeping its app data"
        ] }) : /* @__PURE__ */ a("li", { children: [
          "mark ",
          n.appName,
          " as removed (it is not installed)"
        ] }),
        u ? /* @__PURE__ */ e("li", { className: "cj-warn", children: "delete its source folder; this cannot be undone" }) : /* @__PURE__ */ e("li", { children: "keep its source folder and build report" })
      ] }),
      /* @__PURE__ */ a("label", { className: "cj-row", children: [
        /* @__PURE__ */ e("input", { type: "checkbox", checked: u, onChange: (d) => p(d.target.checked) }),
        "Also delete the source"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: s, onClick: () => l(`/builds/${n.id}/uninstall`, { deleteSource: u }), children: "Yes, remove it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: c, children: "Keep it" })
      ] })
    ] }),
    g && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error", children: [
      /* @__PURE__ */ e("p", { children: g.text }),
      g.commands && /* @__PURE__ */ e("pre", { children: g.commands.join(`
`) })
    ] })
  ] });
}
const an = {
  running: "Working",
  waiting_user: "Waiting for you",
  passed: "Passed",
  failed: "Failed",
  cancelled: "Cancelled",
  installed: "Installed"
}, ae = `${O.uninstall.themed} (${O.uninstall.plain})`;
function tn({ builds: n, onOpen: t, refresh: c, selected: r = null }) {
  const [i, u] = h(null), [p, s] = h(""), [m, o] = h(null);
  async function j() {
    if (i) {
      o(null);
      try {
        if (i.kind === "change") {
          const l = await N.post(`/builds/${i.build.id}/change`, { description: p });
          t(l.build.id);
        } else if (i.kind === "copy") {
          const l = await N.post(`/builds/${i.build.id}/copy`, { target: p });
          o(`Copied to ${l.copiedTo}`);
        }
        u(null), s(""), c();
      } catch (l) {
        o(l instanceof B ? l.message : "Something went wrong.");
      }
    }
  }
  async function g() {
    if (i) {
      o(null);
      try {
        await N.post(`/builds/${i.build.id}/delete`), u(null), c();
      } catch (l) {
        o(l instanceof B ? l.message : "Something went wrong.");
      }
    }
  }
  const y = (l) => l.status === "passed" || l.status === "installed";
  return /* @__PURE__ */ a("section", { className: "cj-stack cj-tight", "aria-labelledby": "cj-past-builds", children: [
    /* @__PURE__ */ e("h2", { id: "cj-past-builds", className: "cj-small", children: /* @__PURE__ */ e(w, { name: "pastBuilds" }) }),
    n.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted cj-small", children: "Nothing built yet." }) : /* @__PURE__ */ e("ul", { className: "cj-builds", children: n.map((l) => /* @__PURE__ */ a("li", { className: "cj-card", "data-selected": r === l.id, children: [
      /* @__PURE__ */ a("button", { className: "cj-build", "aria-current": r === l.id ? "true" : void 0, onClick: () => t(l.id), children: [
        /* @__PURE__ */ e("strong", { children: l.appName ?? l.id }),
        /* @__PURE__ */ a("span", { className: "cj-muted cj-small", children: [
          l.status === "removed" ? /* @__PURE__ */ e(w, { name: "removed" }) : an[l.status] ?? l.status,
          l.version ? ` · ${l.version}` : ""
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-icons", children: [
        y(l) && /* @__PURE__ */ a(L, { children: [
          /* @__PURE__ */ e("button", { className: "cj-icon", "aria-label": "Change this app", "data-tip": "Change this app", onClick: () => {
            u({ kind: "change", build: l }), s("");
          }, children: /* @__PURE__ */ e(ke, { size: 14, "aria-hidden": "true" }) }),
          /* @__PURE__ */ e("button", { className: "cj-icon", "aria-label": "Copy source", "data-tip": "Copy the source to a folder", onClick: () => {
            u({ kind: "copy", build: l }), s("");
          }, children: /* @__PURE__ */ e(Ne, { size: 14, "aria-hidden": "true" }) })
        ] }),
        l.status === "cancelled" && /* @__PURE__ */ e("button", { className: "cj-icon cj-error", "aria-label": "Delete this build", "data-tip": "Delete this build", onClick: () => u({ kind: "delete", build: l }), children: /* @__PURE__ */ e(Ce, { size: 14, "aria-hidden": "true" }) }),
        l.status !== "removed" && l.status !== "running" && l.status !== "cancelled" && l.appName && /* @__PURE__ */ e("button", { className: "cj-icon cj-error", "aria-label": ae, "data-tip": ae, onClick: () => u({ kind: "uninstall", build: l }), children: /* @__PURE__ */ e(Ae, { size: 14, "aria-hidden": "true" }) })
      ] })
    ] }, l.id)) }),
    (i == null ? void 0 : i.kind) === "delete" && /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", role: "dialog", "aria-label": "Delete build", children: [
      /* @__PURE__ */ a("span", { className: "cj-small", children: [
        "Delete the cancelled build ",
        i.build.appName ?? i.build.id,
        "? Its files in Conjure are removed. This cannot be undone."
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary cj-small", onClick: g, children: "Yes, delete it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => u(null), children: "Keep it" })
      ] })
    ] }),
    i && i.kind !== "uninstall" && i.kind !== "delete" && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          "aria-label": i.kind === "change" ? "Describe the change" : "Folder to copy to",
          placeholder: i.kind === "change" ? "What should change?" : "/Users/you/Projects/my-app",
          value: p,
          onChange: (l) => s(l.target.value)
        }
      ),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !p.trim(), onClick: j, children: i.kind === "change" ? "Plan the change" : "Copy" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => u(null), children: "Close" })
    ] }),
    (i == null ? void 0 : i.kind) === "uninstall" && /* @__PURE__ */ e(
      nn,
      {
        build: i.build,
        installed: i.build.status === "installed",
        onClose: () => u(null),
        onDone: () => {
          u(null), c();
        }
      }
    ),
    m && /* @__PURE__ */ e("p", { role: "status", children: m })
  ] });
}
function dn() {
  return /* @__PURE__ */ e(
    Me,
    {
      renderBuild: (n, t) => /* @__PURE__ */ e(en, { buildId: n, onChanged: t }, n),
      renderCrypt: (n, t, c, r) => /* @__PURE__ */ e(tn, { builds: n, onOpen: t, refresh: c, selected: r })
    }
  );
}
export {
  dn as default
};
