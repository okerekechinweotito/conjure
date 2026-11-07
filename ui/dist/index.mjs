import { jsxs as a, jsx as e, Fragment as O } from "react/jsx-runtime";
import { useState as u, useCallback as G, useEffect as L, useRef as K } from "react";
import { WandSparkles as te, Ghost as J, Plus as re, MessageSquare as ie } from "lucide-react";
import { useTheme as se, useNavigate as M, ChatEmbed as Y } from "@kirocrew/app-sdk";
import { MarkdownRenderer as le } from "@kirocrew/app-sdk/ui";
const oe = "/apps/conjure/api";
class P extends Error {
  constructor(c, i) {
    super(String(i.error ?? `HTTP ${c}`)), this.status = c, this.code = String(i.code ?? ""), this.body = i;
  }
}
async function q(n, c, i) {
  const t = await fetch(`${oe}${c}`, {
    method: n,
    credentials: "same-origin",
    headers: i === void 0 ? {} : { "Content-Type": "application/json" },
    body: i === void 0 ? void 0 : JSON.stringify(i)
  }), s = await t.json().catch(() => ({}));
  if (!t.ok) throw new P(t.status, s);
  return s;
}
const C = {
  get: (n) => q("GET", n),
  post: (n, c = {}) => q("POST", n, c)
}, de = {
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
function N(n) {
  const { themed: c, plain: i } = n.name ? de[n.name] : { themed: n.themed, plain: n.plain }, t = n.as ?? "span";
  return /* @__PURE__ */ a(t, { className: "cj-label", title: i, children: [
    /* @__PURE__ */ e("span", { className: "cj-label-themed", children: c }),
    /* @__PURE__ */ a("span", { className: "cj-label-plain", children: [
      " (",
      i,
      ")"
    ] })
  ] });
}
function ue({ value: n, onChange: c, onPlan: i, disabled: t, error: s, children: h }) {
  const m = R[0];
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-labelledby": "cj-description", children: [
    /* @__PURE__ */ e("label", { htmlFor: "cj-description-text", id: "cj-description", children: /* @__PURE__ */ e(N, { name: "description", as: "h2" }) }),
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
    h,
    s && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: s }),
    /* @__PURE__ */ e("div", { className: "cj-row", style: { justifyContent: "flex-end" }, children: /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", onClick: i, disabled: t, children: [
      /* @__PURE__ */ e(te, { size: 16, "aria-hidden": "true" }),
      /* @__PURE__ */ e(N, { themed: m.themed, plain: m.plain })
    ] }) })
  ] });
}
const he = {
  "self-managed": "Conjure checks the files and the registration code, but cannot start your program. Start it yourself and confirm it appears in Apps → Library.",
  "client-install": "Conjure checks the install command for syntax errors, but cannot run it on your machine. Run the steps yourself.",
  "native-launcher": "Conjure checks the open command, but cannot build or open native programs. Click Open in Apps → Library yourself."
};
function pe({ items: n, selected: c, onToggle: i }) {
  const t = n.filter((s) => c.includes(s.id));
  return /* @__PURE__ */ a("details", { className: "cj-panel", children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(N, { name: "advanced" }) }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "Advanced parts", children: n.map((s) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: c.includes(s.id), onChange: () => i(s.id) }),
      /* @__PURE__ */ e("strong", { children: s.label }),
      /* @__PURE__ */ e("span", { className: "cj-tag", children: "not fully checked" }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: s.reason })
    ] }, s.id)) }),
    t.length > 0 && /* @__PURE__ */ a("div", { role: "note", className: "cj-warn cj-stack", children: [
      /* @__PURE__ */ e("strong", { children: "Checks Conjure will skip, and what you must test yourself:" }),
      t.map((s) => /* @__PURE__ */ a("p", { children: [
        s.label,
        ": ",
        he[s.id] ?? s.reason
      ] }, s.id))
    ] })
  ] });
}
function Q(n, c) {
  var h, m;
  const i = Object.fromEntries(c.map((r) => [r.id, r])), t = [...new Set(n)], s = {};
  for (let r = 0; r < t.length; r++)
    for (const p of ((h = i[t[r]]) == null ? void 0 : h.needs) ?? [])
      t.includes(p) || (t.push(p), s[p] = `${i[t[r]].label} needs a ${((m = i[p]) == null ? void 0 : m.label.toLowerCase()) ?? p}`);
  return { ids: t, added: s };
}
const me = ["macos", "linux", "windows"];
function je({ all: n, value: c, onChange: i, added: t }) {
  const s = n.filter((r) => r.level === "full"), h = n.filter((r) => r.level === "unchecked");
  function m(r) {
    const p = c.ingredients.includes(r) ? c.ingredients.filter((g) => g !== r) : [...c.ingredients, r], l = Q(p, n);
    i({ ...c, ingredients: l.ids, letConjureDecide: !1 }, l.added);
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-labelledby": "cj-ingredients", children: [
    /* @__PURE__ */ e("h2", { id: "cj-ingredients", children: /* @__PURE__ */ e(N, { name: "ingredients" }) }),
    /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "checkbox",
          checked: c.letConjureDecide,
          onChange: (r) => i({ ...c, letConjureDecide: r.target.checked, ingredients: r.target.checked ? [] : c.ingredients }, {})
        }
      ),
      "Let Conjure decide which parts the app needs"
    ] }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "App parts", children: s.map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: c.ingredients.includes(r.id), onChange: () => m(r.id) }),
      /* @__PURE__ */ e("strong", { children: r.label }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: r.explain }),
      t[r.id] && /* @__PURE__ */ a("span", { className: "cj-ok", children: [
        "Added: ",
        t[r.id]
      ] })
    ] }, r.id)) }),
    /* @__PURE__ */ e(pe, { items: h, selected: c.ingredients, onToggle: m }),
    /* @__PURE__ */ a("fieldset", { className: "cj-stack", children: [
      /* @__PURE__ */ e("legend", { children: "Options" }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Backend runtime", children: [
        "Backend runtime:",
        ["python", "node"].map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-runtime", checked: c.backendRuntime === r, onChange: () => i({ ...c, backendRuntime: r }, t) }),
          r === "python" ? "Python" : "Node"
        ] }, r))
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "group", "aria-label": "Supported systems", children: [
        "Runs on:",
        me.map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e(
            "input",
            {
              type: "checkbox",
              checked: c.os.includes(r),
              onChange: () => i({ ...c, os: c.os.includes(r) ? c.os.filter((p) => p !== r) : [...c.os, r] }, t)
            }
          ),
          r === "macos" ? "macOS" : r[0].toUpperCase() + r.slice(1)
        ] }, r))
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Lifecycle", children: [
        "Managed by:",
        ["gateway", "app"].map((r) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-lifecycle", checked: c.lifecycle === r, onChange: () => i({ ...c, lifecycle: r }, t) }),
          r === "gateway" ? "Crew (recommended)" : "The app itself"
        ] }, r))
      ] })
    ] })
  ] });
}
function ge({ spells: n, onPick: c, picked: i }) {
  return n.length === 0 ? null : /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", "aria-labelledby": "cj-starters", children: [
    /* @__PURE__ */ e("span", { id: "cj-starters", className: "cj-small", children: /* @__PURE__ */ e(N, { name: "starters" }) }),
    /* @__PURE__ */ e("ul", { className: "cj-chips", children: n.map((t) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ e("button", { className: "cj-chip", title: t.summary, "aria-pressed": i === t.id, onClick: () => c(t), children: t.name }) }, t.id)) })
  ] });
}
const fe = {
  dark: {
    bg: "#0F0D12",
    // night
    surface: "#1C1822",
    text: "#F3EDE4",
    // bone
    muted: "#B9AFC2",
    accent: "#34D399",
    // emerald, matches Kiro's emerald theme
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
    accent: "#065F46",
    warn: "#6E4B00",
    ghost: "#1B6E44",
    bruise: "#5B2E9E",
    danger: "#A11A1A",
    border: "#B8A88C"
  }
};
function X(n) {
  const c = typeof n == "string" ? n.toLowerCase() : "";
  return c === "light" || c.endsWith("-light") ? "light" : c === "dark" || c.endsWith("-dark") ? "dark" : (typeof document < "u" ? document.documentElement.dataset.mode : void 0) === "light" ? "light" : "dark";
}
function be(n) {
  return Object.fromEntries(Object.entries(fe[X(n)]).map(([c, i]) => [`--cj-${c}`, i]));
}
const ye = ".conjure{background:var(--cj-bg);color:var(--cj-text);height:100%;min-height:520px;font-family:inherit;padding:16px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px}.conjure .cj-header{justify-content:space-between;flex:none}.conjure .cj-header h1{margin:0;font-size:1.25em}.conjure .cj-shell{flex:1;min-height:0;display:grid;grid-template-columns:220px minmax(0,1fr) minmax(280px,360px);gap:12px}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{min-height:0;overflow-y:auto}.conjure .cj-chat{display:flex;flex-direction:column;gap:10px}.conjure .cj-messages{flex:1;min-height:0;overflow-y:auto;list-style:none;padding:0;margin:0}.conjure .cj-chat{padding:10px;overflow:hidden}.conjure .cj-embed{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}.conjure .cj-embed>*{flex:1;min-height:0}.conjure .cj-questions{display:flex;flex-direction:column;gap:8px;padding:8px 4px}.conjure .cj-question{display:flex;flex-direction:column;align-items:flex-start;gap:4px}.conjure .cj-bubble{border:1px solid var(--cj-border);border-radius:10px;padding:8px 10px;white-space:pre-wrap}.conjure .cj-bubble-user{align-self:flex-end;background:var(--cj-bg);color:var(--cj-muted)}.conjure button.cj-primary.cj-small{padding:5px 10px}@media (max-width: 900px){.conjure{height:auto}.conjure .cj-shell{grid-template-columns:1fr}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{overflow:visible}}.conjure .cj-small{font-size:.85em}.conjure .cj-tight{gap:6px}.conjure h2.cj-small{margin:4px 0 0}.conjure .cj-chips,.conjure .cj-builds{list-style:none;padding:0;margin:0;display:flex;gap:6px}.conjure .cj-chips{flex-wrap:wrap}.conjure .cj-builds{flex-direction:column}.conjure button.cj-chip{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:999px;padding:4px 10px;font:inherit;font-size:.85em;cursor:pointer}.conjure button.cj-chip[aria-pressed=true]{border-color:var(--cj-ghost);color:var(--cj-ghost)}.conjure button.cj-build{width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;background:transparent;color:var(--cj-text);border:1px solid transparent;border-radius:8px;padding:6px 8px;font:inherit;cursor:pointer}.conjure button.cj-build:hover{border-color:var(--cj-border)}.conjure button.cj-build[aria-current=true]{background:var(--cj-surface);border-color:var(--cj-border)}.conjure .cj-builds li[data-selected=true]>.cj-row{padding:2px 8px 6px}.conjure button.cj-link{background:none;border:0;padding:0;color:var(--cj-ghost);font:inherit;cursor:pointer;text-decoration:underline}.conjure button.cj-link.cj-error{color:var(--cj-danger)}.conjure button.cj-chip:focus-visible,.conjure button.cj-build:focus-visible,.conjure button.cj-link:focus-visible{outline:2px solid var(--cj-ghost);outline-offset:2px}.conjure *{box-sizing:border-box}.conjure h1,.conjure h2,.conjure h3{color:var(--cj-text);margin:0 0 8px}.conjure .cj-label-plain{color:var(--cj-muted);font-weight:400;font-size:.85em}.conjure .cj-muted{color:var(--cj-muted)}.conjure .cj-panel{background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:12px;padding:16px}.conjure .cj-stack{display:flex;flex-direction:column;gap:12px}.conjure .cj-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.conjure button.cj-primary{background:var(--cj-accent);color:var(--cj-bg);border:0;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer}.conjure button.cj-primary:disabled{opacity:.6;cursor:not-allowed}.conjure button.cj-secondary{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:8px 12px;cursor:pointer}.conjure button:focus-visible,.conjure input:focus-visible,.conjure textarea:focus-visible,.conjure summary:focus-visible{outline:2px solid var(--cj-ghost);outline-offset:2px}.conjure textarea,.conjure input[type=text]{width:100%;background:var(--cj-bg);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:10px;font:inherit}.conjure .cj-tag{display:inline-block;border:1px solid var(--cj-bruise);color:var(--cj-bruise);border-radius:999px;padding:0 8px;font-size:.75em}.conjure .cj-warn{color:var(--cj-warn)}.conjure .cj-ok{color:var(--cj-ghost)}.conjure .cj-error{color:var(--cj-danger)}.conjure .cj-stages{display:flex;gap:6px;flex-wrap:wrap;list-style:none;padding:0;margin:0}.conjure .cj-stage{border:1px solid var(--cj-border);border-radius:8px;padding:6px 10px;color:var(--cj-muted)}.conjure .cj-stage[data-state=done]{color:var(--cj-ghost);border-color:var(--cj-ghost)}.conjure .cj-stage[data-state=current]{color:var(--cj-accent);border-color:var(--cj-accent);font-weight:700}.conjure .cj-stage[data-state=failed]{color:var(--cj-danger);border-color:var(--cj-danger)}.conjure table{width:100%;border-collapse:collapse}.conjure th,.conjure td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--cj-border)}.conjure .cj-with-icon{display:inline-flex;align-items:center;gap:8px}.conjure .cj-ghost{display:inline-flex;vertical-align:middle;color:var(--cj-ghost)}.conjure .cj-ghost[data-running=true]{animation:cj-float 1.4s ease-in-out infinite}@keyframes cj-float{0%,to{transform:translateY(0)}50%{transform:translateY(-3px)}}@media (prefers-reduced-motion: reduce){.conjure .cj-ghost[data-running=true]{animation:none}}", z = { ingredients: [], backendRuntime: "python", os: ["macos", "linux"], lifecycle: "gateway", letConjureDecide: !0 };
function ke(n, c) {
  return n.letConjureDecide || n.ingredients.length === 0 ? "Conjure decides" : n.ingredients.map((i) => {
    var t;
    return ((t = c.find((s) => s.id === i)) == null ? void 0 : t.label) ?? i;
  }).join(", ");
}
function Ne({ renderBuild: n, renderCrypt: c }) {
  var U;
  const i = X((U = se()) == null ? void 0 : U.mode), [t, s] = u([]), [h, m] = u([]), [r, p] = u(null), [l, g] = u([]), [j, o] = u(z), [b, d] = u({}), [w, x] = u(""), [D, y] = u(null), [T, v] = u(null), [B, $] = u(!1), [E, S] = u(null), [A, _] = u(!1), [Z, W] = u(!1), F = G(async () => {
    const k = (await C.get("/builds")).builds ?? [];
    return g(k), k;
  }, []);
  L(() => {
    C.get("/ingredients").then((f) => s(f.ingredients ?? [])).catch(() => S("Could not load the app parts.")), C.get("/spells").then((f) => m(f.spells ?? [])).catch(() => {
    }), C.get("/docs/status").then(p).catch(() => {
    }), F().then((f) => {
      const k = f.find((I) => I.status === "running" || I.status === "waiting_user");
      k && v((I) => I ?? k.id);
    }).catch(() => {
    });
  }, [F]);
  function ee(f) {
    const k = Q(f.ingredients, t);
    x(f.description), o({
      ...z,
      letConjureDecide: !1,
      ingredients: k.ids,
      backendRuntime: f.options.backendRuntime ?? "python",
      os: f.options.os ?? z.os
    }), d(k.added), y(f.id), S(null);
  }
  async function ne() {
    S(null), W(!0);
    try {
      const f = await C.post("/builds", { description: w, selections: j, spellId: D });
      v(f.build.id), $(!1), await F();
    } catch (f) {
      if (f instanceof P && f.code === "busy") {
        const k = f.body.running;
        S(`The cauldron is busy with ${(k == null ? void 0 : k.appName) || (k == null ? void 0 : k.id) || "another build"}. Wait for it, or cancel it first.`);
      } else
        S(f instanceof Error ? f.message : "Could not start the build.");
    } finally {
      W(!1);
    }
  }
  async function ae() {
    _(!0);
    try {
      await C.post("/docs/sync"), p(await C.get("/docs/status"));
    } finally {
      _(!1);
    }
  }
  const ce = /* @__PURE__ */ a("div", { className: "cj-main cj-stack", "aria-label": "New app", children: [
    /* @__PURE__ */ a(ue, { value: w, onChange: x, onPlan: ne, disabled: Z, error: E, children: [
      /* @__PURE__ */ a("div", { className: "cj-row cj-small", children: [
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ e(N, { name: "ingredients" }),
          ": ",
          /* @__PURE__ */ e("strong", { children: ke(j, t) })
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-link", "aria-expanded": B, onClick: () => $((f) => !f), children: B ? "Hide parts" : "Edit parts" })
      ] }),
      /* @__PURE__ */ e(ge, { spells: h, onPick: ee, picked: D })
    ] }),
    B && /* @__PURE__ */ e(
      je,
      {
        all: t,
        value: j,
        added: b,
        onChange: (f, k) => {
          o(f), d(k);
        }
      }
    )
  ] });
  return /* @__PURE__ */ a("div", { className: "conjure", "data-mode": i, style: be(i), children: [
    /* @__PURE__ */ e("style", { children: ye }),
    /* @__PURE__ */ a("header", { className: "cj-row cj-header", children: [
      /* @__PURE__ */ a("h1", { children: [
        /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": l.some((f) => f.status === "running"), "aria-hidden": "true", children: /* @__PURE__ */ e(J, { size: 22 }) }),
        " ",
        /* @__PURE__ */ e(N, { name: "builder" })
      ] }),
      (r == null ? void 0 : r.stale) && /* @__PURE__ */ a("div", { role: "status", className: "cj-row cj-warn cj-small", children: [
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ e(N, { name: "docs" }),
          " are over ",
          r.staleDays,
          " days old."
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: ae, disabled: A, children: A ? "Syncing…" : "Sync docs" })
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "cj-shell", children: [
      /* @__PURE__ */ a("aside", { className: "cj-rail cj-stack", "aria-label": "Builds", children: [
        /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", onClick: () => {
          v(null), S(null);
        }, "aria-pressed": T === null, children: [
          /* @__PURE__ */ e(re, { size: 16, "aria-hidden": "true" }),
          " New app"
        ] }),
        c == null ? void 0 : c(l, v, () => {
          F().catch(() => {
          });
        }, T)
      ] }),
      T && n ? n(T, () => {
        F().catch(() => {
        });
      }) : /* @__PURE__ */ a(O, { children: [
        ce,
        /* @__PURE__ */ a("section", { className: "cj-chat cj-panel", "aria-label": "Chat with the build agent", children: [
          /* @__PURE__ */ e("strong", { children: "Conversation" }),
          /* @__PURE__ */ a("p", { className: "cj-muted", children: [
            /* @__PURE__ */ e(N, { name: "agent" }),
            " talks to you here once you start a plan."
          ] })
        ] })
      ] })
    ] })
  ] });
}
function we({ buildId: n, slotKey: c, canReply: i, questions: t, onReply: s, version: h }) {
  const m = M(), p = i && t && t.length > 0 ? /* @__PURE__ */ e("div", { className: "cj-questions", role: "group", "aria-label": "Questions", children: t.map((l, g) => /* @__PURE__ */ a("div", { className: "cj-question", children: [
    /* @__PURE__ */ e("strong", { children: l.question }),
    /* @__PURE__ */ a("button", { className: "cj-chip", onClick: () => s(l.recommended), title: "Send the recommended answer", children: [
      "Use recommended: ",
      l.recommended
    ] })
  ] }, g)) }) : null;
  return /* @__PURE__ */ a("section", { className: "cj-chat cj-panel", "aria-label": "Chat with the build agent", children: [
    /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
      /* @__PURE__ */ e("strong", { children: "Conversation" }),
      /* @__PURE__ */ a("button", { className: "cj-primary cj-small cj-with-icon", onClick: () => m(`/chat?sid=${encodeURIComponent(c)}`), children: [
        /* @__PURE__ */ e(ie, { size: 14, "aria-hidden": "true" }),
        " Open full chat"
      ] })
    ] }),
    Y ? /* @__PURE__ */ e("div", { className: "cj-embed", children: /* @__PURE__ */ e(
      Y,
      {
        slotKey: c,
        frameless: !0,
        startAtBottom: !0,
        hide: ["header"],
        placeholder: i ? "Answer the Conjurer, or ask for changes" : "Message the Conjurer",
        aboveComposer: p,
        onSend: i ? (l) => s(l) : void 0
      }
    ) }) : /* @__PURE__ */ e(xe, { buildId: n, version: h, canReply: i, askBox: p, onReply: s })
  ] });
}
function xe({ buildId: n, version: c, canReply: i, askBox: t, onReply: s }) {
  const [h, m] = u([]), [r, p] = u(""), [l, g] = u(!1), j = K(null);
  L(() => {
    C.get(`/builds/${n}/messages?limit=30`).then((b) => m(b.messages ?? [])).catch(() => m([]));
  }, [n, c]), L(() => {
    j.current && (j.current.scrollTop = j.current.scrollHeight);
  }, [h]);
  async function o() {
    g(!0);
    try {
      await s(r), p("");
    } finally {
      g(!1);
    }
  }
  return /* @__PURE__ */ a(O, { children: [
    /* @__PURE__ */ e("ul", { className: "cj-stack cj-messages", ref: j, children: h.slice(-30).map((b, d) => /* @__PURE__ */ e("li", { className: b.role === "user" ? "cj-bubble cj-bubble-user" : "cj-bubble", children: (b.content ?? b.text ?? "").slice(0, 600) }, d)) }),
    t,
    i && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Reply", value: r, onChange: (b) => p(b.target.value), placeholder: "Answer the questions" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: o, disabled: !r.trim() || l, children: "Send" })
    ] })
  ] });
}
function ve({ findings: n, round: c }) {
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Check findings", children: [
    /* @__PURE__ */ a("h3", { children: [
      /* @__PURE__ */ e(N, { name: "checker" }),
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
      /* @__PURE__ */ e("tbody", { children: n.map((i, t) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { className: i.severity === "error" ? "cj-error" : "cj-warn", children: i.rule }),
        /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("code", { children: i.path }) }),
        /* @__PURE__ */ e("td", { children: i.message })
      ] }, t)) })
    ] })
  ] });
}
const H = R[5];
function Ce({ build: n, permissions: c, pageRoute: i, onChanged: t }) {
  const s = M(), [h, m] = u(!1), [r, p] = u(!1), [l, g] = u(!1), [j, o] = u(null), [b, d] = u(null), [w, x] = u(!1), [D, y] = u(!1);
  if (n.status === "failed" || n.status === "cancelled") return null;
  const T = n.status === "installed", v = [`kirocrew app install ${n.sourcePath}`, `kirocrew app enable ${n.appName}`, `kirocrew app dev ${n.appName}`];
  async function B(E, S = {}) {
    x(!0), d(null);
    try {
      const A = await C.post(E, S);
      o(A.handOff ?? null), g(!1), t();
    } catch (A) {
      A instanceof P && A.code === "name_clash" ? g(!0) : A instanceof P ? d({ text: A.message, commands: A.body.commands }) : d({ text: "Something went wrong." });
    } finally {
      x(!1);
    }
  }
  async function $(E) {
    var S;
    try {
      await ((S = navigator.clipboard) == null ? void 0 : S.writeText(E)), y(!0);
    } catch {
      y(!1);
    }
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Install", children: [
    /* @__PURE__ */ e("h3", { children: /* @__PURE__ */ e(N, { themed: H.themed, plain: H.plain }) }),
    T ? /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("span", { className: "cj-ok", children: "Installed and enabled." }),
      i && /* @__PURE__ */ e("button", { className: "cj-primary", onClick: () => s(i), children: "Open app" })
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
              await $(j.sourcePath), s(j.appStoreRoute);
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
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: w, onClick: () => B(`/builds/${n.id}/${j.verb}/confirm`), children: "Done" })
    ] }) : r ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "No problem. To install it later, run:" }),
      /* @__PURE__ */ e("pre", { children: v.join(`
`) })
    ] }) : l ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { className: "cj-warn", children: [
        "An app named ",
        n.appName,
        " is already installed. Replace it?"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: w, onClick: () => B(`/builds/${n.id}/install`, { replaceExisting: !0 }), children: "Yes, replace it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => {
          g(!1), p(!0);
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
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: w || h, onClick: () => {
          m(!0), B(`/builds/${n.id}/install`);
        }, children: "Yes, install it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => p(!0), children: "Not now" })
      ] })
    ] }),
    b && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error cj-stack", children: [
      /* @__PURE__ */ e("p", { children: b.text }),
      b.commands && /* @__PURE__ */ e("pre", { children: b.commands.join(`
`) })
    ] })
  ] });
}
const Se = { build: "cj-ok", unchecked: "cj-warn", "not built": "cj-error" };
function Te({ plan: n, onApprove: c, onAskChanges: i, nameClash: t, busy: s }) {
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
      /* @__PURE__ */ e("tbody", { children: n.contributions.map((l, g) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { children: l.ingredient }),
        /* @__PURE__ */ e("td", { className: Se[l.label], children: l.label }),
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
      n.bump && /* @__PURE__ */ a(O, { children: [
        " (version bump: ",
        n.bump,
        ")"
      ] })
    ] }),
    t ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { className: "cj-warn", children: [
        "An app named ",
        n.name,
        " already exists. Pick a new name, or make a new version of it."
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("input", { type: "text", "aria-label": "New app name", value: r, onChange: (l) => p(l.target.value), placeholder: "new-app-name" }),
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !r || s, onClick: () => c({ rename: r }), children: "Use this name" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: s, onClick: () => c({ asNewVersion: !0 }), children: "Make a new version" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-primary", disabled: s, onClick: () => c(), children: "Approve plan" }) }),
    /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Ask for plan changes", value: h, onChange: (l) => m(l.target.value), placeholder: "Ask for changes to the plan" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: !h.trim() || s, onClick: () => {
        i(h), m("");
      }, children: "Ask for changes" })
    ] })
  ] });
}
function Ae({ report: n }) {
  return /* @__PURE__ */ a("details", { className: "cj-panel", "aria-label": "Build report", children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(N, { name: "report" }) }),
    /* @__PURE__ */ e(le, { content: n })
  ] });
}
function V(n, c) {
  const i = R.findIndex((t) => t.id === n.stage);
  return c < i ? "done" : c > i ? "todo" : n.status === "failed" || n.status === "cancelled" ? "failed" : n.status === "installed" || n.status === "passed" && n.stage === "report" ? "done" : "current";
}
function Be({ build: n }) {
  const c = n.status === "running";
  return /* @__PURE__ */ a("div", { className: "cj-row", "aria-label": "Build stages", children: [
    /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": c, "aria-hidden": "true", children: /* @__PURE__ */ e(J, { size: 22 }) }),
    /* @__PURE__ */ e("ol", { className: "cj-stages", children: R.map((i, t) => /* @__PURE__ */ e("li", { className: "cj-stage", "data-state": V(n, t), "aria-current": V(n, t) === "current" ? "step" : void 0, children: /* @__PURE__ */ e(N, { themed: i.themed, plain: i.plain }) }, i.id)) }),
    n.stage === "fix" && /* @__PURE__ */ a("span", { className: "cj-warn", children: [
      "Fix round ",
      n.fixRound,
      " of 3"
    ] })
  ] });
}
const Ee = 2e3;
function Pe({ buildId: n, onChanged: c, pollMs: i = Ee }) {
  const [t, s] = u(null), [h, m] = u(null), [r, p] = u(null), [l, g] = u(!1), j = K(null), o = G(async () => {
    const y = await C.get(`/builds/${n}`);
    return s(y), y;
  }, [n]);
  L(() => {
    let y = !0;
    async function T() {
      try {
        const v = await o();
        y && v.build.status === "running" ? j.current = setTimeout(T, i) : y && c();
      } catch {
        y && m("Could not load this build.");
      }
    }
    return T(), () => {
      y = !1, j.current && clearTimeout(j.current);
    };
  }, [o, i, c]);
  async function b(y, T = {}) {
    g(!0), m(null);
    try {
      await C.post(y, T), p(null), (await o()).build.status === "running" && (j.current = setTimeout(function B() {
        o().then(($) => {
          $.build.status === "running" ? j.current = setTimeout(B, i) : c();
        });
      }, i));
    } catch (v) {
      v instanceof P && v.code === "name_exists" ? p({ choices: v.body.choices ?? [] }) : m(v instanceof Error ? v.message : "Something went wrong.");
    } finally {
      g(!1);
    }
  }
  if (!t) return /* @__PURE__ */ e("section", { className: "cj-main cj-panel", children: h ?? "Loading the build…" });
  const d = t.build, w = d.stage === "plan" && d.status === "waiting_user", x = (d.status === "passed" || d.status === "installed") && d.stage !== "plan", D = d.status === "running" && !t.findings;
  return /* @__PURE__ */ a(O, { children: [
    /* @__PURE__ */ a("div", { className: "cj-main cj-stack", "aria-label": "Current build", children: [
      /* @__PURE__ */ a("div", { className: "cj-panel cj-stack", children: [
        /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("strong", { children: d.appName ?? "New app" }),
          /* @__PURE__ */ a("div", { className: "cj-row", children: [
            (d.status === "running" || d.status === "waiting_user") && /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: l, onClick: () => b(`/builds/${d.id}/cancel`), children: "Cancel build" }),
            d.status === "failed" && (d.failure ?? "").includes("did not finish") && /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: l, onClick: () => b(`/builds/${d.id}/retry`), children: "Try again" })
          ] })
        ] }),
        /* @__PURE__ */ e(Be, { build: d }),
        d.failure && /* @__PURE__ */ a("p", { className: "cj-error", children: [
          "Stopped: ",
          d.failure
        ] }),
        d.status === "cancelled" && /* @__PURE__ */ e("p", { className: "cj-muted", children: "Cancelled. Files were kept; nothing was installed." }),
        h && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: h })
      ] }),
      w && d.plan && /* @__PURE__ */ e(
        Te,
        {
          plan: d.plan,
          busy: l,
          nameClash: r,
          onApprove: (y) => b(`/builds/${d.id}/approve`, y ?? {}),
          onAskChanges: (y) => b(`/builds/${d.id}/messages`, { text: y })
        }
      ),
      w && d.planErrors && d.planErrors.length > 0 && /* @__PURE__ */ a("section", { className: "cj-panel cj-error", children: [
        "The plan did not match the schema: ",
        d.planErrors.join("; ")
      ] }),
      D && /* @__PURE__ */ e("p", { className: "cj-panel cj-muted", children: "Working on it. The chat on the right shows each step." }),
      x && /* @__PURE__ */ e(Ce, { build: d, permissions: t.permissions ?? {}, pageRoute: t.pageRoute, onChanged: () => {
        o(), c();
      } }),
      t.findings && !w && (!x || t.findings.findings.length > 0) && /* @__PURE__ */ e(ve, { findings: t.findings.findings, round: t.findings.round }),
      t.report && /* @__PURE__ */ e(Ae, { report: t.report })
    ] }),
    /* @__PURE__ */ e(
      we,
      {
        buildId: d.id,
        slotKey: d.slotKey,
        version: d.updatedAt,
        canReply: w,
        questions: d.questions,
        onReply: (y) => b(`/builds/${d.id}/messages`, { text: y })
      }
    )
  ] });
}
function De({ build: n, installed: c, onClose: i, onDone: t }) {
  const s = M(), [h, m] = u(!1), [r, p] = u(!1), [l, g] = u(null), [j, o] = u(null);
  async function b(d, w = {}) {
    p(!0), o(null);
    try {
      const x = await C.post(d, w);
      x.handOff ? g(x.handOff) : t();
    } catch (x) {
      o(x instanceof P ? { text: x.message, commands: x.body.commands } : { text: "Something went wrong." });
    } finally {
      p(!1);
    }
  }
  return /* @__PURE__ */ a("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "cj-uninstall-title", className: "cj-panel cj-stack", children: [
    /* @__PURE__ */ a("h3", { id: "cj-uninstall-title", children: [
      /* @__PURE__ */ e(N, { name: "uninstall" }),
      " ",
      n.appName,
      "?"
    ] }),
    l ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "Crew lets only you, the owner, uninstall apps. Do this, then press Done:" }),
      /* @__PURE__ */ e("ol", { children: l.steps.map((d, w) => /* @__PURE__ */ e("li", { children: d }, w)) }),
      /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => s("/apps/library"), children: "Open Apps → Library" }) }),
      /* @__PURE__ */ e("pre", { children: l.commands.join(`
`) }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: r, onClick: () => b(`/builds/${n.id}/uninstall/confirm`), children: "Done" })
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
        h ? /* @__PURE__ */ e("li", { className: "cj-warn", children: "delete its source folder; this cannot be undone" }) : /* @__PURE__ */ e("li", { children: "keep its source folder and build report" })
      ] }),
      /* @__PURE__ */ a("label", { className: "cj-row", children: [
        /* @__PURE__ */ e("input", { type: "checkbox", checked: h, onChange: (d) => m(d.target.checked) }),
        "Also delete the source"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: r, onClick: () => b(`/builds/${n.id}/uninstall`, { deleteSource: h }), children: "Yes, remove it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: i, children: "Keep it" })
      ] })
    ] }),
    j && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error", children: [
      /* @__PURE__ */ e("p", { children: j.text }),
      j.commands && /* @__PURE__ */ e("pre", { children: j.commands.join(`
`) })
    ] })
  ] });
}
const $e = {
  running: "Working",
  waiting_user: "Waiting for you",
  passed: "Passed",
  failed: "Failed",
  cancelled: "Cancelled",
  installed: "Installed"
};
function Fe({ builds: n, onOpen: c, refresh: i, selected: t = null }) {
  const [s, h] = u(null), [m, r] = u(""), [p, l] = u(null);
  async function g() {
    if (s) {
      l(null);
      try {
        if (s.kind === "change") {
          const o = await C.post(`/builds/${s.build.id}/change`, { description: m });
          c(o.build.id);
        } else if (s.kind === "copy") {
          const o = await C.post(`/builds/${s.build.id}/copy`, { target: m });
          l(`Copied to ${o.copiedTo}`);
        }
        h(null), r(""), i();
      } catch (o) {
        l(o instanceof P ? o.message : "Something went wrong.");
      }
    }
  }
  const j = (o) => o.status === "passed" || o.status === "installed";
  return /* @__PURE__ */ a("section", { className: "cj-stack cj-tight", "aria-labelledby": "cj-past-builds", children: [
    /* @__PURE__ */ e("h2", { id: "cj-past-builds", className: "cj-small", children: /* @__PURE__ */ e(N, { name: "pastBuilds" }) }),
    n.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted cj-small", children: "Nothing built yet." }) : /* @__PURE__ */ e("ul", { className: "cj-builds", children: n.map((o) => /* @__PURE__ */ a("li", { "data-selected": t === o.id, children: [
      /* @__PURE__ */ a("button", { className: "cj-build", "aria-current": t === o.id ? "true" : void 0, onClick: () => c(o.id), children: [
        /* @__PURE__ */ e("strong", { children: o.appName ?? o.id }),
        /* @__PURE__ */ a("span", { className: "cj-muted cj-small", children: [
          o.status === "removed" ? /* @__PURE__ */ e(N, { name: "removed" }) : $e[o.status] ?? o.status,
          o.version ? ` · ${o.version}` : ""
        ] })
      ] }),
      t === o.id && /* @__PURE__ */ a("div", { className: "cj-row cj-small", children: [
        j(o) && /* @__PURE__ */ a(O, { children: [
          /* @__PURE__ */ e("button", { className: "cj-link", onClick: () => {
            h({ kind: "change", build: o }), r("");
          }, children: "Change this app" }),
          /* @__PURE__ */ e("button", { className: "cj-link", onClick: () => {
            h({ kind: "copy", build: o }), r("");
          }, children: "Copy source" })
        ] }),
        o.status !== "removed" && o.status !== "running" && o.appName && /* @__PURE__ */ e("button", { className: "cj-link cj-error", onClick: () => h({ kind: "uninstall", build: o }), children: /* @__PURE__ */ e(N, { name: "uninstall" }) })
      ] })
    ] }, o.id)) }),
    s && s.kind !== "uninstall" && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          "aria-label": s.kind === "change" ? "Describe the change" : "Folder to copy to",
          placeholder: s.kind === "change" ? "What should change?" : "/Users/you/Projects/my-app",
          value: m,
          onChange: (o) => r(o.target.value)
        }
      ),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !m.trim(), onClick: g, children: s.kind === "change" ? "Plan the change" : "Copy" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => h(null), children: "Close" })
    ] }),
    (s == null ? void 0 : s.kind) === "uninstall" && /* @__PURE__ */ e(
      De,
      {
        build: s.build,
        installed: s.build.status === "installed",
        onClose: () => h(null),
        onDone: () => {
          h(null), i();
        }
      }
    ),
    p && /* @__PURE__ */ e("p", { role: "status", children: p })
  ] });
}
function Me() {
  return /* @__PURE__ */ e(
    Ne,
    {
      renderBuild: (n, c) => /* @__PURE__ */ e(Pe, { buildId: n, onChanged: c }, n),
      renderCrypt: (n, c, i, t) => /* @__PURE__ */ e(Fe, { builds: n, onOpen: c, refresh: i, selected: t })
    }
  );
}
export {
  Me as default
};
