import { jsxs as a, jsx as e, Fragment as V } from "react/jsx-runtime";
import { useState as u, useCallback as K, useEffect as L, useRef as J } from "react";
import { useTheme as Q, useNavigate as W } from "@kirocrew/app-sdk";
import { MarkdownRenderer as X } from "@kirocrew/app-sdk/ui";
const Z = "/apps/conjure/api";
class P extends Error {
  constructor(t, r) {
    super(String(r.error ?? `HTTP ${t}`)), this.status = t, this.code = String(r.code ?? ""), this.body = r;
  }
}
async function Y(n, t, r) {
  const s = await fetch(`${Z}${t}`, {
    method: n,
    credentials: "same-origin",
    headers: r === void 0 ? {} : { "Content-Type": "application/json" },
    body: r === void 0 ? void 0 : JSON.stringify(r)
  }), l = await s.json().catch(() => ({}));
  if (!s.ok) throw new P(s.status, l);
  return l;
}
const v = {
  get: (n) => Y("GET", n),
  post: (n, t = {}) => Y("POST", n, t)
}, ee = {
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
}, O = [
  { id: "plan", themed: "Divine", plain: "Plan" },
  { id: "generate", themed: "Brew", plain: "Generate" },
  { id: "check", themed: "Taste", plain: "Check" },
  { id: "fix", themed: "Exorcise", plain: "Fix" },
  { id: "report", themed: "Omen", plain: "Report" },
  { id: "install", themed: "Summon", plain: "Install" }
];
function N(n) {
  const { themed: t, plain: r } = n.name ? ee[n.name] : { themed: n.themed, plain: n.plain }, s = n.as ?? "span";
  return /* @__PURE__ */ a(s, { className: "cj-label", title: r, children: [
    /* @__PURE__ */ e("span", { className: "cj-label-themed", children: t }),
    /* @__PURE__ */ a("span", { className: "cj-label-plain", children: [
      " (",
      r,
      ")"
    ] })
  ] });
}
function ne({ value: n, onChange: t, onPlan: r, disabled: s, error: l }) {
  const p = O[0];
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-labelledby": "cj-description", children: [
    /* @__PURE__ */ e("label", { htmlFor: "cj-description-text", id: "cj-description", children: /* @__PURE__ */ e(N, { name: "description", as: "h2" }) }),
    /* @__PURE__ */ e(
      "textarea",
      {
        id: "cj-description-text",
        rows: 5,
        value: n,
        placeholder: "For example: every weekday at 7:00, an agent writes a digest of what ran overnight.",
        onChange: (j) => t(j.target.value)
      }
    ),
    l && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: l }),
    /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-primary", onClick: r, disabled: s, children: /* @__PURE__ */ e(N, { themed: p.themed, plain: p.plain }) }) })
  ] });
}
const ae = {
  "self-managed": "Conjure checks the files and the registration code, but cannot start your program. Start it yourself and confirm it appears in Apps → Library.",
  "client-install": "Conjure checks the install command for syntax errors, but cannot run it on your machine. Run the steps yourself.",
  "native-launcher": "Conjure checks the open command, but cannot build or open native programs. Click Open in Apps → Library yourself."
};
function te({ items: n, selected: t, onToggle: r }) {
  const s = n.filter((l) => t.includes(l.id));
  return /* @__PURE__ */ a("details", { className: "cj-panel", children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(N, { name: "advanced" }) }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "Advanced parts", children: n.map((l) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: t.includes(l.id), onChange: () => r(l.id) }),
      /* @__PURE__ */ e("strong", { children: l.label }),
      /* @__PURE__ */ e("span", { className: "cj-tag", children: "not fully checked" }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: l.reason })
    ] }, l.id)) }),
    s.length > 0 && /* @__PURE__ */ a("div", { role: "note", className: "cj-warn cj-stack", children: [
      /* @__PURE__ */ e("strong", { children: "Checks Conjure will skip, and what you must test yourself:" }),
      s.map((l) => /* @__PURE__ */ a("p", { children: [
        l.label,
        ": ",
        ae[l.id] ?? l.reason
      ] }, l.id))
    ] })
  ] });
}
function z(n, t) {
  var p, j;
  const r = Object.fromEntries(t.map((c) => [c.id, c])), s = [...new Set(n)], l = {};
  for (let c = 0; c < s.length; c++)
    for (const h of ((p = r[s[c]]) == null ? void 0 : p.needs) ?? [])
      s.includes(h) || (s.push(h), l[h] = `${r[s[c]].label} needs a ${((j = r[h]) == null ? void 0 : j.label.toLowerCase()) ?? h}`);
  return { ids: s, added: l };
}
const se = ["macos", "linux", "windows"];
function ce({ all: n, value: t, onChange: r, added: s }) {
  const l = n.filter((c) => c.level === "full"), p = n.filter((c) => c.level === "unchecked");
  function j(c) {
    const h = t.ingredients.includes(c) ? t.ingredients.filter((f) => f !== c) : [...t.ingredients, c], o = z(h, n);
    r({ ...t, ingredients: o.ids, letConjureDecide: !1 }, o.added);
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-labelledby": "cj-ingredients", children: [
    /* @__PURE__ */ e("h2", { id: "cj-ingredients", children: /* @__PURE__ */ e(N, { name: "ingredients" }) }),
    /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "checkbox",
          checked: t.letConjureDecide,
          onChange: (c) => r({ ...t, letConjureDecide: c.target.checked, ingredients: c.target.checked ? [] : t.ingredients }, {})
        }
      ),
      "Let Conjure decide which parts the app needs"
    ] }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "App parts", children: l.map((c) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: t.ingredients.includes(c.id), onChange: () => j(c.id) }),
      /* @__PURE__ */ e("strong", { children: c.label }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: c.explain }),
      s[c.id] && /* @__PURE__ */ a("span", { className: "cj-ok", children: [
        "Added: ",
        s[c.id]
      ] })
    ] }, c.id)) }),
    /* @__PURE__ */ e(te, { items: p, selected: t.ingredients, onToggle: j }),
    /* @__PURE__ */ a("fieldset", { className: "cj-stack", children: [
      /* @__PURE__ */ e("legend", { children: "Options" }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Backend runtime", children: [
        "Backend runtime:",
        ["python", "node"].map((c) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-runtime", checked: t.backendRuntime === c, onChange: () => r({ ...t, backendRuntime: c }, s) }),
          c === "python" ? "Python" : "Node"
        ] }, c))
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "group", "aria-label": "Supported systems", children: [
        "Runs on:",
        se.map((c) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "checkbox",
              checked: t.os.includes(c),
              onChange: () => r({ ...t, os: t.os.includes(c) ? t.os.filter((h) => h !== c) : [...t.os, c] }, s)
            }
          ),
          c === "macos" ? "macOS" : c[0].toUpperCase() + c.slice(1)
        ] }, c))
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Lifecycle", children: [
        "Managed by:",
        ["gateway", "app"].map((c) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-lifecycle", checked: t.lifecycle === c, onChange: () => r({ ...t, lifecycle: c }, s) }),
          c === "gateway" ? "Crew (recommended)" : "The app itself"
        ] }, c))
      ] })
    ] })
  ] });
}
function re({ spells: n, onPick: t }) {
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-labelledby": "cj-starters", children: [
    /* @__PURE__ */ e("h2", { id: "cj-starters", children: /* @__PURE__ */ e(N, { name: "starters" }) }),
    n.length === 0 && /* @__PURE__ */ e("p", { className: "cj-muted", children: "No starter ideas found." }),
    /* @__PURE__ */ e("ul", { className: "cj-stack", style: { listStyle: "none", padding: 0, margin: 0 }, children: n.map((r) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a("button", { className: "cj-secondary", style: { width: "100%", textAlign: "left" }, onClick: () => t(r), children: [
      /* @__PURE__ */ e("strong", { children: r.name }),
      r.showcase && /* @__PURE__ */ e("span", { className: "cj-tag", style: { marginLeft: 8 }, children: "showcase" }),
      /* @__PURE__ */ e("br", {}),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: r.summary })
    ] }) }, r.id)) })
  ] });
}
const ie = {
  dark: {
    bg: "#0F0D12",
    // night
    surface: "#1C1822",
    text: "#F3EDE4",
    // bone
    muted: "#B9AFC2",
    pumpkin: "#FF8A2B",
    ghost: "#7CFFB2",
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
    pumpkin: "#963B00",
    ghost: "#1B6E44",
    bruise: "#5B2E9E",
    danger: "#A11A1A",
    border: "#B8A88C"
  }
};
function le(n) {
  return Object.fromEntries(Object.entries(ie[n]).map(([t, r]) => [`--cj-${t}`, r]));
}
const de = ".conjure{background:var(--cj-bg);color:var(--cj-text);min-height:100%;font-family:inherit;padding:24px;box-sizing:border-box}.conjure *{box-sizing:border-box}.conjure h1,.conjure h2,.conjure h3{color:var(--cj-text);margin:0 0 8px}.conjure .cj-label-plain{color:var(--cj-muted);font-weight:400;font-size:.85em}.conjure .cj-muted{color:var(--cj-muted)}.conjure .cj-panel{background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:12px;padding:16px}.conjure .cj-grid{display:grid;grid-template-columns:minmax(220px,1fr) 2fr;gap:16px}@media (max-width: 860px){.conjure .cj-grid{grid-template-columns:1fr}}.conjure .cj-stack{display:flex;flex-direction:column;gap:12px}.conjure .cj-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.conjure button.cj-primary{background:var(--cj-pumpkin);color:var(--cj-bg);border:0;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer}.conjure button.cj-primary:disabled{opacity:.6;cursor:not-allowed}.conjure button.cj-secondary{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:8px 12px;cursor:pointer}.conjure button:focus-visible,.conjure input:focus-visible,.conjure textarea:focus-visible,.conjure summary:focus-visible{outline:2px solid var(--cj-ghost);outline-offset:2px}.conjure textarea,.conjure input[type=text]{width:100%;background:var(--cj-bg);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:10px;font:inherit}.conjure .cj-tag{display:inline-block;border:1px solid var(--cj-bruise);color:var(--cj-bruise);border-radius:999px;padding:0 8px;font-size:.75em}.conjure .cj-warn{color:var(--cj-pumpkin)}.conjure .cj-ok{color:var(--cj-ghost)}.conjure .cj-error{color:var(--cj-danger)}.conjure .cj-stages{display:flex;gap:6px;flex-wrap:wrap;list-style:none;padding:0;margin:0}.conjure .cj-stage{border:1px solid var(--cj-border);border-radius:8px;padding:6px 10px;color:var(--cj-muted)}.conjure .cj-stage[data-state=done]{color:var(--cj-ghost);border-color:var(--cj-ghost)}.conjure .cj-stage[data-state=current]{color:var(--cj-pumpkin);border-color:var(--cj-pumpkin);font-weight:700}.conjure .cj-stage[data-state=failed]{color:var(--cj-danger);border-color:var(--cj-danger)}.conjure table{width:100%;border-collapse:collapse}.conjure th,.conjure td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--cj-border)}.conjure .cj-cauldron{display:inline-block}.conjure .cj-cauldron[data-running=true]{animation:cj-bubble 1.2s ease-in-out infinite}@keyframes cj-bubble{0%,to{transform:translateY(0)}50%{transform:translateY(-3px)}}@media (prefers-reduced-motion: reduce){.conjure .cj-cauldron[data-running=true]{animation:none}}", I = { ingredients: [], backendRuntime: "python", os: ["macos", "linux"], lifecycle: "gateway", letConjureDecide: !1 };
function oe({ renderBuild: n, renderCrypt: t }) {
  const { mode: r } = Q(), [s, l] = u([]), [p, j] = u([]), [c, h] = u(null), [o, f] = u([]), [i, y] = u(I), [g, d] = u({}), [w, m] = u(""), [T, C] = u(null), [D, B] = u(null), [$, E] = u(null), [A, x] = u(!1), [S, _] = u(!1), R = K(async () => {
    const b = await v.get("/builds");
    f(b.builds);
    const k = b.builds.find((F) => F.status === "running" || F.status === "waiting_user");
    B((F) => F ?? (k == null ? void 0 : k.id) ?? null);
  }, []);
  L(() => {
    v.get("/ingredients").then((b) => l(b.ingredients)).catch(() => E("Could not load the app parts.")), v.get("/spells").then((b) => j(b.spells)).catch(() => {
    }), v.get("/docs/status").then(h).catch(() => {
    }), R().catch(() => {
    });
  }, [R]);
  function H(b) {
    const k = z(b.ingredients, s);
    m(b.description), y({
      ...I,
      ingredients: k.ids,
      backendRuntime: b.options.backendRuntime ?? "python",
      os: b.options.os ?? I.os
    }), d(k.added), C(b.id), E(null);
  }
  async function G() {
    E(null), _(!0);
    try {
      const b = await v.post("/builds", { description: w, selections: i, spellId: T });
      B(b.build.id), await R();
    } catch (b) {
      if (b instanceof P && b.code === "busy") {
        const k = b.body.running;
        E(`The cauldron is busy with ${(k == null ? void 0 : k.appName) || (k == null ? void 0 : k.id) || "another build"}. Wait for it, or cancel it first.`);
      } else
        E(b instanceof Error ? b.message : "Could not start the build.");
    } finally {
      _(!1);
    }
  }
  async function q() {
    x(!0);
    try {
      await v.post("/docs/sync"), h(await v.get("/docs/status"));
    } finally {
      x(!1);
    }
  }
  return /* @__PURE__ */ a("div", { className: "conjure", "data-mode": r, style: le(r ?? "dark"), children: [
    /* @__PURE__ */ e("style", { children: de }),
    /* @__PURE__ */ a("header", { className: "cj-row", style: { justifyContent: "space-between", marginBottom: 16 }, children: [
      /* @__PURE__ */ a("h1", { children: [
        /* @__PURE__ */ e("span", { className: "cj-cauldron", "data-running": o.some((b) => b.status === "running"), "aria-hidden": "true", children: "🧪" }),
        " ",
        /* @__PURE__ */ e(N, { name: "builder" })
      ] }),
      (c == null ? void 0 : c.stale) && /* @__PURE__ */ a("div", { role: "status", className: "cj-row cj-warn", children: [
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ e(N, { name: "docs" }),
          " are over ",
          c.staleDays,
          " days old."
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: q, disabled: A, children: A ? "Syncing…" : "Sync docs" })
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "cj-grid", children: [
      /* @__PURE__ */ e(re, { spells: p, onPick: H }),
      /* @__PURE__ */ a("div", { className: "cj-stack", children: [
        /* @__PURE__ */ e(
          ce,
          {
            all: s,
            value: i,
            added: g,
            onChange: (b, k) => {
              y(b), d(k);
            }
          }
        ),
        /* @__PURE__ */ e(ne, { value: w, onChange: m, onPlan: G, disabled: S, error: $ })
      ] })
    ] }),
    D && n && /* @__PURE__ */ e("div", { style: { marginTop: 16 }, children: n(D, () => R()) }),
    t && /* @__PURE__ */ e("div", { style: { marginTop: 16 }, children: t(o, B, () => R()) })
  ] });
}
function ue({ buildId: n, slotKey: t, canReply: r, questions: s, onReply: l, version: p }) {
  const [j, c] = u([]), [h, o] = u(""), [f, i] = u(!1);
  L(() => {
    v.get(`/builds/${n}/messages?limit=30`).then((g) => c(g.messages ?? [])).catch(() => c([]));
  }, [n, p]);
  async function y() {
    i(!0);
    try {
      await l(h), o("");
    } finally {
      i(!1);
    }
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Chat with the build agent", children: [
    /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
      /* @__PURE__ */ e("strong", { children: "Conversation" }),
      /* @__PURE__ */ a("span", { className: "cj-muted", children: [
        "Full transcript: ",
        /* @__PURE__ */ e("a", { href: "/chat", children: "Chat" }),
        ", session ",
        /* @__PURE__ */ e("code", { children: t })
      ] })
    ] }),
    s && s.length > 0 && /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "Questions", children: s.map((g, d) => /* @__PURE__ */ a("p", { children: [
      /* @__PURE__ */ e("strong", { children: g.question }),
      /* @__PURE__ */ e("br", {}),
      /* @__PURE__ */ a("span", { className: "cj-muted", children: [
        "Recommended: ",
        g.recommended
      ] })
    ] }, d)) }),
    /* @__PURE__ */ e("ul", { className: "cj-stack", style: { listStyle: "none", padding: 0, margin: 0, maxHeight: 240, overflowY: "auto" }, children: j.slice(-10).map((g, d) => /* @__PURE__ */ e("li", { className: g.role === "user" ? "cj-muted" : void 0, children: (g.content ?? g.text ?? "").slice(0, 600) }, d)) }),
    r && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Reply", value: h, onChange: (g) => o(g.target.value), placeholder: "Answer the questions" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: y, disabled: !h.trim() || f, children: "Send" })
    ] })
  ] });
}
function he({ findings: n, round: t }) {
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Check findings", children: [
    /* @__PURE__ */ a("h3", { children: [
      /* @__PURE__ */ e(N, { name: "checker" }),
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
      /* @__PURE__ */ e("tbody", { children: n.map((r, s) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { className: r.severity === "error" ? "cj-error" : "cj-warn", children: r.rule }),
        /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("code", { children: r.path }) }),
        /* @__PURE__ */ e("td", { children: r.message })
      ] }, s)) })
    ] })
  ] });
}
const M = O[5];
function pe({ build: n, permissions: t, pageRoute: r, onChanged: s }) {
  const l = W(), [p, j] = u(!1), [c, h] = u(!1), [o, f] = u(!1), [i, y] = u(null), [g, d] = u(null), [w, m] = u(!1), [T, C] = u(!1);
  if (n.status === "failed" || n.status === "cancelled") return null;
  const D = n.status === "installed", B = [`kirocrew app install ${n.sourcePath}`, `kirocrew app enable ${n.appName}`, `kirocrew app dev ${n.appName}`];
  async function $(A, x = {}) {
    m(!0), d(null);
    try {
      const S = await v.post(A, x);
      y(S.handOff ?? null), f(!1), s();
    } catch (S) {
      S instanceof P && S.code === "name_clash" ? f(!0) : S instanceof P ? d({ text: S.message, commands: S.body.commands }) : d({ text: "Something went wrong." });
    } finally {
      m(!1);
    }
  }
  async function E(A) {
    var x;
    try {
      await ((x = navigator.clipboard) == null ? void 0 : x.writeText(A)), C(!0);
    } catch {
      C(!1);
    }
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Install", children: [
    /* @__PURE__ */ e("h3", { children: /* @__PURE__ */ e(N, { themed: M.themed, plain: M.plain }) }),
    D ? /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("span", { className: "cj-ok", children: "Installed and enabled." }),
      r && /* @__PURE__ */ e("button", { className: "cj-primary", onClick: () => l(r), children: "Open app" })
    ] }) : i ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { children: [
        "Crew lets only you, the owner, ",
        i.verb,
        " apps. Do this, then press Done:"
      ] }),
      /* @__PURE__ */ e("ol", { children: i.steps.map((A, x) => /* @__PURE__ */ e("li", { children: A }, x)) }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("code", { children: i.sourcePath }),
        /* @__PURE__ */ e(
          "button",
          {
            className: "cj-primary",
            onClick: async () => {
              await E(i.sourcePath), l(i.appStoreRoute);
            },
            children: "Copy path and open the App Store"
          }
        ),
        T && /* @__PURE__ */ e("span", { className: "cj-ok", children: "Path copied. Paste it in Sources → Install from a local directory." })
      ] }),
      /* @__PURE__ */ a("details", { children: [
        /* @__PURE__ */ e("summary", { children: "Or use a terminal on the Crew host" }),
        /* @__PURE__ */ e("pre", { children: i.commands.join(`
`) })
      ] }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: w, onClick: () => $(`/builds/${n.id}/${i.verb}/confirm`), children: "Done" })
    ] }) : c ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "No problem. To install it later, run:" }),
      /* @__PURE__ */ e("pre", { children: B.join(`
`) })
    ] }) : o ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { className: "cj-warn", children: [
        "An app named ",
        n.appName,
        " is already installed. Replace it?"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: w, onClick: () => $(`/builds/${n.id}/install`, { replaceExisting: !0 }), children: "Yes, replace it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => {
          f(!1), h(!0);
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
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: w || p, onClick: () => {
          j(!0), $(`/builds/${n.id}/install`);
        }, children: "Yes, install it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => h(!0), children: "Not now" })
      ] })
    ] }),
    g && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error cj-stack", children: [
      /* @__PURE__ */ e("p", { children: g.text }),
      g.commands && /* @__PURE__ */ e("pre", { children: g.commands.join(`
`) })
    ] })
  ] });
}
const me = { build: "cj-ok", unchecked: "cj-warn", "not built": "cj-error" };
function je({ plan: n, onApprove: t, onAskChanges: r, nameClash: s, busy: l }) {
  const [p, j] = u(""), [c, h] = u("");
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
      /* @__PURE__ */ e("tbody", { children: n.contributions.map((o, f) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { children: o.ingredient }),
        /* @__PURE__ */ e("td", { className: me[o.label], children: o.label }),
        /* @__PURE__ */ a("td", { children: [
          o.summary,
          o.reason && /* @__PURE__ */ e("div", { className: "cj-muted", children: o.reason }),
          o.docRef && /* @__PURE__ */ e("code", { className: "cj-muted", children: o.docRef })
        ] })
      ] }, f)) })
    ] }),
    /* @__PURE__ */ a("div", { children: [
      /* @__PURE__ */ e("strong", { children: "Permissions it will declare" }),
      n.permissions.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted", children: "None." }) : /* @__PURE__ */ e("ul", { children: n.permissions.map((o, f) => /* @__PURE__ */ a("li", { children: [
        /* @__PURE__ */ e("code", { children: o.field }),
        ": ",
        o.why,
        o.advisory && /* @__PURE__ */ e("span", { className: "cj-tag", style: { marginLeft: 6 }, children: "advisory: not enforced by Crew yet" })
      ] }, f)) })
    ] }),
    n.notBuilt.length > 0 && /* @__PURE__ */ a("div", { children: [
      /* @__PURE__ */ e("strong", { children: "Not built" }),
      /* @__PURE__ */ e("ul", { children: n.notBuilt.map((o, f) => /* @__PURE__ */ a("li", { children: [
        o.feature,
        ": ",
        o.reason
      ] }, f)) })
    ] }),
    n.credentials && n.credentials.length > 0 && /* @__PURE__ */ a("p", { className: "cj-warn", children: [
      "You will supply: ",
      n.credentials.map((o) => `${o.name} (${o.where})`).join(", ")
    ] }),
    n.suggestions && n.suggestions.length > 0 && /* @__PURE__ */ e("ul", { className: "cj-muted", children: n.suggestions.map((o, f) => /* @__PURE__ */ a("li", { children: [
      "Suggestion: ",
      o
    ] }, f)) }),
    n.filesToChange && n.filesToChange.length > 0 && /* @__PURE__ */ a("p", { children: [
      "Files that will change: ",
      /* @__PURE__ */ e("code", { children: n.filesToChange.join(", ") }),
      n.bump && /* @__PURE__ */ a(V, { children: [
        " (version bump: ",
        n.bump,
        ")"
      ] })
    ] }),
    s ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { className: "cj-warn", children: [
        "An app named ",
        n.name,
        " already exists. Pick a new name, or make a new version of it."
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("input", { type: "text", "aria-label": "New app name", value: c, onChange: (o) => h(o.target.value), placeholder: "new-app-name" }),
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !c || l, onClick: () => t({ rename: c }), children: "Use this name" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: l, onClick: () => t({ asNewVersion: !0 }), children: "Make a new version" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-primary", disabled: l, onClick: () => t(), children: "Approve plan" }) }),
    /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Ask for plan changes", value: p, onChange: (o) => j(o.target.value), placeholder: "Ask for changes to the plan" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: !p.trim() || l, onClick: () => {
        r(p), j("");
      }, children: "Ask for changes" })
    ] })
  ] });
}
function ge({ report: n }) {
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Build report", children: [
    /* @__PURE__ */ e("h3", { children: /* @__PURE__ */ e(N, { name: "report" }) }),
    /* @__PURE__ */ e(X, { content: n })
  ] });
}
function U(n, t) {
  const r = O.findIndex((s) => s.id === n.stage);
  return t < r ? "done" : t > r ? "todo" : n.status === "failed" || n.status === "cancelled" ? "failed" : n.status === "installed" || n.status === "passed" && n.stage === "report" ? "done" : "current";
}
function fe({ build: n }) {
  const t = n.status === "running";
  return /* @__PURE__ */ a("div", { className: "cj-row", "aria-label": "Build stages", children: [
    /* @__PURE__ */ e("span", { className: "cj-cauldron", "data-running": t, "aria-hidden": "true", children: "🧪" }),
    /* @__PURE__ */ e("ol", { className: "cj-stages", children: O.map((r, s) => /* @__PURE__ */ e("li", { className: "cj-stage", "data-state": U(n, s), "aria-current": U(n, s) === "current" ? "step" : void 0, children: /* @__PURE__ */ e(N, { themed: r.themed, plain: r.plain }) }, r.id)) }),
    n.stage === "fix" && /* @__PURE__ */ a("span", { className: "cj-warn", children: [
      "Fix round ",
      n.fixRound,
      " of 3"
    ] })
  ] });
}
const be = 2e3;
function ye({ buildId: n, onChanged: t, pollMs: r = be }) {
  const [s, l] = u(null), [p, j] = u(null), [c, h] = u(null), [o, f] = u(!1), i = J(null), y = K(async () => {
    const m = await v.get(`/builds/${n}`);
    return l(m), m;
  }, [n]);
  L(() => {
    let m = !0;
    async function T() {
      try {
        const C = await y();
        m && C.build.status === "running" ? i.current = setTimeout(T, r) : m && t();
      } catch {
        m && j("Could not load this build.");
      }
    }
    return T(), () => {
      m = !1, i.current && clearTimeout(i.current);
    };
  }, [y, r, t]);
  async function g(m, T = {}) {
    f(!0), j(null);
    try {
      await v.post(m, T), h(null), (await y()).build.status === "running" && (i.current = setTimeout(function D() {
        y().then((B) => {
          B.build.status === "running" ? i.current = setTimeout(D, r) : t();
        });
      }, r));
    } catch (C) {
      C instanceof P && C.code === "name_exists" ? h({ choices: C.body.choices ?? [] }) : j(C instanceof Error ? C.message : "Something went wrong.");
    } finally {
      f(!1);
    }
  }
  if (!s) return /* @__PURE__ */ e("section", { className: "cj-panel", children: p ?? "Loading the build…" });
  const d = s.build, w = d.stage === "plan" && d.status === "waiting_user";
  return /* @__PURE__ */ a("div", { className: "cj-stack", "aria-label": "Current build", children: [
    /* @__PURE__ */ a("div", { className: "cj-panel cj-stack", children: [
      /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
        /* @__PURE__ */ e("strong", { children: d.appName ?? "New app" }),
        /* @__PURE__ */ a("div", { className: "cj-row", children: [
          (d.status === "running" || d.status === "waiting_user") && /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: o, onClick: () => g(`/builds/${d.id}/cancel`), children: "Cancel build" }),
          d.status === "failed" && (d.failure ?? "").includes("did not finish") && /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: o, onClick: () => g(`/builds/${d.id}/retry`), children: "Try again" })
        ] })
      ] }),
      /* @__PURE__ */ e(fe, { build: d }),
      d.failure && /* @__PURE__ */ a("p", { className: "cj-error", children: [
        "Stopped: ",
        d.failure
      ] }),
      d.status === "cancelled" && /* @__PURE__ */ e("p", { className: "cj-muted", children: "Cancelled. Files were kept; nothing was installed." }),
      p && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: p })
    ] }),
    w && d.plan && /* @__PURE__ */ e(
      je,
      {
        plan: d.plan,
        busy: o,
        nameClash: c,
        onApprove: (m) => g(`/builds/${d.id}/approve`, m ?? {}),
        onAskChanges: (m) => g(`/builds/${d.id}/messages`, { text: m })
      }
    ),
    w && d.planErrors && d.planErrors.length > 0 && /* @__PURE__ */ a("section", { className: "cj-panel cj-error", children: [
      "The plan did not match the schema: ",
      d.planErrors.join("; ")
    ] }),
    /* @__PURE__ */ e(
      ue,
      {
        buildId: d.id,
        slotKey: d.slotKey,
        version: d.updatedAt,
        canReply: w,
        questions: d.questions,
        onReply: (m) => g(`/builds/${d.id}/messages`, { text: m })
      }
    ),
    s.findings && /* @__PURE__ */ e(he, { findings: s.findings.findings, round: s.findings.round }),
    s.report && /* @__PURE__ */ e(ge, { report: s.report }),
    (d.status === "passed" || d.status === "installed") && d.stage !== "plan" && /* @__PURE__ */ e(pe, { build: d, permissions: s.permissions ?? {}, pageRoute: s.pageRoute, onChanged: () => {
      y(), t();
    } })
  ] });
}
function ke({ build: n, installed: t, onClose: r, onDone: s }) {
  const l = W(), [p, j] = u(!1), [c, h] = u(!1), [o, f] = u(null), [i, y] = u(null);
  async function g(d, w = {}) {
    h(!0), y(null);
    try {
      const m = await v.post(d, w);
      m.handOff ? f(m.handOff) : s();
    } catch (m) {
      y(m instanceof P ? { text: m.message, commands: m.body.commands } : { text: "Something went wrong." });
    } finally {
      h(!1);
    }
  }
  return /* @__PURE__ */ a("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "cj-uninstall-title", className: "cj-panel cj-stack", children: [
    /* @__PURE__ */ a("h3", { id: "cj-uninstall-title", children: [
      /* @__PURE__ */ e(N, { name: "uninstall" }),
      " ",
      n.appName,
      "?"
    ] }),
    o ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "Crew lets only you, the owner, uninstall apps. Do this, then press Done:" }),
      /* @__PURE__ */ e("ol", { children: o.steps.map((d, w) => /* @__PURE__ */ e("li", { children: d }, w)) }),
      /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => l("/apps/library"), children: "Open Apps → Library" }) }),
      /* @__PURE__ */ e("pre", { children: o.commands.join(`
`) }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: c, onClick: () => g(`/builds/${n.id}/uninstall/confirm`), children: "Done" })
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
        p ? /* @__PURE__ */ e("li", { className: "cj-warn", children: "delete its source folder; this cannot be undone" }) : /* @__PURE__ */ e("li", { children: "keep its source folder and build report" })
      ] }),
      /* @__PURE__ */ a("label", { className: "cj-row", children: [
        /* @__PURE__ */ e("input", { type: "checkbox", checked: p, onChange: (d) => j(d.target.checked) }),
        "Also delete the source"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: c, onClick: () => g(`/builds/${n.id}/uninstall`, { deleteSource: p }), children: "Yes, remove it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: r, children: "Keep it" })
      ] })
    ] }),
    i && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error", children: [
      /* @__PURE__ */ e("p", { children: i.text }),
      i.commands && /* @__PURE__ */ e("pre", { children: i.commands.join(`
`) })
    ] })
  ] });
}
const Ne = {
  running: "Working",
  waiting_user: "Waiting for you",
  passed: "Passed",
  failed: "Failed",
  cancelled: "Cancelled",
  installed: "Installed"
};
function we({ builds: n, onOpen: t, refresh: r }) {
  const [s, l] = u(null), [p, j] = u(""), [c, h] = u(null);
  async function o() {
    if (s) {
      h(null);
      try {
        if (s.kind === "change") {
          const i = await v.post(`/builds/${s.build.id}/change`, { description: p });
          t(i.build.id);
        } else if (s.kind === "copy") {
          const i = await v.post(`/builds/${s.build.id}/copy`, { target: p });
          h(`Copied to ${i.copiedTo}`);
        }
        l(null), j(""), r();
      } catch (i) {
        h(i instanceof P ? i.message : "Something went wrong.");
      }
    }
  }
  const f = (i) => i.status === "passed" || i.status === "installed";
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-labelledby": "cj-past-builds", children: [
    /* @__PURE__ */ e("h2", { id: "cj-past-builds", children: /* @__PURE__ */ e(N, { name: "pastBuilds" }) }),
    n.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted", children: "Nothing built yet. Pick a starter idea or describe an app above." }) : /* @__PURE__ */ a("table", { children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("th", { children: "App" }),
        /* @__PURE__ */ e("th", { children: "Status" }),
        /* @__PURE__ */ e("th", { children: "Version" }),
        /* @__PURE__ */ e("th", { children: "Actions" })
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: n.map((i) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { children: i.appName ?? i.id }),
        /* @__PURE__ */ e("td", { children: i.status === "removed" ? /* @__PURE__ */ e(N, { name: "removed" }) : Ne[i.status] ?? i.status }),
        /* @__PURE__ */ e("td", { children: i.version ?? "" }),
        /* @__PURE__ */ a("td", { className: "cj-row", children: [
          /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => t(i.id), children: "Open" }),
          f(i) && /* @__PURE__ */ a(V, { children: [
            /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => {
              l({ kind: "change", build: i }), j("");
            }, children: "Change this app" }),
            /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => {
              l({ kind: "copy", build: i }), j("");
            }, children: "Copy source" })
          ] }),
          i.status !== "removed" && i.status !== "running" && i.appName && /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => l({ kind: "uninstall", build: i }), children: /* @__PURE__ */ e(N, { name: "uninstall" }) })
        ] })
      ] }, i.id)) })
    ] }),
    s && s.kind !== "uninstall" && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          "aria-label": s.kind === "change" ? "Describe the change" : "Folder to copy to",
          placeholder: s.kind === "change" ? "What should change?" : "/Users/you/Projects/my-app",
          value: p,
          onChange: (i) => j(i.target.value)
        }
      ),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !p.trim(), onClick: o, children: s.kind === "change" ? "Plan the change" : "Copy" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => l(null), children: "Close" })
    ] }),
    (s == null ? void 0 : s.kind) === "uninstall" && /* @__PURE__ */ e(
      ke,
      {
        build: s.build,
        installed: s.build.status === "installed",
        onClose: () => l(null),
        onDone: () => {
          l(null), r();
        }
      }
    ),
    c && /* @__PURE__ */ e("p", { role: "status", children: c })
  ] });
}
function Te() {
  return /* @__PURE__ */ e(
    oe,
    {
      renderBuild: (n, t) => /* @__PURE__ */ e(ye, { buildId: n, onChanged: t }, n),
      renderCrypt: (n, t, r) => /* @__PURE__ */ e(we, { builds: n, onOpen: t, refresh: r })
    }
  );
}
export {
  Te as default
};
