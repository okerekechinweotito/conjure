import { jsxs as a, jsx as e, Fragment as I } from "react/jsx-runtime";
import { useState as u, useCallback as K, useEffect as F, useRef as V } from "react";
import { WandSparkles as te, Ghost as G, Plus as ce } from "lucide-react";
import { useTheme as re, useNavigate as q } from "@kirocrew/app-sdk";
import { MarkdownRenderer as se } from "@kirocrew/app-sdk/ui";
const ie = "/apps/conjure/api";
class P extends Error {
  constructor(t, s) {
    super(String(s.error ?? `HTTP ${t}`)), this.status = t, this.code = String(s.code ?? ""), this.body = s;
  }
}
async function Y(n, t, s) {
  const c = await fetch(`${ie}${t}`, {
    method: n,
    credentials: "same-origin",
    headers: s === void 0 ? {} : { "Content-Type": "application/json" },
    body: s === void 0 ? void 0 : JSON.stringify(s)
  }), i = await c.json().catch(() => ({}));
  if (!c.ok) throw new P(c.status, i);
  return i;
}
const C = {
  get: (n) => Y("GET", n),
  post: (n, t = {}) => Y("POST", n, t)
}, le = {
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
}, L = [
  { id: "plan", themed: "Divine", plain: "Plan" },
  { id: "generate", themed: "Brew", plain: "Generate" },
  { id: "check", themed: "Taste", plain: "Check" },
  { id: "fix", themed: "Exorcise", plain: "Fix" },
  { id: "report", themed: "Omen", plain: "Report" },
  { id: "install", themed: "Summon", plain: "Install" }
];
function w(n) {
  const { themed: t, plain: s } = n.name ? le[n.name] : { themed: n.themed, plain: n.plain }, c = n.as ?? "span";
  return /* @__PURE__ */ a(c, { className: "cj-label", title: s, children: [
    /* @__PURE__ */ e("span", { className: "cj-label-themed", children: t }),
    /* @__PURE__ */ a("span", { className: "cj-label-plain", children: [
      " (",
      s,
      ")"
    ] })
  ] });
}
function oe({ value: n, onChange: t, onPlan: s, disabled: c, error: i, children: h }) {
  const m = L[0];
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-labelledby": "cj-description", children: [
    /* @__PURE__ */ e("label", { htmlFor: "cj-description-text", id: "cj-description", children: /* @__PURE__ */ e(w, { name: "description", as: "h2" }) }),
    /* @__PURE__ */ e(
      "textarea",
      {
        id: "cj-description-text",
        rows: 4,
        value: n,
        placeholder: "For example: every weekday at 7:00, an agent writes a digest of what ran overnight.",
        onChange: (r) => t(r.target.value)
      }
    ),
    h,
    i && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: i }),
    /* @__PURE__ */ e("div", { className: "cj-row", style: { justifyContent: "flex-end" }, children: /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", onClick: s, disabled: c, children: [
      /* @__PURE__ */ e(te, { size: 16, "aria-hidden": "true" }),
      /* @__PURE__ */ e(w, { themed: m.themed, plain: m.plain })
    ] }) })
  ] });
}
const de = {
  "self-managed": "Conjure checks the files and the registration code, but cannot start your program. Start it yourself and confirm it appears in Apps → Library.",
  "client-install": "Conjure checks the install command for syntax errors, but cannot run it on your machine. Run the steps yourself.",
  "native-launcher": "Conjure checks the open command, but cannot build or open native programs. Click Open in Apps → Library yourself."
};
function ue({ items: n, selected: t, onToggle: s }) {
  const c = n.filter((i) => t.includes(i.id));
  return /* @__PURE__ */ a("details", { className: "cj-panel", children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(w, { name: "advanced" }) }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "Advanced parts", children: n.map((i) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: t.includes(i.id), onChange: () => s(i.id) }),
      /* @__PURE__ */ e("strong", { children: i.label }),
      /* @__PURE__ */ e("span", { className: "cj-tag", children: "not fully checked" }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: i.reason })
    ] }, i.id)) }),
    c.length > 0 && /* @__PURE__ */ a("div", { role: "note", className: "cj-warn cj-stack", children: [
      /* @__PURE__ */ e("strong", { children: "Checks Conjure will skip, and what you must test yourself:" }),
      c.map((i) => /* @__PURE__ */ a("p", { children: [
        i.label,
        ": ",
        de[i.id] ?? i.reason
      ] }, i.id))
    ] })
  ] });
}
function J(n, t) {
  var h, m;
  const s = Object.fromEntries(t.map((r) => [r.id, r])), c = [...new Set(n)], i = {};
  for (let r = 0; r < c.length; r++)
    for (const p of ((h = s[c[r]]) == null ? void 0 : h.needs) ?? [])
      c.includes(p) || (c.push(p), i[p] = `${s[c[r]].label} needs a ${((m = s[p]) == null ? void 0 : m.label.toLowerCase()) ?? p}`);
  return { ids: c, added: i };
}
const he = ["macos", "linux", "windows"];
function pe({ all: n, value: t, onChange: s, added: c }) {
  const i = n.filter((r) => r.level === "full"), h = n.filter((r) => r.level === "unchecked");
  function m(r) {
    const p = t.ingredients.includes(r) ? t.ingredients.filter((f) => f !== r) : [...t.ingredients, r], d = J(p, n);
    s({ ...t, ingredients: d.ids, letConjureDecide: !1 }, d.added);
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-labelledby": "cj-ingredients", children: [
    /* @__PURE__ */ e("h2", { id: "cj-ingredients", children: /* @__PURE__ */ e(w, { name: "ingredients" }) }),
    /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "checkbox",
          checked: t.letConjureDecide,
          onChange: (r) => s({ ...t, letConjureDecide: r.target.checked, ingredients: r.target.checked ? [] : t.ingredients }, {})
        }
      ),
      "Let Conjure decide which parts the app needs"
    ] }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "App parts", children: i.map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: t.ingredients.includes(r.id), onChange: () => m(r.id) }),
      /* @__PURE__ */ e("strong", { children: r.label }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: r.explain }),
      c[r.id] && /* @__PURE__ */ a("span", { className: "cj-ok", children: [
        "Added: ",
        c[r.id]
      ] })
    ] }, r.id)) }),
    /* @__PURE__ */ e(ue, { items: h, selected: t.ingredients, onToggle: m }),
    /* @__PURE__ */ a("fieldset", { className: "cj-stack", children: [
      /* @__PURE__ */ e("legend", { children: "Options" }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Backend runtime", children: [
        "Backend runtime:",
        ["python", "node"].map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-runtime", checked: t.backendRuntime === r, onChange: () => s({ ...t, backendRuntime: r }, c) }),
          r === "python" ? "Python" : "Node"
        ] }, r))
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "group", "aria-label": "Supported systems", children: [
        "Runs on:",
        he.map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "checkbox",
              checked: t.os.includes(r),
              onChange: () => s({ ...t, os: t.os.includes(r) ? t.os.filter((p) => p !== r) : [...t.os, r] }, c)
            }
          ),
          r === "macos" ? "macOS" : r[0].toUpperCase() + r.slice(1)
        ] }, r))
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Lifecycle", children: [
        "Managed by:",
        ["gateway", "app"].map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-lifecycle", checked: t.lifecycle === r, onChange: () => s({ ...t, lifecycle: r }, c) }),
          r === "gateway" ? "Crew (recommended)" : "The app itself"
        ] }, r))
      ] })
    ] })
  ] });
}
function me({ spells: n, onPick: t, picked: s }) {
  return n.length === 0 ? null : /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", "aria-labelledby": "cj-starters", children: [
    /* @__PURE__ */ e("span", { id: "cj-starters", className: "cj-small", children: /* @__PURE__ */ e(w, { name: "starters" }) }),
    /* @__PURE__ */ e("ul", { className: "cj-chips", children: n.map((c) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ e("button", { className: "cj-chip", title: c.summary, "aria-pressed": s === c.id, onClick: () => t(c), children: c.name }) }, c.id)) })
  ] });
}
const je = {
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
function Q(n) {
  const t = typeof n == "string" ? n.toLowerCase() : "";
  return t === "light" || t.endsWith("-light") ? "light" : t === "dark" || t.endsWith("-dark") ? "dark" : (typeof document < "u" ? document.documentElement.dataset.mode : void 0) === "light" ? "light" : "dark";
}
function ge(n) {
  return Object.fromEntries(Object.entries(je[Q(n)]).map(([t, s]) => [`--cj-${t}`, s]));
}
const fe = ".conjure{background:var(--cj-bg);color:var(--cj-text);height:100%;min-height:520px;font-family:inherit;padding:16px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px}.conjure .cj-header{justify-content:space-between;flex:none}.conjure .cj-header h1{margin:0;font-size:1.25em}.conjure .cj-shell{flex:1;min-height:0;display:grid;grid-template-columns:220px minmax(0,1fr) minmax(280px,360px);gap:12px}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{min-height:0;overflow-y:auto}.conjure .cj-chat{display:flex;flex-direction:column;gap:10px}.conjure .cj-messages{flex:1;min-height:0;overflow-y:auto;list-style:none;padding:0;margin:0}@media (max-width: 900px){.conjure{height:auto}.conjure .cj-shell{grid-template-columns:1fr}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{overflow:visible}}.conjure .cj-small{font-size:.85em}.conjure .cj-tight{gap:6px}.conjure h2.cj-small{margin:4px 0 0}.conjure .cj-chips,.conjure .cj-builds{list-style:none;padding:0;margin:0;display:flex;gap:6px}.conjure .cj-chips{flex-wrap:wrap}.conjure .cj-builds{flex-direction:column}.conjure button.cj-chip{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:999px;padding:4px 10px;font:inherit;font-size:.85em;cursor:pointer}.conjure button.cj-chip[aria-pressed=true]{border-color:var(--cj-ghost);color:var(--cj-ghost)}.conjure button.cj-build{width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;background:transparent;color:var(--cj-text);border:1px solid transparent;border-radius:8px;padding:6px 8px;font:inherit;cursor:pointer}.conjure button.cj-build:hover{border-color:var(--cj-border)}.conjure button.cj-build[aria-current=true]{background:var(--cj-surface);border-color:var(--cj-border)}.conjure .cj-builds li[data-selected=true]>.cj-row{padding:2px 8px 6px}.conjure button.cj-link{background:none;border:0;padding:0;color:var(--cj-ghost);font:inherit;cursor:pointer;text-decoration:underline}.conjure button.cj-link.cj-error{color:var(--cj-danger)}.conjure button.cj-chip:focus-visible,.conjure button.cj-build:focus-visible,.conjure button.cj-link:focus-visible{outline:2px solid var(--cj-ghost);outline-offset:2px}.conjure *{box-sizing:border-box}.conjure h1,.conjure h2,.conjure h3{color:var(--cj-text);margin:0 0 8px}.conjure .cj-label-plain{color:var(--cj-muted);font-weight:400;font-size:.85em}.conjure .cj-muted{color:var(--cj-muted)}.conjure .cj-panel{background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:12px;padding:16px}.conjure .cj-stack{display:flex;flex-direction:column;gap:12px}.conjure .cj-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.conjure button.cj-primary{background:var(--cj-pumpkin);color:var(--cj-bg);border:0;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer}.conjure button.cj-primary:disabled{opacity:.6;cursor:not-allowed}.conjure button.cj-secondary{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:8px 12px;cursor:pointer}.conjure button:focus-visible,.conjure input:focus-visible,.conjure textarea:focus-visible,.conjure summary:focus-visible{outline:2px solid var(--cj-ghost);outline-offset:2px}.conjure textarea,.conjure input[type=text]{width:100%;background:var(--cj-bg);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:10px;font:inherit}.conjure .cj-tag{display:inline-block;border:1px solid var(--cj-bruise);color:var(--cj-bruise);border-radius:999px;padding:0 8px;font-size:.75em}.conjure .cj-warn{color:var(--cj-pumpkin)}.conjure .cj-ok{color:var(--cj-ghost)}.conjure .cj-error{color:var(--cj-danger)}.conjure .cj-stages{display:flex;gap:6px;flex-wrap:wrap;list-style:none;padding:0;margin:0}.conjure .cj-stage{border:1px solid var(--cj-border);border-radius:8px;padding:6px 10px;color:var(--cj-muted)}.conjure .cj-stage[data-state=done]{color:var(--cj-ghost);border-color:var(--cj-ghost)}.conjure .cj-stage[data-state=current]{color:var(--cj-pumpkin);border-color:var(--cj-pumpkin);font-weight:700}.conjure .cj-stage[data-state=failed]{color:var(--cj-danger);border-color:var(--cj-danger)}.conjure table{width:100%;border-collapse:collapse}.conjure th,.conjure td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--cj-border)}.conjure .cj-with-icon{display:inline-flex;align-items:center;gap:8px}.conjure .cj-ghost{display:inline-flex;vertical-align:middle;color:var(--cj-ghost)}.conjure .cj-ghost[data-running=true]{animation:cj-float 1.4s ease-in-out infinite}@keyframes cj-float{0%,to{transform:translateY(0)}50%{transform:translateY(-3px)}}@media (prefers-reduced-motion: reduce){.conjure .cj-ghost[data-running=true]{animation:none}}", z = { ingredients: [], backendRuntime: "python", os: ["macos", "linux"], lifecycle: "gateway", letConjureDecide: !0 };
function be(n, t) {
  return n.letConjureDecide || n.ingredients.length === 0 ? "Conjure decides" : n.ingredients.map((s) => {
    var c;
    return ((c = t.find((i) => i.id === s)) == null ? void 0 : c.label) ?? s;
  }).join(", ");
}
function ye({ renderBuild: n, renderCrypt: t }) {
  var W;
  const s = Q((W = re()) == null ? void 0 : W.mode), [c, i] = u([]), [h, m] = u([]), [r, p] = u(null), [d, f] = u([]), [j, o] = u(z), [k, l] = u({}), [y, v] = u(""), [D, b] = u(null), [T, x] = u(null), [B, $] = u(!1), [E, S] = u(null), [A, _] = u(!1), [X, M] = u(!1), R = K(async () => {
    const N = (await C.get("/builds")).builds ?? [];
    return f(N), N;
  }, []);
  F(() => {
    C.get("/ingredients").then((g) => i(g.ingredients ?? [])).catch(() => S("Could not load the app parts.")), C.get("/spells").then((g) => m(g.spells ?? [])).catch(() => {
    }), C.get("/docs/status").then(p).catch(() => {
    }), R().then((g) => {
      const N = g.find((O) => O.status === "running" || O.status === "waiting_user");
      N && x((O) => O ?? N.id);
    }).catch(() => {
    });
  }, [R]);
  function Z(g) {
    const N = J(g.ingredients, c);
    v(g.description), o({
      ...z,
      letConjureDecide: !1,
      ingredients: N.ids,
      backendRuntime: g.options.backendRuntime ?? "python",
      os: g.options.os ?? z.os
    }), l(N.added), b(g.id), S(null);
  }
  async function ee() {
    S(null), M(!0);
    try {
      const g = await C.post("/builds", { description: y, selections: j, spellId: D });
      x(g.build.id), $(!1), await R();
    } catch (g) {
      if (g instanceof P && g.code === "busy") {
        const N = g.body.running;
        S(`The cauldron is busy with ${(N == null ? void 0 : N.appName) || (N == null ? void 0 : N.id) || "another build"}. Wait for it, or cancel it first.`);
      } else
        S(g instanceof Error ? g.message : "Could not start the build.");
    } finally {
      M(!1);
    }
  }
  async function ne() {
    _(!0);
    try {
      await C.post("/docs/sync"), p(await C.get("/docs/status"));
    } finally {
      _(!1);
    }
  }
  const ae = /* @__PURE__ */ a("div", { className: "cj-main cj-stack", "aria-label": "New app", children: [
    /* @__PURE__ */ a(oe, { value: y, onChange: v, onPlan: ee, disabled: X, error: E, children: [
      /* @__PURE__ */ a("div", { className: "cj-row cj-small", children: [
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ e(w, { name: "ingredients" }),
          ": ",
          /* @__PURE__ */ e("strong", { children: be(j, c) })
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-link", "aria-expanded": B, onClick: () => $((g) => !g), children: B ? "Hide parts" : "Edit parts" })
      ] }),
      /* @__PURE__ */ e(me, { spells: h, onPick: Z, picked: D })
    ] }),
    B && /* @__PURE__ */ e(
      pe,
      {
        all: c,
        value: j,
        added: k,
        onChange: (g, N) => {
          o(g), l(N);
        }
      }
    )
  ] });
  return /* @__PURE__ */ a("div", { className: "conjure", "data-mode": s, style: ge(s), children: [
    /* @__PURE__ */ e("style", { children: fe }),
    /* @__PURE__ */ a("header", { className: "cj-row cj-header", children: [
      /* @__PURE__ */ a("h1", { children: [
        /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": d.some((g) => g.status === "running"), "aria-hidden": "true", children: /* @__PURE__ */ e(G, { size: 22 }) }),
        " ",
        /* @__PURE__ */ e(w, { name: "builder" })
      ] }),
      (r == null ? void 0 : r.stale) && /* @__PURE__ */ a("div", { role: "status", className: "cj-row cj-warn cj-small", children: [
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ e(w, { name: "docs" }),
          " are over ",
          r.staleDays,
          " days old."
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: ne, disabled: A, children: A ? "Syncing…" : "Sync docs" })
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "cj-shell", children: [
      /* @__PURE__ */ a("aside", { className: "cj-rail cj-stack", "aria-label": "Builds", children: [
        /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", onClick: () => {
          x(null), S(null);
        }, "aria-pressed": T === null, children: [
          /* @__PURE__ */ e(ce, { size: 16, "aria-hidden": "true" }),
          " New app"
        ] }),
        t == null ? void 0 : t(d, x, () => {
          R().catch(() => {
          });
        }, T)
      ] }),
      T && n ? n(T, () => {
        R().catch(() => {
        });
      }) : /* @__PURE__ */ a(I, { children: [
        ae,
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
function ke({ buildId: n, slotKey: t, canReply: s, questions: c, onReply: i, version: h }) {
  const [m, r] = u([]), [p, d] = u(""), [f, j] = u(!1), o = V(null);
  F(() => {
    C.get(`/builds/${n}/messages?limit=30`).then((l) => r(l.messages ?? [])).catch(() => r([]));
  }, [n, h]), F(() => {
    o.current && (o.current.scrollTop = o.current.scrollHeight);
  }, [m]);
  async function k() {
    j(!0);
    try {
      await i(p), d("");
    } finally {
      j(!1);
    }
  }
  return /* @__PURE__ */ a("section", { className: "cj-chat cj-panel cj-stack", "aria-label": "Chat with the build agent", children: [
    /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
      /* @__PURE__ */ e("strong", { children: "Conversation" }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: /* @__PURE__ */ e("a", { href: `/chat?sid=${encodeURIComponent(t)}`, children: "Open the full chat" }) })
    ] }),
    c && c.length > 0 && /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "Questions", children: c.map((l, y) => /* @__PURE__ */ a("p", { children: [
      /* @__PURE__ */ e("strong", { children: l.question }),
      /* @__PURE__ */ e("br", {}),
      /* @__PURE__ */ a("span", { className: "cj-muted", children: [
        "Recommended: ",
        l.recommended
      ] })
    ] }, y)) }),
    /* @__PURE__ */ e("ul", { className: "cj-stack cj-messages", ref: o, children: m.slice(-30).map((l, y) => /* @__PURE__ */ e("li", { className: l.role === "user" ? "cj-muted" : void 0, children: (l.content ?? l.text ?? "").slice(0, 600) }, y)) }),
    s && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Reply", value: p, onChange: (l) => d(l.target.value), placeholder: "Answer the questions" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: k, disabled: !p.trim() || f, children: "Send" })
    ] })
  ] });
}
function Ne({ findings: n, round: t }) {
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
      /* @__PURE__ */ e("tbody", { children: n.map((s, c) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { className: s.severity === "error" ? "cj-error" : "cj-warn", children: s.rule }),
        /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("code", { children: s.path }) }),
        /* @__PURE__ */ e("td", { children: s.message })
      ] }, c)) })
    ] })
  ] });
}
const U = L[5];
function we({ build: n, permissions: t, pageRoute: s, onChanged: c }) {
  const i = q(), [h, m] = u(!1), [r, p] = u(!1), [d, f] = u(!1), [j, o] = u(null), [k, l] = u(null), [y, v] = u(!1), [D, b] = u(!1);
  if (n.status === "failed" || n.status === "cancelled") return null;
  const T = n.status === "installed", x = [`kirocrew app install ${n.sourcePath}`, `kirocrew app enable ${n.appName}`, `kirocrew app dev ${n.appName}`];
  async function B(E, S = {}) {
    v(!0), l(null);
    try {
      const A = await C.post(E, S);
      o(A.handOff ?? null), f(!1), c();
    } catch (A) {
      A instanceof P && A.code === "name_clash" ? f(!0) : A instanceof P ? l({ text: A.message, commands: A.body.commands }) : l({ text: "Something went wrong." });
    } finally {
      v(!1);
    }
  }
  async function $(E) {
    var S;
    try {
      await ((S = navigator.clipboard) == null ? void 0 : S.writeText(E)), b(!0);
    } catch {
      b(!1);
    }
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Install", children: [
    /* @__PURE__ */ e("h3", { children: /* @__PURE__ */ e(w, { themed: U.themed, plain: U.plain }) }),
    T ? /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("span", { className: "cj-ok", children: "Installed and enabled." }),
      s && /* @__PURE__ */ e("button", { className: "cj-primary", onClick: () => i(s), children: "Open app" })
    ] }) : j ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { children: [
        "Crew lets only you, the owner, ",
        j.verb,
        " apps. Do this, then press Done:"
      ] }),
      /* @__PURE__ */ e("ol", { children: j.steps.map((E, S) => /* @__PURE__ */ e("li", { children: E }, S)) }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("code", { children: j.sourcePath }),
        /* @__PURE__ */ e(
          "button",
          {
            className: "cj-primary",
            onClick: async () => {
              await $(j.sourcePath), i(j.appStoreRoute);
            },
            children: "Copy path and open the App Store"
          }
        ),
        D && /* @__PURE__ */ e("span", { className: "cj-ok", children: "Path copied. Paste it in Sources → Install from a local directory." })
      ] }),
      /* @__PURE__ */ a("details", { children: [
        /* @__PURE__ */ e("summary", { children: "Or use a terminal on the Crew host" }),
        /* @__PURE__ */ e("pre", { children: j.commands.join(`
`) })
      ] }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: y, onClick: () => B(`/builds/${n.id}/${j.verb}/confirm`), children: "Done" })
    ] }) : r ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "No problem. To install it later, run:" }),
      /* @__PURE__ */ e("pre", { children: x.join(`
`) })
    ] }) : d ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { className: "cj-warn", children: [
        "An app named ",
        n.appName,
        " is already installed. Replace it?"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: y, onClick: () => B(`/builds/${n.id}/install`, { replaceExisting: !0 }), children: "Yes, replace it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => {
          f(!1), p(!0);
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
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: y || h, onClick: () => {
          m(!0), B(`/builds/${n.id}/install`);
        }, children: "Yes, install it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => p(!0), children: "Not now" })
      ] })
    ] }),
    k && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error cj-stack", children: [
      /* @__PURE__ */ e("p", { children: k.text }),
      k.commands && /* @__PURE__ */ e("pre", { children: k.commands.join(`
`) })
    ] })
  ] });
}
const ve = { build: "cj-ok", unchecked: "cj-warn", "not built": "cj-error" };
function xe({ plan: n, onApprove: t, onAskChanges: s, nameClash: c, busy: i }) {
  const [h, m] = u(""), [r, p] = u("");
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
      /* @__PURE__ */ e("tbody", { children: n.contributions.map((d, f) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { children: d.ingredient }),
        /* @__PURE__ */ e("td", { className: ve[d.label], children: d.label }),
        /* @__PURE__ */ a("td", { children: [
          d.summary,
          d.reason && /* @__PURE__ */ e("div", { className: "cj-muted", children: d.reason }),
          d.docRef && /* @__PURE__ */ e("code", { className: "cj-muted", children: d.docRef })
        ] })
      ] }, f)) })
    ] }),
    /* @__PURE__ */ a("div", { children: [
      /* @__PURE__ */ e("strong", { children: "Permissions it will declare" }),
      n.permissions.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted", children: "None." }) : /* @__PURE__ */ e("ul", { children: n.permissions.map((d, f) => /* @__PURE__ */ a("li", { children: [
        /* @__PURE__ */ e("code", { children: d.field }),
        ": ",
        d.why,
        d.advisory && /* @__PURE__ */ e("span", { className: "cj-tag", style: { marginLeft: 6 }, children: "advisory: not enforced by Crew yet" })
      ] }, f)) })
    ] }),
    n.notBuilt.length > 0 && /* @__PURE__ */ a("div", { children: [
      /* @__PURE__ */ e("strong", { children: "Not built" }),
      /* @__PURE__ */ e("ul", { children: n.notBuilt.map((d, f) => /* @__PURE__ */ a("li", { children: [
        d.feature,
        ": ",
        d.reason
      ] }, f)) })
    ] }),
    n.credentials && n.credentials.length > 0 && /* @__PURE__ */ a("p", { className: "cj-warn", children: [
      "You will supply: ",
      n.credentials.map((d) => `${d.name} (${d.where})`).join(", ")
    ] }),
    n.suggestions && n.suggestions.length > 0 && /* @__PURE__ */ e("ul", { className: "cj-muted", children: n.suggestions.map((d, f) => /* @__PURE__ */ a("li", { children: [
      "Suggestion: ",
      d
    ] }, f)) }),
    n.filesToChange && n.filesToChange.length > 0 && /* @__PURE__ */ a("p", { children: [
      "Files that will change: ",
      /* @__PURE__ */ e("code", { children: n.filesToChange.join(", ") }),
      n.bump && /* @__PURE__ */ a(I, { children: [
        " (version bump: ",
        n.bump,
        ")"
      ] })
    ] }),
    c ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { className: "cj-warn", children: [
        "An app named ",
        n.name,
        " already exists. Pick a new name, or make a new version of it."
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("input", { type: "text", "aria-label": "New app name", value: r, onChange: (d) => p(d.target.value), placeholder: "new-app-name" }),
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !r || i, onClick: () => t({ rename: r }), children: "Use this name" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: i, onClick: () => t({ asNewVersion: !0 }), children: "Make a new version" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-primary", disabled: i, onClick: () => t(), children: "Approve plan" }) }),
    /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Ask for plan changes", value: h, onChange: (d) => m(d.target.value), placeholder: "Ask for changes to the plan" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: !h.trim() || i, onClick: () => {
        s(h), m("");
      }, children: "Ask for changes" })
    ] })
  ] });
}
function Ce({ report: n }) {
  return /* @__PURE__ */ a("details", { className: "cj-panel", "aria-label": "Build report", children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(w, { name: "report" }) }),
    /* @__PURE__ */ e(se, { content: n })
  ] });
}
function H(n, t) {
  const s = L.findIndex((c) => c.id === n.stage);
  return t < s ? "done" : t > s ? "todo" : n.status === "failed" || n.status === "cancelled" ? "failed" : n.status === "installed" || n.status === "passed" && n.stage === "report" ? "done" : "current";
}
function Se({ build: n }) {
  const t = n.status === "running";
  return /* @__PURE__ */ a("div", { className: "cj-row", "aria-label": "Build stages", children: [
    /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": t, "aria-hidden": "true", children: /* @__PURE__ */ e(G, { size: 22 }) }),
    /* @__PURE__ */ e("ol", { className: "cj-stages", children: L.map((s, c) => /* @__PURE__ */ e("li", { className: "cj-stage", "data-state": H(n, c), "aria-current": H(n, c) === "current" ? "step" : void 0, children: /* @__PURE__ */ e(w, { themed: s.themed, plain: s.plain }) }, s.id)) }),
    n.stage === "fix" && /* @__PURE__ */ a("span", { className: "cj-warn", children: [
      "Fix round ",
      n.fixRound,
      " of 3"
    ] })
  ] });
}
const Te = 2e3;
function Ae({ buildId: n, onChanged: t, pollMs: s = Te }) {
  const [c, i] = u(null), [h, m] = u(null), [r, p] = u(null), [d, f] = u(!1), j = V(null), o = K(async () => {
    const b = await C.get(`/builds/${n}`);
    return i(b), b;
  }, [n]);
  F(() => {
    let b = !0;
    async function T() {
      try {
        const x = await o();
        b && x.build.status === "running" ? j.current = setTimeout(T, s) : b && t();
      } catch {
        b && m("Could not load this build.");
      }
    }
    return T(), () => {
      b = !1, j.current && clearTimeout(j.current);
    };
  }, [o, s, t]);
  async function k(b, T = {}) {
    f(!0), m(null);
    try {
      await C.post(b, T), p(null), (await o()).build.status === "running" && (j.current = setTimeout(function B() {
        o().then(($) => {
          $.build.status === "running" ? j.current = setTimeout(B, s) : t();
        });
      }, s));
    } catch (x) {
      x instanceof P && x.code === "name_exists" ? p({ choices: x.body.choices ?? [] }) : m(x instanceof Error ? x.message : "Something went wrong.");
    } finally {
      f(!1);
    }
  }
  if (!c) return /* @__PURE__ */ e("section", { className: "cj-main cj-panel", children: h ?? "Loading the build…" });
  const l = c.build, y = l.stage === "plan" && l.status === "waiting_user", v = (l.status === "passed" || l.status === "installed") && l.stage !== "plan", D = l.status === "running" && !c.findings;
  return /* @__PURE__ */ a(I, { children: [
    /* @__PURE__ */ a("div", { className: "cj-main cj-stack", "aria-label": "Current build", children: [
      /* @__PURE__ */ a("div", { className: "cj-panel cj-stack", children: [
        /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("strong", { children: l.appName ?? "New app" }),
          /* @__PURE__ */ a("div", { className: "cj-row", children: [
            (l.status === "running" || l.status === "waiting_user") && /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: d, onClick: () => k(`/builds/${l.id}/cancel`), children: "Cancel build" }),
            l.status === "failed" && (l.failure ?? "").includes("did not finish") && /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: d, onClick: () => k(`/builds/${l.id}/retry`), children: "Try again" })
          ] })
        ] }),
        /* @__PURE__ */ e(Se, { build: l }),
        l.failure && /* @__PURE__ */ a("p", { className: "cj-error", children: [
          "Stopped: ",
          l.failure
        ] }),
        l.status === "cancelled" && /* @__PURE__ */ e("p", { className: "cj-muted", children: "Cancelled. Files were kept; nothing was installed." }),
        h && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: h })
      ] }),
      y && l.plan && /* @__PURE__ */ e(
        xe,
        {
          plan: l.plan,
          busy: d,
          nameClash: r,
          onApprove: (b) => k(`/builds/${l.id}/approve`, b ?? {}),
          onAskChanges: (b) => k(`/builds/${l.id}/messages`, { text: b })
        }
      ),
      y && l.planErrors && l.planErrors.length > 0 && /* @__PURE__ */ a("section", { className: "cj-panel cj-error", children: [
        "The plan did not match the schema: ",
        l.planErrors.join("; ")
      ] }),
      D && /* @__PURE__ */ e("p", { className: "cj-panel cj-muted", children: "Working on it. The chat on the right shows each step." }),
      v && /* @__PURE__ */ e(we, { build: l, permissions: c.permissions ?? {}, pageRoute: c.pageRoute, onChanged: () => {
        o(), t();
      } }),
      c.findings && !y && (!v || c.findings.findings.length > 0) && /* @__PURE__ */ e(Ne, { findings: c.findings.findings, round: c.findings.round }),
      c.report && /* @__PURE__ */ e(Ce, { report: c.report })
    ] }),
    /* @__PURE__ */ e(
      ke,
      {
        buildId: l.id,
        slotKey: l.slotKey,
        version: l.updatedAt,
        canReply: y,
        questions: l.questions,
        onReply: (b) => k(`/builds/${l.id}/messages`, { text: b })
      }
    )
  ] });
}
function Be({ build: n, installed: t, onClose: s, onDone: c }) {
  const i = q(), [h, m] = u(!1), [r, p] = u(!1), [d, f] = u(null), [j, o] = u(null);
  async function k(l, y = {}) {
    p(!0), o(null);
    try {
      const v = await C.post(l, y);
      v.handOff ? f(v.handOff) : c();
    } catch (v) {
      o(v instanceof P ? { text: v.message, commands: v.body.commands } : { text: "Something went wrong." });
    } finally {
      p(!1);
    }
  }
  return /* @__PURE__ */ a("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "cj-uninstall-title", className: "cj-panel cj-stack", children: [
    /* @__PURE__ */ a("h3", { id: "cj-uninstall-title", children: [
      /* @__PURE__ */ e(w, { name: "uninstall" }),
      " ",
      n.appName,
      "?"
    ] }),
    d ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "Crew lets only you, the owner, uninstall apps. Do this, then press Done:" }),
      /* @__PURE__ */ e("ol", { children: d.steps.map((l, y) => /* @__PURE__ */ e("li", { children: l }, y)) }),
      /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => i("/apps/library"), children: "Open Apps → Library" }) }),
      /* @__PURE__ */ e("pre", { children: d.commands.join(`
`) }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: r, onClick: () => k(`/builds/${n.id}/uninstall/confirm`), children: "Done" })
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
        h ? /* @__PURE__ */ e("li", { className: "cj-warn", children: "delete its source folder; this cannot be undone" }) : /* @__PURE__ */ e("li", { children: "keep its source folder and build report" })
      ] }),
      /* @__PURE__ */ a("label", { className: "cj-row", children: [
        /* @__PURE__ */ e("input", { type: "checkbox", checked: h, onChange: (l) => m(l.target.checked) }),
        "Also delete the source"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: r, onClick: () => k(`/builds/${n.id}/uninstall`, { deleteSource: h }), children: "Yes, remove it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: s, children: "Keep it" })
      ] })
    ] }),
    j && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error", children: [
      /* @__PURE__ */ e("p", { children: j.text }),
      j.commands && /* @__PURE__ */ e("pre", { children: j.commands.join(`
`) })
    ] })
  ] });
}
const Ee = {
  running: "Working",
  waiting_user: "Waiting for you",
  passed: "Passed",
  failed: "Failed",
  cancelled: "Cancelled",
  installed: "Installed"
};
function Pe({ builds: n, onOpen: t, refresh: s, selected: c = null }) {
  const [i, h] = u(null), [m, r] = u(""), [p, d] = u(null);
  async function f() {
    if (i) {
      d(null);
      try {
        if (i.kind === "change") {
          const o = await C.post(`/builds/${i.build.id}/change`, { description: m });
          t(o.build.id);
        } else if (i.kind === "copy") {
          const o = await C.post(`/builds/${i.build.id}/copy`, { target: m });
          d(`Copied to ${o.copiedTo}`);
        }
        h(null), r(""), s();
      } catch (o) {
        d(o instanceof P ? o.message : "Something went wrong.");
      }
    }
  }
  const j = (o) => o.status === "passed" || o.status === "installed";
  return /* @__PURE__ */ a("section", { className: "cj-stack cj-tight", "aria-labelledby": "cj-past-builds", children: [
    /* @__PURE__ */ e("h2", { id: "cj-past-builds", className: "cj-small", children: /* @__PURE__ */ e(w, { name: "pastBuilds" }) }),
    n.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted cj-small", children: "Nothing built yet." }) : /* @__PURE__ */ e("ul", { className: "cj-builds", children: n.map((o) => /* @__PURE__ */ a("li", { "data-selected": c === o.id, children: [
      /* @__PURE__ */ a("button", { className: "cj-build", "aria-current": c === o.id ? "true" : void 0, onClick: () => t(o.id), children: [
        /* @__PURE__ */ e("strong", { children: o.appName ?? o.id }),
        /* @__PURE__ */ a("span", { className: "cj-muted cj-small", children: [
          o.status === "removed" ? /* @__PURE__ */ e(w, { name: "removed" }) : Ee[o.status] ?? o.status,
          o.version ? ` · ${o.version}` : ""
        ] })
      ] }),
      c === o.id && /* @__PURE__ */ a("div", { className: "cj-row cj-small", children: [
        j(o) && /* @__PURE__ */ a(I, { children: [
          /* @__PURE__ */ e("button", { className: "cj-link", onClick: () => {
            h({ kind: "change", build: o }), r("");
          }, children: "Change this app" }),
          /* @__PURE__ */ e("button", { className: "cj-link", onClick: () => {
            h({ kind: "copy", build: o }), r("");
          }, children: "Copy source" })
        ] }),
        o.status !== "removed" && o.status !== "running" && o.appName && /* @__PURE__ */ e("button", { className: "cj-link cj-error", onClick: () => h({ kind: "uninstall", build: o }), children: /* @__PURE__ */ e(w, { name: "uninstall" }) })
      ] })
    ] }, o.id)) }),
    i && i.kind !== "uninstall" && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          "aria-label": i.kind === "change" ? "Describe the change" : "Folder to copy to",
          placeholder: i.kind === "change" ? "What should change?" : "/Users/you/Projects/my-app",
          value: m,
          onChange: (o) => r(o.target.value)
        }
      ),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !m.trim(), onClick: f, children: i.kind === "change" ? "Plan the change" : "Copy" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => h(null), children: "Close" })
    ] }),
    (i == null ? void 0 : i.kind) === "uninstall" && /* @__PURE__ */ e(
      Be,
      {
        build: i.build,
        installed: i.build.status === "installed",
        onClose: () => h(null),
        onDone: () => {
          h(null), s();
        }
      }
    ),
    p && /* @__PURE__ */ e("p", { role: "status", children: p })
  ] });
}
function Ie() {
  return /* @__PURE__ */ e(
    ye,
    {
      renderBuild: (n, t) => /* @__PURE__ */ e(Ae, { buildId: n, onChanged: t }, n),
      renderCrypt: (n, t, s, c) => /* @__PURE__ */ e(Pe, { builds: n, onOpen: t, refresh: s, selected: c })
    }
  );
}
export {
  Ie as default
};
