import { jsxs as a, jsx as e, Fragment as D } from "react/jsx-runtime";
import { useState as h, useCallback as K, useEffect as O, useRef as J, Fragment as ce } from "react";
import { WandSparkles as re, Ghost as X, Plus as te, MessageSquare as ie, CircleCheck as se, CircleX as le, TriangleAlert as oe, Pause as de, Eye as ue, LoaderCircle as W, ChevronRight as he, Pencil as pe, Copy as me, Trash2 as je } from "lucide-react";
import { useTheme as ge, useNavigate as M, ChatEmbed as U } from "@kirocrew/app-sdk";
import { MarkdownRenderer as fe } from "@kirocrew/app-sdk/ui";
const be = "/apps/conjure/api";
class F extends Error {
  constructor(c, t) {
    super(String(t.error ?? `HTTP ${c}`)), this.status = c, this.code = String(t.code ?? ""), this.body = t;
  }
}
async function Y(n, c, t) {
  const i = await fetch(`${be}${c}`, {
    method: n,
    credentials: "same-origin",
    headers: t === void 0 ? {} : { "Content-Type": "application/json" },
    body: t === void 0 ? void 0 : JSON.stringify(t)
  }), s = await i.json().catch(() => ({}));
  if (!i.ok) throw new F(i.status, s);
  return s;
}
const T = {
  get: (n) => Y("GET", n),
  post: (n, c = {}) => Y("POST", n, c)
}, z = {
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
}, R = [
  { id: "plan", themed: "Divine", plain: "Plan" },
  { id: "generate", themed: "Brew", plain: "Generate" },
  { id: "check", themed: "Taste", plain: "Check" },
  { id: "fix", themed: "Exorcise", plain: "Fix" },
  { id: "report", themed: "Omen", plain: "Report" },
  { id: "install", themed: "Summon", plain: "Install" }
];
function k(n) {
  const { themed: c, plain: t } = n.name ? z[n.name] : { themed: n.themed, plain: n.plain }, i = n.as ?? "span";
  return /* @__PURE__ */ a(i, { className: "cj-label", title: t, children: [
    /* @__PURE__ */ e("span", { className: "cj-label-themed", children: c }),
    /* @__PURE__ */ a("span", { className: "cj-label-plain", children: [
      " (",
      t,
      ")"
    ] })
  ] });
}
function ye({ value: n, onChange: c, onPlan: t, disabled: i, error: s, children: d }) {
  const p = R[0];
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-labelledby": "cj-description", children: [
    /* @__PURE__ */ e("label", { htmlFor: "cj-description-text", id: "cj-description", children: /* @__PURE__ */ e(k, { name: "description", as: "h2" }) }),
    /* @__PURE__ */ e(
      "textarea",
      {
        id: "cj-description-text",
        rows: 4,
        value: n,
        placeholder: "For example: every weekday at 7:00, an agent writes a digest of what ran overnight.",
        onChange: (r) => c(r.target.value)
      }
    ),
    d,
    s && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: s }),
    /* @__PURE__ */ e("div", { className: "cj-row", style: { justifyContent: "flex-end" }, children: /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", onClick: t, disabled: i, children: [
      /* @__PURE__ */ e(re, { size: 16, "aria-hidden": "true" }),
      /* @__PURE__ */ e(k, { themed: p.themed, plain: p.plain })
    ] }) })
  ] });
}
const xe = {
  "self-managed": "Conjure checks the files and the registration code, but cannot start your program. Start it yourself and confirm it appears in Apps → Library.",
  "client-install": "Conjure checks the install command for syntax errors, but cannot run it on your machine. Run the steps yourself.",
  "native-launcher": "Conjure checks the open command, but cannot build or open native programs. Click Open in Apps → Library yourself."
};
function we({ items: n, selected: c, onToggle: t }) {
  const i = n.filter((s) => c.includes(s.id));
  return /* @__PURE__ */ a("details", { className: "cj-panel", children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(k, { name: "advanced" }) }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "Advanced parts", children: n.map((s) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: c.includes(s.id), onChange: () => t(s.id) }),
      /* @__PURE__ */ e("strong", { children: s.label }),
      /* @__PURE__ */ e("span", { className: "cj-tag", children: "not fully checked" }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: s.reason })
    ] }, s.id)) }),
    i.length > 0 && /* @__PURE__ */ a("div", { role: "note", className: "cj-warn cj-stack", children: [
      /* @__PURE__ */ e("strong", { children: "Checks Conjure will skip, and what you must test yourself:" }),
      i.map((s) => /* @__PURE__ */ a("p", { children: [
        s.label,
        ": ",
        xe[s.id] ?? s.reason
      ] }, s.id))
    ] })
  ] });
}
function Ne(n, c) {
  var d, p;
  const t = Object.fromEntries(c.map((r) => [r.id, r])), i = [...new Set(n)], s = {};
  for (let r = 0; r < i.length; r++)
    for (const m of ((d = t[i[r]]) == null ? void 0 : d.needs) ?? [])
      i.includes(m) || (i.push(m), s[m] = `${t[i[r]].label} needs a ${((p = t[m]) == null ? void 0 : p.label.toLowerCase()) ?? m}`);
  return { ids: i, added: s };
}
const ke = ["macos", "linux", "windows"];
function ve({ all: n, value: c, onChange: t, added: i }) {
  const s = n.filter((r) => r.level === "full"), d = n.filter((r) => r.level === "unchecked");
  function p(r) {
    const m = c.ingredients.includes(r) ? c.ingredients.filter((g) => g !== r) : [...c.ingredients, r], l = Ne(m, n);
    t({ ...c, ingredients: l.ids, letConjureDecide: !1 }, l.added);
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-labelledby": "cj-ingredients", children: [
    /* @__PURE__ */ e("h2", { id: "cj-ingredients", children: /* @__PURE__ */ e(k, { name: "ingredients" }) }),
    /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "checkbox",
          checked: c.letConjureDecide,
          onChange: (r) => t({ ...c, letConjureDecide: r.target.checked, ingredients: r.target.checked ? [] : c.ingredients }, {})
        }
      ),
      "Let Conjure decide which parts the app needs"
    ] }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "App parts", children: s.map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: c.ingredients.includes(r.id), onChange: () => p(r.id) }),
      /* @__PURE__ */ e("strong", { children: r.label }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: r.explain }),
      i[r.id] && /* @__PURE__ */ a("span", { className: "cj-ok", children: [
        "Added: ",
        i[r.id]
      ] })
    ] }, r.id)) }),
    /* @__PURE__ */ e(we, { items: d, selected: c.ingredients, onToggle: p }),
    /* @__PURE__ */ a("fieldset", { className: "cj-stack", children: [
      /* @__PURE__ */ e("legend", { children: "Options" }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Backend runtime", children: [
        "Backend runtime:",
        ["python", "node"].map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-runtime", checked: c.backendRuntime === r, onChange: () => t({ ...c, backendRuntime: r }, i) }),
          r === "python" ? "Python" : "Node"
        ] }, r))
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "group", "aria-label": "Supported systems", children: [
        "Runs on:",
        ke.map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "checkbox",
              checked: c.os.includes(r),
              onChange: () => t({ ...c, os: c.os.includes(r) ? c.os.filter((m) => m !== r) : [...c.os, r] }, i)
            }
          ),
          r === "macos" ? "macOS" : r[0].toUpperCase() + r.slice(1)
        ] }, r))
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Lifecycle", children: [
        "Managed by:",
        ["gateway", "app"].map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-lifecycle", checked: c.lifecycle === r, onChange: () => t({ ...c, lifecycle: r }, i) }),
          r === "gateway" ? "Crew (recommended)" : "The app itself"
        ] }, r))
      ] })
    ] })
  ] });
}
const Ce = {
  dark: {
    bg: "#0F0D12",
    // night
    surface: "#1C1822",
    text: "#F3EDE4",
    // bone
    muted: "#B9AFC2",
    accent: "#3A834A",
    // Kiro emerald, filled buttons
    accentText: "#5DBB6F",
    // the same green as text on the dark page
    onAccent: "#FFFFFF",
    // text on filled buttons
    warn: "#F5C451",
    // amber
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
    accent: "#3A834A",
    accentText: "#2A6236",
    onAccent: "#FFFFFF",
    warn: "#6E4B00",
    ghost: "#1B6E44",
    bruise: "#5B2E9E",
    danger: "#A11A1A",
    border: "#B8A88C"
  }
};
function Q(n) {
  const c = typeof n == "string" ? n.toLowerCase() : "";
  return c === "light" || c.endsWith("-light") ? "light" : c === "dark" || c.endsWith("-dark") ? "dark" : (typeof document < "u" ? document.documentElement.dataset.mode : void 0) === "light" ? "light" : "dark";
}
function Te(n) {
  return Object.fromEntries(Object.entries(Ce[Q(n)]).map(([c, t]) => [`--cj-${c}`, t]));
}
const Se = ".conjure{background:var(--cj-bg);color:var(--cj-text);height:100%;min-height:520px;font-family:inherit;padding:16px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px}.conjure .cj-header{justify-content:space-between;flex:none}.conjure .cj-header h1{margin:0;font-size:1.25em}.conjure .cj-shell{flex:1;min-height:0;display:grid;grid-template-columns:220px minmax(0,1fr) minmax(420px,540px);gap:12px}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{min-height:0;overflow-y:auto}.conjure .cj-chat{display:flex;flex-direction:column;gap:10px}.conjure .cj-messages{flex:1;min-height:0;overflow-y:auto;list-style:none;padding:0;margin:0}.conjure .cj-chat{padding:10px;overflow:hidden}.conjure .cj-embed{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}.conjure .cj-embed>*{flex:1;min-height:0}.conjure .cj-questions{display:flex;flex-direction:column;gap:8px;padding:8px 4px}.conjure .cj-question{display:flex;flex-direction:column;align-items:flex-start;gap:4px}.conjure .cj-bubble{border:1px solid var(--cj-border);border-radius:10px;padding:8px 10px;white-space:pre-wrap}.conjure .cj-bubble-user{align-self:flex-end;background:var(--cj-bg);color:var(--cj-muted)}.conjure button.cj-primary.cj-small{padding:5px 10px}@media (max-width: 900px){.conjure{height:auto}.conjure .cj-shell{grid-template-columns:1fr}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{overflow:visible}}.conjure .cj-small{font-size:.85em}.conjure .cj-tight{gap:6px}.conjure h2.cj-small{margin:4px 0 0}.conjure .cj-chips,.conjure .cj-builds{list-style:none;padding:0;margin:0;display:flex;gap:6px}.conjure .cj-chips{flex-wrap:wrap}.conjure .cj-builds{flex-direction:column}.conjure button.cj-chip{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:999px;padding:4px 10px;font:inherit;font-size:.85em;cursor:pointer}.conjure button.cj-chip[aria-pressed=true]{border-color:var(--cj-ghost);color:var(--cj-ghost)}.conjure button.cj-build{width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;background:transparent;color:var(--cj-text);border:1px solid transparent;border-radius:8px;padding:6px 8px;font:inherit;cursor:pointer}.conjure button.cj-build:hover{border-color:var(--cj-border)}.conjure button.cj-build[aria-current=true]{background:var(--cj-surface);border-color:var(--cj-border)}.conjure .cj-card{display:flex;align-items:center;gap:4px;border:1px solid var(--cj-border);border-radius:8px;padding-right:4px}.conjure .cj-card[data-selected=true]{background:var(--cj-surface);border-color:var(--cj-accentText)}.conjure .cj-card button.cj-build{flex:1;min-width:0;border:0;background:transparent}.conjure .cj-icons{display:flex;gap:2px;flex:none}.conjure button.cj-icon{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;background:transparent;color:var(--cj-muted);border:1px solid transparent;border-radius:6px;cursor:pointer}.conjure button.cj-icon:hover{color:var(--cj-text);border-color:var(--cj-border)}.conjure button.cj-icon.cj-error{color:var(--cj-danger)}.conjure button.cj-link{background:none;border:0;padding:0;color:var(--cj-ghost);font:inherit;cursor:pointer;text-decoration:underline}.conjure button.cj-link.cj-error{color:var(--cj-danger)}.conjure button.cj-chip:focus-visible,.conjure button.cj-build:focus-visible,.conjure button.cj-link:focus-visible{outline:2px solid var(--cj-ghost);outline-offset:2px}.conjure *{box-sizing:border-box}.conjure h1,.conjure h2,.conjure h3{color:var(--cj-text);margin:0 0 8px}.conjure .cj-label-plain{color:var(--cj-muted);font-weight:400;font-size:.85em}.conjure .cj-muted{color:var(--cj-muted)}.conjure .cj-panel{background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:12px;padding:16px}.conjure .cj-stack{display:flex;flex-direction:column;gap:12px}.conjure .cj-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.conjure button.cj-primary{background:var(--cj-accent);color:var(--cj-onAccent);border:0;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer}.conjure button.cj-primary:disabled{opacity:.6;cursor:not-allowed}.conjure button.cj-primary .cj-label-plain{color:var(--cj-onAccent)}.conjure button.cj-secondary{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:8px 12px;cursor:pointer}.conjure button:focus-visible,.conjure input:focus-visible,.conjure textarea:focus-visible,.conjure summary:focus-visible{outline:2px solid var(--cj-ghost);outline-offset:2px}.conjure textarea,.conjure input[type=text]{width:100%;background:var(--cj-bg);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:10px;font:inherit}.conjure .cj-tag{display:inline-block;border:1px solid var(--cj-bruise);color:var(--cj-bruise);border-radius:999px;padding:0 8px;font-size:.75em}.conjure .cj-warn{color:var(--cj-warn)}.conjure .cj-ok{color:var(--cj-ghost)}.conjure .cj-error{color:var(--cj-danger)}.conjure .cj-stages{display:flex;gap:4px;align-items:center;flex-wrap:wrap;list-style:none;padding:0;margin:0}.conjure .cj-stage{border:1px solid var(--cj-border);border-radius:8px;padding:6px 10px;color:var(--cj-muted)}.conjure .cj-stage[data-state=done]{color:var(--cj-accentText);border-color:var(--cj-accentText)}.conjure .cj-stage[data-state=current]{color:var(--cj-onAccent);background:var(--cj-accent);border-color:var(--cj-accent);font-weight:700}.conjure .cj-stage[data-state=failed]{color:var(--cj-danger);border-color:var(--cj-danger)}.conjure .cj-arrow{display:inline-flex;list-style:none;color:var(--cj-muted)}.conjure .cj-stage[data-state=current] .cj-label-plain{color:var(--cj-onAccent)}.conjure .cj-arrow[data-state=reached],.conjure .cj-arrow[data-state=working]{color:var(--cj-accentText)}.conjure .cj-spin{animation:cj-spin 1s linear infinite}.conjure table{width:100%;border-collapse:collapse}.conjure th,.conjure td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--cj-border)}.conjure .cj-with-icon{display:inline-flex;align-items:center;gap:8px}.conjure .cj-ghost{display:inline-flex;vertical-align:middle;color:var(--cj-ghost)}.conjure .cj-ghost[data-running=true]{animation:cj-float 1.4s ease-in-out infinite}@keyframes cj-float{0%,100% {transform: translateY(0);} 50% {transform: translateY(-3px);} @keyframes cj-spin {to {transform: rotate(360deg);}}}@media (prefers-reduced-motion: reduce){.conjure .cj-ghost[data-running=true],.conjure .cj-spin{animation:none}}.conjure .cj-pass{color:var(--cj-accentText)}.conjure .cj-rules{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:6px}.conjure .cj-rule{display:grid;grid-template-columns:18px 76px 1fr;gap:6px;align-items:start}.conjure .cj-rule>.cj-small{grid-column:3}", Ae = { ingredients: [], backendRuntime: "python", os: ["macos", "linux", "windows"], lifecycle: "gateway", letConjureDecide: !0 };
function Be(n, c) {
  return n.letConjureDecide || n.ingredients.length === 0 ? "Conjure decides" : n.ingredients.map((t) => {
    var i;
    return ((i = c.find((s) => s.id === t)) == null ? void 0 : i.label) ?? t;
  }).join(", ");
}
function Ee({ renderBuild: n, renderCrypt: c }) {
  var _;
  const t = Q((_ = ge()) == null ? void 0 : _.mode), [i, s] = h([]), [d, p] = h(null), [r, m] = h([]), [l, g] = h(Ae), [j, o] = h({}), [f, u] = h(""), [x, w] = h(null), [E, b] = h(!1), [A, N] = h(null), [B, $] = h(!1), [P, S] = h(!1), C = K(async () => {
    const v = (await T.get("/builds")).builds ?? [];
    return m(v), v;
  }, []);
  O(() => {
    T.get("/ingredients").then((y) => s(y.ingredients ?? [])).catch(() => N("Could not load the app parts.")), T.get("/docs/status").then(p).catch(() => {
    }), C().then((y) => {
      const v = y.find((L) => L.status === "running" || L.status === "waiting_user");
      v && w((L) => L ?? v.id);
    }).catch(() => {
    });
  }, [C]);
  async function ee() {
    N(null), S(!0);
    try {
      const y = await T.post("/builds", { description: f, selections: l, spellId: null });
      w(y.build.id), b(!1), await C();
    } catch (y) {
      if (y instanceof F && y.code === "busy") {
        const v = y.body.running;
        N(`The cauldron is busy with ${(v == null ? void 0 : v.appName) || (v == null ? void 0 : v.id) || "another build"}. Wait for it, or cancel it first.`);
      } else
        N(y instanceof Error ? y.message : "Could not start the build.");
    } finally {
      S(!1);
    }
  }
  async function ne() {
    $(!0);
    try {
      await T.post("/docs/sync"), p(await T.get("/docs/status"));
    } finally {
      $(!1);
    }
  }
  const ae = /* @__PURE__ */ a("div", { className: "cj-main cj-stack", "aria-label": "New app", children: [
    /* @__PURE__ */ e(ye, { value: f, onChange: u, onPlan: ee, disabled: P, error: A, children: /* @__PURE__ */ a("div", { className: "cj-row cj-small", children: [
      /* @__PURE__ */ a("span", { children: [
        /* @__PURE__ */ e(k, { name: "ingredients" }),
        ": ",
        /* @__PURE__ */ e("strong", { children: Be(l, i) })
      ] }),
      /* @__PURE__ */ e("button", { className: "cj-link", "aria-expanded": E, onClick: () => b((y) => !y), children: E ? "Hide parts" : "Edit parts" })
    ] }) }),
    E && /* @__PURE__ */ e(
      ve,
      {
        all: i,
        value: l,
        added: j,
        onChange: (y, v) => {
          g(y), o(v);
        }
      }
    )
  ] });
  return /* @__PURE__ */ a("div", { className: "conjure", "data-mode": t, style: Te(t), children: [
    /* @__PURE__ */ e("style", { children: Se }),
    /* @__PURE__ */ a("header", { className: "cj-row cj-header", children: [
      /* @__PURE__ */ a("h1", { children: [
        /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": r.some((y) => y.status === "running"), "aria-hidden": "true", children: /* @__PURE__ */ e(X, { size: 22 }) }),
        " ",
        /* @__PURE__ */ e(k, { name: "builder" })
      ] }),
      (d == null ? void 0 : d.stale) && /* @__PURE__ */ a("div", { role: "status", className: "cj-row cj-warn cj-small", children: [
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ e(k, { name: "docs" }),
          " are over ",
          d.staleDays,
          " days old."
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: ne, disabled: B, children: B ? "Syncing…" : "Sync docs" })
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "cj-shell", children: [
      /* @__PURE__ */ a("aside", { className: "cj-rail cj-stack", "aria-label": "Builds", children: [
        /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", onClick: () => {
          w(null), N(null);
        }, "aria-pressed": x === null, children: [
          /* @__PURE__ */ e(te, { size: 16, "aria-hidden": "true" }),
          " New app"
        ] }),
        c == null ? void 0 : c(r, w, () => {
          C().catch(() => {
          });
        }, x)
      ] }),
      x && n ? n(x, () => {
        C().catch(() => {
        });
      }) : /* @__PURE__ */ a(D, { children: [
        ae,
        /* @__PURE__ */ a("section", { className: "cj-chat cj-panel", "aria-label": "Chat with the build agent", children: [
          /* @__PURE__ */ e("strong", { children: "Conversation" }),
          /* @__PURE__ */ a("p", { className: "cj-muted", children: [
            /* @__PURE__ */ e(k, { name: "agent" }),
            " talks to you here once you start a plan."
          ] })
        ] })
      ] })
    ] })
  ] });
}
function Pe({ buildId: n, slotKey: c, canReply: t, questions: i, onReply: s, version: d }) {
  const p = M(), m = t && i && i.length > 0 ? /* @__PURE__ */ e("div", { className: "cj-questions", role: "group", "aria-label": "Questions", children: i.map((l, g) => /* @__PURE__ */ a("div", { className: "cj-question", children: [
    /* @__PURE__ */ e("strong", { children: l.question }),
    /* @__PURE__ */ a("button", { className: "cj-chip", onClick: () => s(l.recommended), title: "Send the recommended answer", children: [
      "Use recommended: ",
      l.recommended
    ] })
  ] }, g)) }) : null;
  return /* @__PURE__ */ a("section", { className: "cj-chat cj-panel", "aria-label": "Chat with the build agent", children: [
    /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
      /* @__PURE__ */ e("strong", { children: "Conversation" }),
      /* @__PURE__ */ a("button", { className: "cj-primary cj-small cj-with-icon", onClick: () => p(`/chat?sid=${encodeURIComponent(c)}`), children: [
        /* @__PURE__ */ e(ie, { size: 14, "aria-hidden": "true" }),
        " Open full chat"
      ] })
    ] }),
    U ? /* @__PURE__ */ e("div", { className: "cj-embed", children: /* @__PURE__ */ e(
      U,
      {
        slotKey: c,
        frameless: !0,
        startAtBottom: !0,
        hide: ["header"],
        placeholder: t ? "Answer the Conjurer, or ask for changes" : "Message the Conjurer",
        aboveComposer: m,
        onSend: t ? (l) => s(l) : void 0
      }
    ) }) : /* @__PURE__ */ e(Fe, { buildId: n, version: d, canReply: t, askBox: m, onReply: s })
  ] });
}
function Fe({ buildId: n, version: c, canReply: t, askBox: i, onReply: s }) {
  const [d, p] = h([]), [r, m] = h(""), [l, g] = h(!1), j = J(null);
  O(() => {
    T.get(`/builds/${n}/messages?limit=30`).then((f) => p(f.messages ?? [])).catch(() => p([]));
  }, [n, c]), O(() => {
    j.current && (j.current.scrollTop = j.current.scrollHeight);
  }, [d]);
  async function o() {
    g(!0);
    try {
      await s(r), m("");
    } finally {
      g(!1);
    }
  }
  return /* @__PURE__ */ a(D, { children: [
    /* @__PURE__ */ e("ul", { className: "cj-stack cj-messages", ref: j, children: d.slice(-30).map((f, u) => /* @__PURE__ */ e("li", { className: f.role === "user" ? "cj-bubble cj-bubble-user" : "cj-bubble", children: (f.content ?? f.text ?? "").slice(0, 600) }, u)) }),
    i,
    t && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Reply", value: r, onChange: (f) => m(f.target.value), placeholder: "Answer the questions" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: o, disabled: !r.trim() || l, children: "Send" })
    ] })
  ] });
}
function $e({ findings: n, round: c }) {
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Check findings", children: [
    /* @__PURE__ */ a("h3", { children: [
      /* @__PURE__ */ e(k, { name: "checker" }),
      " ",
      /* @__PURE__ */ a("span", { className: "cj-muted", children: [
        "round ",
        c
      ] })
    ] }),
    n.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-ok", children: "No findings." }) : /* @__PURE__ */ a("table", { children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("th", { children: "Rule" }),
        /* @__PURE__ */ e("th", { children: "File" }),
        /* @__PURE__ */ e("th", { children: "Message" })
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: n.map((t, i) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { className: t.severity === "error" ? "cj-error" : "cj-warn", children: t.rule }),
        /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("code", { children: t.path }) }),
        /* @__PURE__ */ e("td", { children: t.message })
      ] }, i)) })
    ] })
  ] });
}
const q = R[5];
function De({ build: n, permissions: c, pageRoute: t, onChanged: i }) {
  const s = M(), [d, p] = h(!1), [r, m] = h(!1), [l, g] = h(!1), [j, o] = h(null), [f, u] = h(null), [x, w] = h(!1), [E, b] = h(!1);
  if (n.status === "failed" || n.status === "cancelled") return null;
  const A = n.status === "installed", N = [`kirocrew app install ${n.sourcePath}`, `kirocrew app enable ${n.appName}`, `kirocrew app dev ${n.appName}`];
  async function B(P, S = {}) {
    w(!0), u(null);
    try {
      const C = await T.post(P, S);
      o(C.handOff ?? null), g(!1), i();
    } catch (C) {
      C instanceof F && C.code === "name_clash" ? g(!0) : C instanceof F ? u({ text: C.message, commands: C.body.commands }) : u({ text: "Something went wrong." });
    } finally {
      w(!1);
    }
  }
  async function $(P) {
    var S;
    try {
      await ((S = navigator.clipboard) == null ? void 0 : S.writeText(P)), b(!0);
    } catch {
      b(!1);
    }
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Install", children: [
    /* @__PURE__ */ e("h3", { children: /* @__PURE__ */ e(k, { themed: q.themed, plain: q.plain }) }),
    A ? /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("span", { className: "cj-ok", children: "Installed and enabled." }),
      t && /* @__PURE__ */ e("button", { className: "cj-primary", onClick: () => s(t), children: "Open app" })
    ] }) : j ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { children: [
        "Crew lets only you, the owner, ",
        j.verb,
        " apps. Do this, then press Done:"
      ] }),
      /* @__PURE__ */ e("ol", { children: j.steps.map((P, S) => /* @__PURE__ */ e("li", { children: P }, S)) }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("code", { children: j.sourcePath }),
        /* @__PURE__ */ e(
          "button",
          {
            className: "cj-primary",
            onClick: async () => {
              await $(j.sourcePath), s(j.appStoreRoute);
            },
            children: "Copy path and open the App Store"
          }
        ),
        E && /* @__PURE__ */ e("span", { className: "cj-ok", children: "Path copied. Paste it in Sources → Install from a local directory." })
      ] }),
      /* @__PURE__ */ a("details", { children: [
        /* @__PURE__ */ e("summary", { children: "Or use a terminal on the Crew host" }),
        /* @__PURE__ */ e("pre", { children: j.commands.join(`
`) })
      ] }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: x, onClick: () => B(`/builds/${n.id}/${j.verb}/confirm`), children: "Done" })
    ] }) : r ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "No problem. To install it later, run:" }),
      /* @__PURE__ */ e("pre", { children: N.join(`
`) })
    ] }) : l ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { className: "cj-warn", children: [
        "An app named ",
        n.appName,
        " is already installed. Replace it?"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: x, onClick: () => B(`/builds/${n.id}/install`, { replaceExisting: !0 }), children: "Yes, replace it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => {
          g(!1), m(!0);
        }, children: "No, keep the installed one" })
      ] })
    ] }) : /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { children: [
        "Install and enable ",
        n.appName,
        " now? It declares these permissions:"
      ] }),
      /* @__PURE__ */ e("pre", { children: JSON.stringify(c, null, 2) }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: x || d, onClick: () => {
          p(!0), B(`/builds/${n.id}/install`);
        }, children: "Yes, install it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => m(!0), children: "Not now" })
      ] })
    ] }),
    f && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error cj-stack", children: [
      /* @__PURE__ */ e("p", { children: f.text }),
      f.commands && /* @__PURE__ */ e("pre", { children: f.commands.join(`
`) })
    ] })
  ] });
}
const Le = { build: "cj-ok", unchecked: "cj-warn", "not built": "cj-error" };
function Oe({ plan: n, onApprove: c, onAskChanges: t, nameClash: i, busy: s }) {
  const [d, p] = h(""), [r, m] = h("");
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
      /* @__PURE__ */ e("tbody", { children: n.contributions.map((l, g) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { children: l.ingredient }),
        /* @__PURE__ */ e("td", { className: Le[l.label], children: l.label }),
        /* @__PURE__ */ a("td", { children: [
          l.summary,
          l.reason && /* @__PURE__ */ e("div", { className: "cj-muted", children: l.reason }),
          l.docRef && /* @__PURE__ */ e("code", { className: "cj-muted", children: l.docRef })
        ] })
      ] }, g)) })
    ] }),
    /* @__PURE__ */ a("div", { children: [
      /* @__PURE__ */ e("strong", { children: "Permissions it will declare" }),
      n.permissions.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted", children: "None." }) : /* @__PURE__ */ e("ul", { children: n.permissions.map((l, g) => /* @__PURE__ */ a("li", { children: [
        /* @__PURE__ */ e("code", { children: l.field }),
        ": ",
        l.why,
        l.advisory && /* @__PURE__ */ e("span", { className: "cj-tag", style: { marginLeft: 6 }, children: "advisory: not enforced by Crew yet" })
      ] }, g)) })
    ] }),
    n.notBuilt.length > 0 && /* @__PURE__ */ a("div", { children: [
      /* @__PURE__ */ e("strong", { children: "Not built" }),
      /* @__PURE__ */ e("ul", { children: n.notBuilt.map((l, g) => /* @__PURE__ */ a("li", { children: [
        l.feature,
        ": ",
        l.reason
      ] }, g)) })
    ] }),
    n.credentials && n.credentials.length > 0 && /* @__PURE__ */ a("p", { className: "cj-warn", children: [
      "You will supply: ",
      n.credentials.map((l) => `${l.name} (${l.where})`).join(", ")
    ] }),
    n.suggestions && n.suggestions.length > 0 && /* @__PURE__ */ e("ul", { className: "cj-muted", children: n.suggestions.map((l, g) => /* @__PURE__ */ a("li", { children: [
      "Suggestion: ",
      l
    ] }, g)) }),
    n.filesToChange && n.filesToChange.length > 0 && /* @__PURE__ */ a("p", { children: [
      "Files that will change: ",
      /* @__PURE__ */ e("code", { children: n.filesToChange.join(", ") }),
      n.bump && /* @__PURE__ */ a(D, { children: [
        " (version bump: ",
        n.bump,
        ")"
      ] })
    ] }),
    i ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { className: "cj-warn", children: [
        "An app named ",
        n.name,
        " already exists. Pick a new name, or make a new version of it."
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("input", { type: "text", "aria-label": "New app name", value: r, onChange: (l) => m(l.target.value), placeholder: "new-app-name" }),
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !r || s, onClick: () => c({ rename: r }), children: "Use this name" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: s, onClick: () => c({ asNewVersion: !0 }), children: "Make a new version" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-primary", disabled: s, onClick: () => c(), children: "Approve plan" }) }),
    /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Ask for plan changes", value: d, onChange: (l) => p(l.target.value), placeholder: "Ask for changes to the plan" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: !d.trim() || s, onClick: () => {
        t(d), p("");
      }, children: "Ask for changes" })
    ] })
  ] });
}
const I = 3, H = { fail: 0, warning: 1, "not run": 2, "reviewed by the Conjurer": 3, pass: 4 };
function ze(n) {
  return n.replace(/## Checks against the Pact[\s\S]*?(?=\n## |$)/, "");
}
function Re({ result: n }) {
  return n === "pass" ? /* @__PURE__ */ e(se, { size: 15, className: "cj-pass", "aria-label": "pass" }) : n === "fail" ? /* @__PURE__ */ e(le, { size: 15, className: "cj-error", "aria-label": "fail" }) : n === "warning" ? /* @__PURE__ */ e(oe, { size: 15, className: "cj-warn", "aria-label": "warning" }) : n === "not run" ? /* @__PURE__ */ e(de, { size: 15, className: "cj-muted", "aria-label": "not run" }) : /* @__PURE__ */ e(ue, { size: 15, className: "cj-muted", "aria-label": n });
}
function V({ r: n }) {
  return /* @__PURE__ */ a("li", { className: "cj-rule", children: [
    /* @__PURE__ */ e(Re, { result: n.result }),
    /* @__PURE__ */ e("code", { children: n.id }),
    /* @__PURE__ */ e("span", { children: n.statement }),
    n.findings.map((c, t) => /* @__PURE__ */ a("span", { className: c.severity === "error" ? "cj-error cj-small" : "cj-warn cj-small", children: [
      "↳ ",
      c.path,
      ": ",
      c.message
    ] }, t))
  ] });
}
function Ie({ rows: n }) {
  const [c, t] = h(!1), i = n.filter((r) => r.result !== "not applicable").sort((r, m) => (H[r.result] ?? 5) - (H[m.result] ?? 5)), s = n.filter((r) => r.result === "not applicable"), d = i.filter((r) => r.result === "pass").length, p = c ? i : i.slice(0, I);
  return /* @__PURE__ */ a("section", { className: "cj-stack cj-tight", "aria-label": "Checks against the Pact", children: [
    /* @__PURE__ */ a("strong", { children: [
      "Checks against ",
      /* @__PURE__ */ e(k, { name: "rules" }),
      ": ",
      d,
      " of ",
      i.length,
      " passed"
    ] }),
    /* @__PURE__ */ e("ul", { className: "cj-rules", children: p.map((r) => /* @__PURE__ */ e(V, { r }, r.id)) }),
    i.length > I && /* @__PURE__ */ e("button", { className: "cj-link", onClick: () => t((r) => !r), children: c ? "Show less" : `View ${i.length - I} more` }),
    s.length > 0 && /* @__PURE__ */ a("details", { children: [
      /* @__PURE__ */ a("summary", { className: "cj-muted", children: [
        "Not applicable (",
        s.length,
        ")"
      ] }),
      /* @__PURE__ */ e("ul", { className: "cj-rules", children: s.map((r) => /* @__PURE__ */ e(V, { r }, r.id)) })
    ] })
  ] });
}
function Me({ report: n, pact: c }) {
  return /* @__PURE__ */ a("details", { className: "cj-panel", "aria-label": z.report.plain, children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(k, { name: "report" }) }),
    /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e(fe, { content: c ? ze(n) : n }),
      c && /* @__PURE__ */ e(Ie, { rows: c })
    ] })
  ] });
}
function Z(n, c) {
  const t = R.findIndex((i) => i.id === n.stage);
  return c < t ? "done" : c > t ? "todo" : n.status === "failed" || n.status === "cancelled" ? "failed" : n.status === "installed" || n.status === "passed" && n.stage === "report" ? "done" : "current";
}
function _e(n, c) {
  const t = Z(n, c);
  return t === "current" && n.status === "running" ? "working" : t === "todo" ? "todo" : "reached";
}
function We({ build: n }) {
  const c = n.status === "running";
  return /* @__PURE__ */ a("div", { className: "cj-row", "aria-label": "Build stages", children: [
    /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": c, "aria-hidden": "true", children: /* @__PURE__ */ e(X, { size: 22 }) }),
    /* @__PURE__ */ e("ol", { className: "cj-stages", children: R.map((t, i) => {
      const s = Z(n, i), d = i > 0 ? _e(n, i) : null;
      return /* @__PURE__ */ a(ce, { children: [
        d && /* @__PURE__ */ e("li", { className: "cj-arrow", "data-state": d, "aria-hidden": "true", children: d === "working" ? /* @__PURE__ */ e(W, { size: 16, className: "cj-spin" }) : /* @__PURE__ */ e(he, { size: 16 }) }),
        /* @__PURE__ */ a("li", { className: "cj-stage cj-with-icon", "data-state": s, "aria-current": s === "current" ? "step" : void 0, children: [
          i === 0 && s === "current" && c && /* @__PURE__ */ e(W, { size: 14, className: "cj-spin", "aria-hidden": "true" }),
          /* @__PURE__ */ e(k, { themed: t.themed, plain: t.plain })
        ] })
      ] }, t.id);
    }) }),
    n.stage === "fix" && /* @__PURE__ */ a("span", { className: "cj-warn", children: [
      "Fix round ",
      n.fixRound,
      " of 3"
    ] })
  ] });
}
const Ue = 2e3;
function Ye({ buildId: n, onChanged: c, pollMs: t = Ue }) {
  const [i, s] = h(null), [d, p] = h(null), [r, m] = h(null), [l, g] = h(!1), j = J(null), o = K(async () => {
    const b = await T.get(`/builds/${n}`);
    return s(b), b;
  }, [n]);
  O(() => {
    let b = !0;
    async function A() {
      try {
        const N = await o();
        b && N.build.status === "running" ? j.current = setTimeout(A, t) : b && c();
      } catch {
        b && p("Could not load this build.");
      }
    }
    return A(), () => {
      b = !1, j.current && clearTimeout(j.current);
    };
  }, [o, t, c]);
  async function f(b, A = {}) {
    g(!0), p(null);
    try {
      await T.post(b, A), m(null), (await o()).build.status === "running" && (j.current = setTimeout(function B() {
        o().then(($) => {
          $.build.status === "running" ? j.current = setTimeout(B, t) : c();
        });
      }, t));
    } catch (N) {
      N instanceof F && N.code === "name_exists" ? m({ choices: N.body.choices ?? [] }) : p(N instanceof Error ? N.message : "Something went wrong.");
    } finally {
      g(!1);
    }
  }
  if (!i) return /* @__PURE__ */ e("section", { className: "cj-main cj-panel", children: d ?? "Loading the build…" });
  const u = i.build, x = u.stage === "plan" && u.status === "waiting_user", w = (u.status === "passed" || u.status === "installed") && u.stage !== "plan", E = u.status === "running" && !i.findings;
  return /* @__PURE__ */ a(D, { children: [
    /* @__PURE__ */ a("div", { className: "cj-main cj-stack", "aria-label": "Current build", children: [
      /* @__PURE__ */ a("div", { className: "cj-panel cj-stack", children: [
        /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("strong", { children: u.appName ?? "New app" }),
          /* @__PURE__ */ a("div", { className: "cj-row", children: [
            (u.status === "running" || u.status === "waiting_user") && /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: l, onClick: () => f(`/builds/${u.id}/cancel`), children: "Cancel build" }),
            u.status === "failed" && (u.failure ?? "").includes("did not finish") && /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: l, onClick: () => f(`/builds/${u.id}/retry`), children: "Try again" })
          ] })
        ] }),
        /* @__PURE__ */ e(We, { build: u }),
        u.failure && /* @__PURE__ */ a("p", { className: "cj-error", children: [
          "Stopped: ",
          u.failure
        ] }),
        u.status === "cancelled" && /* @__PURE__ */ e("p", { className: "cj-muted", children: "Cancelled. Files were kept; nothing was installed." }),
        d && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: d })
      ] }),
      x && u.plan && /* @__PURE__ */ e(
        Oe,
        {
          plan: u.plan,
          busy: l,
          nameClash: r,
          onApprove: (b) => f(`/builds/${u.id}/approve`, b ?? {}),
          onAskChanges: (b) => f(`/builds/${u.id}/messages`, { text: b })
        }
      ),
      x && u.planErrors && u.planErrors.length > 0 && /* @__PURE__ */ a("section", { className: "cj-panel cj-error", children: [
        "The plan did not match the schema: ",
        u.planErrors.join("; ")
      ] }),
      E && /* @__PURE__ */ e("p", { className: "cj-panel cj-muted", children: "Working on it. The chat on the right shows each step." }),
      w && /* @__PURE__ */ e(De, { build: u, permissions: i.permissions ?? {}, pageRoute: i.pageRoute, onChanged: () => {
        o(), c();
      } }),
      i.findings && !x && (!w || i.findings.findings.length > 0) && /* @__PURE__ */ e($e, { findings: i.findings.findings, round: i.findings.round }),
      i.report && /* @__PURE__ */ e(Me, { report: i.report, pact: i.pact })
    ] }),
    /* @__PURE__ */ e(
      Pe,
      {
        buildId: u.id,
        slotKey: u.slotKey,
        version: u.updatedAt,
        canReply: x,
        questions: u.questions,
        onReply: (b) => f(`/builds/${u.id}/messages`, { text: b })
      }
    )
  ] });
}
function qe({ build: n, installed: c, onClose: t, onDone: i }) {
  const s = M(), [d, p] = h(!1), [r, m] = h(!1), [l, g] = h(null), [j, o] = h(null);
  async function f(u, x = {}) {
    m(!0), o(null);
    try {
      const w = await T.post(u, x);
      w.handOff ? g(w.handOff) : i();
    } catch (w) {
      o(w instanceof F ? { text: w.message, commands: w.body.commands } : { text: "Something went wrong." });
    } finally {
      m(!1);
    }
  }
  return /* @__PURE__ */ a("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "cj-uninstall-title", className: "cj-panel cj-stack", children: [
    /* @__PURE__ */ a("h3", { id: "cj-uninstall-title", children: [
      /* @__PURE__ */ e(k, { name: "uninstall" }),
      " ",
      n.appName,
      "?"
    ] }),
    l ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "Crew lets only you, the owner, uninstall apps. Do this, then press Done:" }),
      /* @__PURE__ */ e("ol", { children: l.steps.map((u, x) => /* @__PURE__ */ e("li", { children: u }, x)) }),
      /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => s("/apps/library"), children: "Open Apps → Library" }) }),
      /* @__PURE__ */ e("pre", { children: l.commands.join(`
`) }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: r, onClick: () => f(`/builds/${n.id}/uninstall/confirm`), children: "Done" })
    ] }) : /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "This will:" }),
      /* @__PURE__ */ a("ul", { children: [
        c ? /* @__PURE__ */ a("li", { children: [
          "uninstall ",
          n.appName,
          " from Crew, keeping its app data"
        ] }) : /* @__PURE__ */ a("li", { children: [
          "mark ",
          n.appName,
          " as removed (it is not installed)"
        ] }),
        d ? /* @__PURE__ */ e("li", { className: "cj-warn", children: "delete its source folder; this cannot be undone" }) : /* @__PURE__ */ e("li", { children: "keep its source folder and build report" })
      ] }),
      /* @__PURE__ */ a("label", { className: "cj-row", children: [
        /* @__PURE__ */ e("input", { type: "checkbox", checked: d, onChange: (u) => p(u.target.checked) }),
        "Also delete the source"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: r, onClick: () => f(`/builds/${n.id}/uninstall`, { deleteSource: d }), children: "Yes, remove it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: t, children: "Keep it" })
      ] })
    ] }),
    j && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error", children: [
      /* @__PURE__ */ e("p", { children: j.text }),
      j.commands && /* @__PURE__ */ e("pre", { children: j.commands.join(`
`) })
    ] })
  ] });
}
const He = {
  running: "Working",
  waiting_user: "Waiting for you",
  passed: "Passed",
  failed: "Failed",
  cancelled: "Cancelled",
  installed: "Installed"
}, G = `${z.uninstall.themed} (${z.uninstall.plain})`;
function Ve({ builds: n, onOpen: c, refresh: t, selected: i = null }) {
  const [s, d] = h(null), [p, r] = h(""), [m, l] = h(null);
  async function g() {
    if (s) {
      l(null);
      try {
        if (s.kind === "change") {
          const o = await T.post(`/builds/${s.build.id}/change`, { description: p });
          c(o.build.id);
        } else if (s.kind === "copy") {
          const o = await T.post(`/builds/${s.build.id}/copy`, { target: p });
          l(`Copied to ${o.copiedTo}`);
        }
        d(null), r(""), t();
      } catch (o) {
        l(o instanceof F ? o.message : "Something went wrong.");
      }
    }
  }
  const j = (o) => o.status === "passed" || o.status === "installed";
  return /* @__PURE__ */ a("section", { className: "cj-stack cj-tight", "aria-labelledby": "cj-past-builds", children: [
    /* @__PURE__ */ e("h2", { id: "cj-past-builds", className: "cj-small", children: /* @__PURE__ */ e(k, { name: "pastBuilds" }) }),
    n.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted cj-small", children: "Nothing built yet." }) : /* @__PURE__ */ e("ul", { className: "cj-builds", children: n.map((o) => /* @__PURE__ */ a("li", { className: "cj-card", "data-selected": i === o.id, children: [
      /* @__PURE__ */ a("button", { className: "cj-build", "aria-current": i === o.id ? "true" : void 0, onClick: () => c(o.id), children: [
        /* @__PURE__ */ e("strong", { children: o.appName ?? o.id }),
        /* @__PURE__ */ a("span", { className: "cj-muted cj-small", children: [
          o.status === "removed" ? /* @__PURE__ */ e(k, { name: "removed" }) : He[o.status] ?? o.status,
          o.version ? ` · ${o.version}` : ""
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-icons", children: [
        j(o) && /* @__PURE__ */ a(D, { children: [
          /* @__PURE__ */ e("button", { className: "cj-icon", "aria-label": "Change this app", title: "Change this app", onClick: () => {
            d({ kind: "change", build: o }), r("");
          }, children: /* @__PURE__ */ e(pe, { size: 14, "aria-hidden": "true" }) }),
          /* @__PURE__ */ e("button", { className: "cj-icon", "aria-label": "Copy source", title: "Copy source", onClick: () => {
            d({ kind: "copy", build: o }), r("");
          }, children: /* @__PURE__ */ e(me, { size: 14, "aria-hidden": "true" }) })
        ] }),
        o.status !== "removed" && o.status !== "running" && o.appName && /* @__PURE__ */ e("button", { className: "cj-icon cj-error", "aria-label": G, title: G, onClick: () => d({ kind: "uninstall", build: o }), children: /* @__PURE__ */ e(je, { size: 14, "aria-hidden": "true" }) })
      ] })
    ] }, o.id)) }),
    s && s.kind !== "uninstall" && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          "aria-label": s.kind === "change" ? "Describe the change" : "Folder to copy to",
          placeholder: s.kind === "change" ? "What should change?" : "/Users/you/Projects/my-app",
          value: p,
          onChange: (o) => r(o.target.value)
        }
      ),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !p.trim(), onClick: g, children: s.kind === "change" ? "Plan the change" : "Copy" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => d(null), children: "Close" })
    ] }),
    (s == null ? void 0 : s.kind) === "uninstall" && /* @__PURE__ */ e(
      qe,
      {
        build: s.build,
        installed: s.build.status === "installed",
        onClose: () => d(null),
        onDone: () => {
          d(null), t();
        }
      }
    ),
    m && /* @__PURE__ */ e("p", { role: "status", children: m })
  ] });
}
function Ze() {
  return /* @__PURE__ */ e(
    Ee,
    {
      renderBuild: (n, c) => /* @__PURE__ */ e(Ye, { buildId: n, onChanged: c }, n),
      renderCrypt: (n, c, t, i) => /* @__PURE__ */ e(Ve, { builds: n, onOpen: c, refresh: t, selected: i })
    }
  );
}
export {
  Ze as default
};
