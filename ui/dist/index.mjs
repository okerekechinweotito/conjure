import { jsxs as a, jsx as e, Fragment as V } from "react/jsx-runtime";
import { useState as h, useCallback as K, useEffect as _, useRef as ee } from "react";
import { WandSparkles as ne, Ghost as G } from "lucide-react";
import { useTheme as ae, useNavigate as H } from "@kirocrew/app-sdk";
import { MarkdownRenderer as te } from "@kirocrew/app-sdk/ui";
const se = "/apps/conjure/api";
class P extends Error {
  constructor(t, c) {
    super(String(c.error ?? `HTTP ${t}`)), this.status = t, this.code = String(c.code ?? ""), this.body = c;
  }
}
async function W(n, t, c) {
  const s = await fetch(`${se}${t}`, {
    method: n,
    credentials: "same-origin",
    headers: c === void 0 ? {} : { "Content-Type": "application/json" },
    body: c === void 0 ? void 0 : JSON.stringify(c)
  }), l = await s.json().catch(() => ({}));
  if (!s.ok) throw new P(s.status, l);
  return l;
}
const v = {
  get: (n) => W("GET", n),
  post: (n, t = {}) => W("POST", n, t)
}, ce = {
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
}, F = [
  { id: "plan", themed: "Divine", plain: "Plan" },
  { id: "generate", themed: "Brew", plain: "Generate" },
  { id: "check", themed: "Taste", plain: "Check" },
  { id: "fix", themed: "Exorcise", plain: "Fix" },
  { id: "report", themed: "Omen", plain: "Report" },
  { id: "install", themed: "Summon", plain: "Install" }
];
function k(n) {
  const { themed: t, plain: c } = n.name ? ce[n.name] : { themed: n.themed, plain: n.plain }, s = n.as ?? "span";
  return /* @__PURE__ */ a(s, { className: "cj-label", title: c, children: [
    /* @__PURE__ */ e("span", { className: "cj-label-themed", children: t }),
    /* @__PURE__ */ a("span", { className: "cj-label-plain", children: [
      " (",
      c,
      ")"
    ] })
  ] });
}
function re({ value: n, onChange: t, onPlan: c, disabled: s, error: l }) {
  const p = F[0];
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-labelledby": "cj-description", children: [
    /* @__PURE__ */ e("label", { htmlFor: "cj-description-text", id: "cj-description", children: /* @__PURE__ */ e(k, { name: "description", as: "h2" }) }),
    /* @__PURE__ */ e(
      "textarea",
      {
        id: "cj-description-text",
        rows: 5,
        value: n,
        placeholder: "For example: every weekday at 7:00, an agent writes a digest of what ran overnight.",
        onChange: (g) => t(g.target.value)
      }
    ),
    l && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: l }),
    /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", onClick: c, disabled: s, children: [
      /* @__PURE__ */ e(ne, { size: 16, "aria-hidden": "true" }),
      /* @__PURE__ */ e(k, { themed: p.themed, plain: p.plain })
    ] }) })
  ] });
}
const ie = {
  "self-managed": "Conjure checks the files and the registration code, but cannot start your program. Start it yourself and confirm it appears in Apps → Library.",
  "client-install": "Conjure checks the install command for syntax errors, but cannot run it on your machine. Run the steps yourself.",
  "native-launcher": "Conjure checks the open command, but cannot build or open native programs. Click Open in Apps → Library yourself."
};
function le({ items: n, selected: t, onToggle: c }) {
  const s = n.filter((l) => t.includes(l.id));
  return /* @__PURE__ */ a("details", { className: "cj-panel", children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(k, { name: "advanced" }) }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "Advanced parts", children: n.map((l) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: t.includes(l.id), onChange: () => c(l.id) }),
      /* @__PURE__ */ e("strong", { children: l.label }),
      /* @__PURE__ */ e("span", { className: "cj-tag", children: "not fully checked" }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: l.reason })
    ] }, l.id)) }),
    s.length > 0 && /* @__PURE__ */ a("div", { role: "note", className: "cj-warn cj-stack", children: [
      /* @__PURE__ */ e("strong", { children: "Checks Conjure will skip, and what you must test yourself:" }),
      s.map((l) => /* @__PURE__ */ a("p", { children: [
        l.label,
        ": ",
        ie[l.id] ?? l.reason
      ] }, l.id))
    ] })
  ] });
}
function q(n, t) {
  var p, g;
  const c = Object.fromEntries(t.map((r) => [r.id, r])), s = [...new Set(n)], l = {};
  for (let r = 0; r < s.length; r++)
    for (const u of ((p = c[s[r]]) == null ? void 0 : p.needs) ?? [])
      s.includes(u) || (s.push(u), l[u] = `${c[s[r]].label} needs a ${((g = c[u]) == null ? void 0 : g.label.toLowerCase()) ?? u}`);
  return { ids: s, added: l };
}
const de = ["macos", "linux", "windows"];
function oe({ all: n, value: t, onChange: c, added: s }) {
  const l = n.filter((r) => r.level === "full"), p = n.filter((r) => r.level === "unchecked");
  function g(r) {
    const u = t.ingredients.includes(r) ? t.ingredients.filter((f) => f !== r) : [...t.ingredients, r], o = q(u, n);
    c({ ...t, ingredients: o.ids, letConjureDecide: !1 }, o.added);
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-labelledby": "cj-ingredients", children: [
    /* @__PURE__ */ e("h2", { id: "cj-ingredients", children: /* @__PURE__ */ e(k, { name: "ingredients" }) }),
    /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "checkbox",
          checked: t.letConjureDecide,
          onChange: (r) => c({ ...t, letConjureDecide: r.target.checked, ingredients: r.target.checked ? [] : t.ingredients }, {})
        }
      ),
      "Let Conjure decide which parts the app needs"
    ] }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "App parts", children: l.map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: t.ingredients.includes(r.id), onChange: () => g(r.id) }),
      /* @__PURE__ */ e("strong", { children: r.label }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: r.explain }),
      s[r.id] && /* @__PURE__ */ a("span", { className: "cj-ok", children: [
        "Added: ",
        s[r.id]
      ] })
    ] }, r.id)) }),
    /* @__PURE__ */ e(le, { items: p, selected: t.ingredients, onToggle: g }),
    /* @__PURE__ */ a("fieldset", { className: "cj-stack", children: [
      /* @__PURE__ */ e("legend", { children: "Options" }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Backend runtime", children: [
        "Backend runtime:",
        ["python", "node"].map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-runtime", checked: t.backendRuntime === r, onChange: () => c({ ...t, backendRuntime: r }, s) }),
          r === "python" ? "Python" : "Node"
        ] }, r))
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "group", "aria-label": "Supported systems", children: [
        "Runs on:",
        de.map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "checkbox",
              checked: t.os.includes(r),
              onChange: () => c({ ...t, os: t.os.includes(r) ? t.os.filter((u) => u !== r) : [...t.os, r] }, s)
            }
          ),
          r === "macos" ? "macOS" : r[0].toUpperCase() + r.slice(1)
        ] }, r))
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Lifecycle", children: [
        "Managed by:",
        ["gateway", "app"].map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-lifecycle", checked: t.lifecycle === r, onChange: () => c({ ...t, lifecycle: r }, s) }),
          r === "gateway" ? "Crew (recommended)" : "The app itself"
        ] }, r))
      ] })
    ] })
  ] });
}
function he({ spells: n, onPick: t }) {
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-labelledby": "cj-starters", children: [
    /* @__PURE__ */ e("h2", { id: "cj-starters", children: /* @__PURE__ */ e(k, { name: "starters" }) }),
    n.length === 0 && /* @__PURE__ */ e("p", { className: "cj-muted", children: "No starter ideas found." }),
    /* @__PURE__ */ e("ul", { className: "cj-stack", style: { listStyle: "none", padding: 0, margin: 0 }, children: n.map((c) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a("button", { className: "cj-secondary", style: { width: "100%", textAlign: "left" }, onClick: () => t(c), children: [
      /* @__PURE__ */ e("strong", { children: c.name }),
      c.showcase && /* @__PURE__ */ e("span", { className: "cj-tag", style: { marginLeft: 8 }, children: "showcase" }),
      /* @__PURE__ */ e("br", {}),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: c.summary })
    ] }) }, c.id)) })
  ] });
}
const ue = {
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
function J(n) {
  const t = typeof n == "string" ? n.toLowerCase() : "";
  return t === "light" || t.endsWith("-light") ? "light" : t === "dark" || t.endsWith("-dark") ? "dark" : (typeof document < "u" ? document.documentElement.dataset.mode : void 0) === "light" ? "light" : "dark";
}
function pe(n) {
  return Object.fromEntries(Object.entries(ue[J(n)]).map(([t, c]) => [`--cj-${t}`, c]));
}
const me = ".conjure{background:var(--cj-bg);color:var(--cj-text);min-height:100%;font-family:inherit;padding:24px;box-sizing:border-box}.conjure *{box-sizing:border-box}.conjure h1,.conjure h2,.conjure h3{color:var(--cj-text);margin:0 0 8px}.conjure .cj-label-plain{color:var(--cj-muted);font-weight:400;font-size:.85em}.conjure .cj-muted{color:var(--cj-muted)}.conjure .cj-panel{background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:12px;padding:16px}.conjure .cj-grid{display:grid;grid-template-columns:minmax(220px,1fr) 2fr;gap:16px}@media (max-width: 860px){.conjure .cj-grid{grid-template-columns:1fr}}.conjure .cj-stack{display:flex;flex-direction:column;gap:12px}.conjure .cj-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.conjure button.cj-primary{background:var(--cj-pumpkin);color:var(--cj-bg);border:0;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer}.conjure button.cj-primary:disabled{opacity:.6;cursor:not-allowed}.conjure button.cj-secondary{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:8px 12px;cursor:pointer}.conjure button:focus-visible,.conjure input:focus-visible,.conjure textarea:focus-visible,.conjure summary:focus-visible{outline:2px solid var(--cj-ghost);outline-offset:2px}.conjure textarea,.conjure input[type=text]{width:100%;background:var(--cj-bg);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:10px;font:inherit}.conjure .cj-tag{display:inline-block;border:1px solid var(--cj-bruise);color:var(--cj-bruise);border-radius:999px;padding:0 8px;font-size:.75em}.conjure .cj-warn{color:var(--cj-pumpkin)}.conjure .cj-ok{color:var(--cj-ghost)}.conjure .cj-error{color:var(--cj-danger)}.conjure .cj-stages{display:flex;gap:6px;flex-wrap:wrap;list-style:none;padding:0;margin:0}.conjure .cj-stage{border:1px solid var(--cj-border);border-radius:8px;padding:6px 10px;color:var(--cj-muted)}.conjure .cj-stage[data-state=done]{color:var(--cj-ghost);border-color:var(--cj-ghost)}.conjure .cj-stage[data-state=current]{color:var(--cj-pumpkin);border-color:var(--cj-pumpkin);font-weight:700}.conjure .cj-stage[data-state=failed]{color:var(--cj-danger);border-color:var(--cj-danger)}.conjure table{width:100%;border-collapse:collapse}.conjure th,.conjure td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--cj-border)}.conjure .cj-with-icon{display:inline-flex;align-items:center;gap:8px}.conjure .cj-ghost{display:inline-flex;vertical-align:middle;color:var(--cj-ghost)}.conjure .cj-ghost[data-running=true]{animation:cj-float 1.4s ease-in-out infinite}@keyframes cj-float{0%,to{transform:translateY(0)}50%{transform:translateY(-3px)}}@media (prefers-reduced-motion: reduce){.conjure .cj-ghost[data-running=true]{animation:none}}", L = { ingredients: [], backendRuntime: "python", os: ["macos", "linux"], lifecycle: "gateway", letConjureDecide: !1 };
function ge({ renderBuild: n, renderCrypt: t }) {
  var Y;
  const c = J((Y = ae()) == null ? void 0 : Y.mode), [s, l] = h([]), [p, g] = h([]), [r, u] = h(null), [o, f] = h([]), [i, y] = h(L), [j, d] = h({}), [N, m] = h(""), [T, C] = h(null), [D, B] = h(null), [$, E] = h(null), [A, x] = h(!1), [S, M] = h(!1), R = K(async () => {
    const w = (await v.get("/builds")).builds ?? [];
    f(w);
    const I = w.find((O) => O.status === "running" || O.status === "waiting_user");
    B((O) => O ?? (I == null ? void 0 : I.id) ?? null);
  }, []);
  _(() => {
    v.get("/ingredients").then((b) => l(b.ingredients ?? [])).catch(() => E("Could not load the app parts.")), v.get("/spells").then((b) => g(b.spells ?? [])).catch(() => {
    }), v.get("/docs/status").then(u).catch(() => {
    }), R().catch(() => {
    });
  }, [R]);
  function Q(b) {
    const w = q(b.ingredients, s);
    m(b.description), y({
      ...L,
      ingredients: w.ids,
      backendRuntime: b.options.backendRuntime ?? "python",
      os: b.options.os ?? L.os
    }), d(w.added), C(b.id), E(null);
  }
  async function X() {
    E(null), M(!0);
    try {
      const b = await v.post("/builds", { description: N, selections: i, spellId: T });
      B(b.build.id), await R();
    } catch (b) {
      if (b instanceof P && b.code === "busy") {
        const w = b.body.running;
        E(`The cauldron is busy with ${(w == null ? void 0 : w.appName) || (w == null ? void 0 : w.id) || "another build"}. Wait for it, or cancel it first.`);
      } else
        E(b instanceof Error ? b.message : "Could not start the build.");
    } finally {
      M(!1);
    }
  }
  async function Z() {
    x(!0);
    try {
      await v.post("/docs/sync"), u(await v.get("/docs/status"));
    } finally {
      x(!1);
    }
  }
  return /* @__PURE__ */ a("div", { className: "conjure", "data-mode": c, style: pe(c), children: [
    /* @__PURE__ */ e("style", { children: me }),
    /* @__PURE__ */ a("header", { className: "cj-row", style: { justifyContent: "space-between", marginBottom: 16 }, children: [
      /* @__PURE__ */ a("h1", { children: [
        /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": o.some((b) => b.status === "running"), "aria-hidden": "true", children: /* @__PURE__ */ e(G, { size: 26 }) }),
        " ",
        /* @__PURE__ */ e(k, { name: "builder" })
      ] }),
      (r == null ? void 0 : r.stale) && /* @__PURE__ */ a("div", { role: "status", className: "cj-row cj-warn", children: [
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ e(k, { name: "docs" }),
          " are over ",
          r.staleDays,
          " days old."
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: Z, disabled: A, children: A ? "Syncing…" : "Sync docs" })
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "cj-grid", children: [
      /* @__PURE__ */ e(he, { spells: p, onPick: Q }),
      /* @__PURE__ */ a("div", { className: "cj-stack", children: [
        /* @__PURE__ */ e(
          oe,
          {
            all: s,
            value: i,
            added: j,
            onChange: (b, w) => {
              y(b), d(w);
            }
          }
        ),
        /* @__PURE__ */ e(re, { value: N, onChange: m, onPlan: X, disabled: S, error: $ })
      ] })
    ] }),
    D && n && /* @__PURE__ */ e("div", { style: { marginTop: 16 }, children: n(D, () => R()) }),
    t && /* @__PURE__ */ e("div", { style: { marginTop: 16 }, children: t(o, B, () => R()) })
  ] });
}
function je({ buildId: n, slotKey: t, canReply: c, questions: s, onReply: l, version: p }) {
  const [g, r] = h([]), [u, o] = h(""), [f, i] = h(!1);
  _(() => {
    v.get(`/builds/${n}/messages?limit=30`).then((j) => r(j.messages ?? [])).catch(() => r([]));
  }, [n, p]);
  async function y() {
    i(!0);
    try {
      await l(u), o("");
    } finally {
      i(!1);
    }
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Chat with the build agent", children: [
    /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
      /* @__PURE__ */ e("strong", { children: "Conversation" }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: /* @__PURE__ */ e("a", { href: `/chat?sid=${encodeURIComponent(t)}`, children: "Open the full chat" }) })
    ] }),
    s && s.length > 0 && /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "Questions", children: s.map((j, d) => /* @__PURE__ */ a("p", { children: [
      /* @__PURE__ */ e("strong", { children: j.question }),
      /* @__PURE__ */ e("br", {}),
      /* @__PURE__ */ a("span", { className: "cj-muted", children: [
        "Recommended: ",
        j.recommended
      ] })
    ] }, d)) }),
    /* @__PURE__ */ e("ul", { className: "cj-stack", style: { listStyle: "none", padding: 0, margin: 0, maxHeight: 240, overflowY: "auto" }, children: g.slice(-10).map((j, d) => /* @__PURE__ */ e("li", { className: j.role === "user" ? "cj-muted" : void 0, children: (j.content ?? j.text ?? "").slice(0, 600) }, d)) }),
    c && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Reply", value: u, onChange: (j) => o(j.target.value), placeholder: "Answer the questions" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: y, disabled: !u.trim() || f, children: "Send" })
    ] })
  ] });
}
function fe({ findings: n, round: t }) {
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Check findings", children: [
    /* @__PURE__ */ a("h3", { children: [
      /* @__PURE__ */ e(k, { name: "checker" }),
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
      /* @__PURE__ */ e("tbody", { children: n.map((c, s) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { className: c.severity === "error" ? "cj-error" : "cj-warn", children: c.rule }),
        /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("code", { children: c.path }) }),
        /* @__PURE__ */ e("td", { children: c.message })
      ] }, s)) })
    ] })
  ] });
}
const z = F[5];
function be({ build: n, permissions: t, pageRoute: c, onChanged: s }) {
  const l = H(), [p, g] = h(!1), [r, u] = h(!1), [o, f] = h(!1), [i, y] = h(null), [j, d] = h(null), [N, m] = h(!1), [T, C] = h(!1);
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
    /* @__PURE__ */ e("h3", { children: /* @__PURE__ */ e(k, { themed: z.themed, plain: z.plain }) }),
    D ? /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("span", { className: "cj-ok", children: "Installed and enabled." }),
      c && /* @__PURE__ */ e("button", { className: "cj-primary", onClick: () => l(c), children: "Open app" })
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
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: N, onClick: () => $(`/builds/${n.id}/${i.verb}/confirm`), children: "Done" })
    ] }) : r ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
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
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: N, onClick: () => $(`/builds/${n.id}/install`, { replaceExisting: !0 }), children: "Yes, replace it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => {
          f(!1), u(!0);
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
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: N || p, onClick: () => {
          g(!0), $(`/builds/${n.id}/install`);
        }, children: "Yes, install it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => u(!0), children: "Not now" })
      ] })
    ] }),
    j && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error cj-stack", children: [
      /* @__PURE__ */ e("p", { children: j.text }),
      j.commands && /* @__PURE__ */ e("pre", { children: j.commands.join(`
`) })
    ] })
  ] });
}
const ye = { build: "cj-ok", unchecked: "cj-warn", "not built": "cj-error" };
function ke({ plan: n, onApprove: t, onAskChanges: c, nameClash: s, busy: l }) {
  const [p, g] = h(""), [r, u] = h("");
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
        /* @__PURE__ */ e("td", { className: ye[o.label], children: o.label }),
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
        /* @__PURE__ */ e("input", { type: "text", "aria-label": "New app name", value: r, onChange: (o) => u(o.target.value), placeholder: "new-app-name" }),
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !r || l, onClick: () => t({ rename: r }), children: "Use this name" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: l, onClick: () => t({ asNewVersion: !0 }), children: "Make a new version" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-primary", disabled: l, onClick: () => t(), children: "Approve plan" }) }),
    /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Ask for plan changes", value: p, onChange: (o) => g(o.target.value), placeholder: "Ask for changes to the plan" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: !p.trim() || l, onClick: () => {
        c(p), g("");
      }, children: "Ask for changes" })
    ] })
  ] });
}
function Ne({ report: n }) {
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Build report", children: [
    /* @__PURE__ */ e("h3", { children: /* @__PURE__ */ e(k, { name: "report" }) }),
    /* @__PURE__ */ e(te, { content: n })
  ] });
}
function U(n, t) {
  const c = F.findIndex((s) => s.id === n.stage);
  return t < c ? "done" : t > c ? "todo" : n.status === "failed" || n.status === "cancelled" ? "failed" : n.status === "installed" || n.status === "passed" && n.stage === "report" ? "done" : "current";
}
function we({ build: n }) {
  const t = n.status === "running";
  return /* @__PURE__ */ a("div", { className: "cj-row", "aria-label": "Build stages", children: [
    /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": t, "aria-hidden": "true", children: /* @__PURE__ */ e(G, { size: 22 }) }),
    /* @__PURE__ */ e("ol", { className: "cj-stages", children: F.map((c, s) => /* @__PURE__ */ e("li", { className: "cj-stage", "data-state": U(n, s), "aria-current": U(n, s) === "current" ? "step" : void 0, children: /* @__PURE__ */ e(k, { themed: c.themed, plain: c.plain }) }, c.id)) }),
    n.stage === "fix" && /* @__PURE__ */ a("span", { className: "cj-warn", children: [
      "Fix round ",
      n.fixRound,
      " of 3"
    ] })
  ] });
}
const ve = 2e3;
function Ce({ buildId: n, onChanged: t, pollMs: c = ve }) {
  const [s, l] = h(null), [p, g] = h(null), [r, u] = h(null), [o, f] = h(!1), i = ee(null), y = K(async () => {
    const m = await v.get(`/builds/${n}`);
    return l(m), m;
  }, [n]);
  _(() => {
    let m = !0;
    async function T() {
      try {
        const C = await y();
        m && C.build.status === "running" ? i.current = setTimeout(T, c) : m && t();
      } catch {
        m && g("Could not load this build.");
      }
    }
    return T(), () => {
      m = !1, i.current && clearTimeout(i.current);
    };
  }, [y, c, t]);
  async function j(m, T = {}) {
    f(!0), g(null);
    try {
      await v.post(m, T), u(null), (await y()).build.status === "running" && (i.current = setTimeout(function D() {
        y().then((B) => {
          B.build.status === "running" ? i.current = setTimeout(D, c) : t();
        });
      }, c));
    } catch (C) {
      C instanceof P && C.code === "name_exists" ? u({ choices: C.body.choices ?? [] }) : g(C instanceof Error ? C.message : "Something went wrong.");
    } finally {
      f(!1);
    }
  }
  if (!s) return /* @__PURE__ */ e("section", { className: "cj-panel", children: p ?? "Loading the build…" });
  const d = s.build, N = d.stage === "plan" && d.status === "waiting_user";
  return /* @__PURE__ */ a("div", { className: "cj-stack", "aria-label": "Current build", children: [
    /* @__PURE__ */ a("div", { className: "cj-panel cj-stack", children: [
      /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
        /* @__PURE__ */ e("strong", { children: d.appName ?? "New app" }),
        /* @__PURE__ */ a("div", { className: "cj-row", children: [
          (d.status === "running" || d.status === "waiting_user") && /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: o, onClick: () => j(`/builds/${d.id}/cancel`), children: "Cancel build" }),
          d.status === "failed" && (d.failure ?? "").includes("did not finish") && /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: o, onClick: () => j(`/builds/${d.id}/retry`), children: "Try again" })
        ] })
      ] }),
      /* @__PURE__ */ e(we, { build: d }),
      d.failure && /* @__PURE__ */ a("p", { className: "cj-error", children: [
        "Stopped: ",
        d.failure
      ] }),
      d.status === "cancelled" && /* @__PURE__ */ e("p", { className: "cj-muted", children: "Cancelled. Files were kept; nothing was installed." }),
      p && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: p })
    ] }),
    N && d.plan && /* @__PURE__ */ e(
      ke,
      {
        plan: d.plan,
        busy: o,
        nameClash: r,
        onApprove: (m) => j(`/builds/${d.id}/approve`, m ?? {}),
        onAskChanges: (m) => j(`/builds/${d.id}/messages`, { text: m })
      }
    ),
    N && d.planErrors && d.planErrors.length > 0 && /* @__PURE__ */ a("section", { className: "cj-panel cj-error", children: [
      "The plan did not match the schema: ",
      d.planErrors.join("; ")
    ] }),
    /* @__PURE__ */ e(
      je,
      {
        buildId: d.id,
        slotKey: d.slotKey,
        version: d.updatedAt,
        canReply: N,
        questions: d.questions,
        onReply: (m) => j(`/builds/${d.id}/messages`, { text: m })
      }
    ),
    s.findings && /* @__PURE__ */ e(fe, { findings: s.findings.findings, round: s.findings.round }),
    s.report && /* @__PURE__ */ e(Ne, { report: s.report }),
    (d.status === "passed" || d.status === "installed") && d.stage !== "plan" && /* @__PURE__ */ e(be, { build: d, permissions: s.permissions ?? {}, pageRoute: s.pageRoute, onChanged: () => {
      y(), t();
    } })
  ] });
}
function xe({ build: n, installed: t, onClose: c, onDone: s }) {
  const l = H(), [p, g] = h(!1), [r, u] = h(!1), [o, f] = h(null), [i, y] = h(null);
  async function j(d, N = {}) {
    u(!0), y(null);
    try {
      const m = await v.post(d, N);
      m.handOff ? f(m.handOff) : s();
    } catch (m) {
      y(m instanceof P ? { text: m.message, commands: m.body.commands } : { text: "Something went wrong." });
    } finally {
      u(!1);
    }
  }
  return /* @__PURE__ */ a("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "cj-uninstall-title", className: "cj-panel cj-stack", children: [
    /* @__PURE__ */ a("h3", { id: "cj-uninstall-title", children: [
      /* @__PURE__ */ e(k, { name: "uninstall" }),
      " ",
      n.appName,
      "?"
    ] }),
    o ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "Crew lets only you, the owner, uninstall apps. Do this, then press Done:" }),
      /* @__PURE__ */ e("ol", { children: o.steps.map((d, N) => /* @__PURE__ */ e("li", { children: d }, N)) }),
      /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => l("/apps/library"), children: "Open Apps → Library" }) }),
      /* @__PURE__ */ e("pre", { children: o.commands.join(`
`) }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: r, onClick: () => j(`/builds/${n.id}/uninstall/confirm`), children: "Done" })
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
        /* @__PURE__ */ e("input", { type: "checkbox", checked: p, onChange: (d) => g(d.target.checked) }),
        "Also delete the source"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: r, onClick: () => j(`/builds/${n.id}/uninstall`, { deleteSource: p }), children: "Yes, remove it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: c, children: "Keep it" })
      ] })
    ] }),
    i && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error", children: [
      /* @__PURE__ */ e("p", { children: i.text }),
      i.commands && /* @__PURE__ */ e("pre", { children: i.commands.join(`
`) })
    ] })
  ] });
}
const Se = {
  running: "Working",
  waiting_user: "Waiting for you",
  passed: "Passed",
  failed: "Failed",
  cancelled: "Cancelled",
  installed: "Installed"
};
function Te({ builds: n, onOpen: t, refresh: c }) {
  const [s, l] = h(null), [p, g] = h(""), [r, u] = h(null);
  async function o() {
    if (s) {
      u(null);
      try {
        if (s.kind === "change") {
          const i = await v.post(`/builds/${s.build.id}/change`, { description: p });
          t(i.build.id);
        } else if (s.kind === "copy") {
          const i = await v.post(`/builds/${s.build.id}/copy`, { target: p });
          u(`Copied to ${i.copiedTo}`);
        }
        l(null), g(""), c();
      } catch (i) {
        u(i instanceof P ? i.message : "Something went wrong.");
      }
    }
  }
  const f = (i) => i.status === "passed" || i.status === "installed";
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-labelledby": "cj-past-builds", children: [
    /* @__PURE__ */ e("h2", { id: "cj-past-builds", children: /* @__PURE__ */ e(k, { name: "pastBuilds" }) }),
    n.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted", children: "Nothing built yet. Pick a starter idea or describe an app above." }) : /* @__PURE__ */ a("table", { children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("th", { children: "App" }),
        /* @__PURE__ */ e("th", { children: "Status" }),
        /* @__PURE__ */ e("th", { children: "Version" }),
        /* @__PURE__ */ e("th", { children: "Actions" })
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: n.map((i) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { children: i.appName ?? i.id }),
        /* @__PURE__ */ e("td", { children: i.status === "removed" ? /* @__PURE__ */ e(k, { name: "removed" }) : Se[i.status] ?? i.status }),
        /* @__PURE__ */ e("td", { children: i.version ?? "" }),
        /* @__PURE__ */ a("td", { className: "cj-row", children: [
          /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => t(i.id), children: "Open" }),
          f(i) && /* @__PURE__ */ a(V, { children: [
            /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => {
              l({ kind: "change", build: i }), g("");
            }, children: "Change this app" }),
            /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => {
              l({ kind: "copy", build: i }), g("");
            }, children: "Copy source" })
          ] }),
          i.status !== "removed" && i.status !== "running" && i.appName && /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => l({ kind: "uninstall", build: i }), children: /* @__PURE__ */ e(k, { name: "uninstall" }) })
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
          onChange: (i) => g(i.target.value)
        }
      ),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !p.trim(), onClick: o, children: s.kind === "change" ? "Plan the change" : "Copy" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => l(null), children: "Close" })
    ] }),
    (s == null ? void 0 : s.kind) === "uninstall" && /* @__PURE__ */ e(
      xe,
      {
        build: s.build,
        installed: s.build.status === "installed",
        onClose: () => l(null),
        onDone: () => {
          l(null), c();
        }
      }
    ),
    r && /* @__PURE__ */ e("p", { role: "status", children: r })
  ] });
}
function $e() {
  return /* @__PURE__ */ e(
    ge,
    {
      renderBuild: (n, t) => /* @__PURE__ */ e(Ce, { buildId: n, onChanged: t }, n),
      renderCrypt: (n, t, c) => /* @__PURE__ */ e(Te, { builds: n, onOpen: t, refresh: c })
    }
  );
}
export {
  $e as default
};
