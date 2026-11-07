import { jsxs as a, jsx as e, Fragment as R } from "react/jsx-runtime";
import { useState as p, useRef as W, useEffect as $, useMemo as xe, useCallback as se, useLayoutEffect as we, Fragment as ye } from "react";
import { WandSparkles as ve, LoaderCircle as Y, Cpu as Ne, ChevronDown as ke, Check as Ce, Ghost as oe, Plus as Ae, MessageSquare as Te, CircleCheck as Se, CircleX as Ee, TriangleAlert as Pe, Pause as Fe, Eye as ze, ChevronRight as De, Pencil as $e, Copy as Be, X as Le, Trash2 as Oe, FolderOpen as Re } from "lucide-react";
import { useTheme as Me, useNavBadge as Ie, useNavigate as K, ChatEmbed as ee } from "@kirocrew/app-sdk";
import { MarkdownRenderer as We } from "@kirocrew/app-sdk/ui";
const _e = "/apps/conjure/api";
class D extends Error {
  constructor(t, r) {
    super(String(r.error ?? `HTTP ${t}`)), this.status = t, this.code = String(r.code ?? ""), this.body = r;
  }
}
async function ne(n, t, r) {
  const l = await fetch(`${_e}${t}`, {
    method: n,
    credentials: "same-origin",
    headers: r === void 0 ? {} : { "Content-Type": "application/json" },
    body: r === void 0 ? void 0 : JSON.stringify(r)
  }), c = await l.json().catch(() => ({}));
  if (!l.ok) throw new D(l.status, c);
  return c;
}
const k = {
  get: (n) => ne("GET", n),
  post: (n, t = {}) => ne("POST", n, t)
}, I = {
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
function A(n) {
  const { themed: t, plain: r } = n.name ? I[n.name] : { themed: n.themed, plain: n.plain }, l = n.as ?? "span";
  return /* @__PURE__ */ a(l, { className: "cj-label", title: r, children: [
    /* @__PURE__ */ e("span", { className: "cj-label-themed", children: t }),
    n.compact ? /* @__PURE__ */ a("span", { className: "cj-sr", children: [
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
function Ue({ value: n, onChange: t, onPlan: r, disabled: l, error: c, children: u }) {
  const m = O[0];
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack cj-fixed", "aria-labelledby": "cj-description", children: [
    /* @__PURE__ */ e("label", { htmlFor: "cj-description-text", id: "cj-description", children: /* @__PURE__ */ e(A, { name: "description", as: "h2" }) }),
    /* @__PURE__ */ e(
      "textarea",
      {
        id: "cj-description-text",
        rows: 4,
        value: n,
        placeholder: "Build me a Kiro Crew app that drafts release notes from my recent commits",
        onChange: (i) => t(i.target.value)
      }
    ),
    u,
    c && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: c }),
    /* @__PURE__ */ e("div", { className: "cj-row", style: { justifyContent: "flex-end" }, children: /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", onClick: r, disabled: l, children: [
      /* @__PURE__ */ e(ve, { size: 16, "aria-hidden": "true" }),
      /* @__PURE__ */ e(A, { themed: m.themed, plain: m.plain })
    ] }) })
  ] });
}
const Ye = {
  "self-managed": "Conjure checks the files and the registration code, but cannot start your program. Start it yourself and confirm it appears in Apps → Library.",
  "client-install": "Conjure checks the install command for syntax errors, but cannot run it on your machine. Run the steps yourself.",
  "native-launcher": "Conjure checks the open command, but cannot build or open native programs. Click Open in Apps → Library yourself."
};
function He({ items: n, selected: t, onToggle: r }) {
  const l = n.filter((c) => t.includes(c.id));
  return /* @__PURE__ */ a("details", { className: "cj-panel", children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(A, { name: "advanced" }) }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "Advanced parts", children: n.map((c) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: t.includes(c.id), onChange: () => r(c.id) }),
      /* @__PURE__ */ e("strong", { children: c.label }),
      /* @__PURE__ */ e("span", { className: "cj-tag", children: "not fully checked" }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: c.reason })
    ] }, c.id)) }),
    l.length > 0 && /* @__PURE__ */ a("div", { role: "note", className: "cj-warn cj-stack", children: [
      /* @__PURE__ */ e("strong", { children: "Checks Conjure will skip, and what you must test yourself:" }),
      l.map((c) => /* @__PURE__ */ a("p", { children: [
        c.label,
        ": ",
        Ye[c.id] ?? c.reason
      ] }, c.id))
    ] })
  ] });
}
function de(n, t) {
  var u, m;
  const r = Object.fromEntries(t.map((i) => [i.id, i])), l = [...new Set(n)], c = {};
  for (let i = 0; i < l.length; i++)
    for (const f of ((u = r[l[i]]) == null ? void 0 : u.needs) ?? [])
      l.includes(f) || (l.push(f), c[f] = `${r[l[i]].label} needs a ${((m = r[f]) == null ? void 0 : m.label.toLowerCase()) ?? f}`);
  return { ids: l, added: c };
}
function Ke({ all: n, value: t, onChange: r, added: l }) {
  const c = n.filter((i) => i.level === "full"), u = n.filter((i) => i.level === "unchecked");
  function m(i) {
    const f = t.ingredients.includes(i) ? t.ingredients.filter((j) => j !== i) : [...t.ingredients, i], o = de(f, n);
    r({ ...t, ingredients: o.ids, letConjureDecide: !1 }, o.added);
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack cj-scrollbox", "aria-labelledby": "cj-ingredients", children: [
    /* @__PURE__ */ e("h2", { id: "cj-ingredients", children: /* @__PURE__ */ e(A, { name: "ingredients" }) }),
    /* @__PURE__ */ a("fieldset", { className: "cj-stack", children: [
      /* @__PURE__ */ e("legend", { children: "Options" }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Backend runtime", children: [
        "Backend runtime:",
        ["python", "node"].map((i) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-runtime", checked: t.backendRuntime === i, onChange: () => r({ ...t, backendRuntime: i }, l) }),
          i === "python" ? "Python" : "Node"
        ] }, i))
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Lifecycle", children: [
        "Managed by:",
        ["gateway", "app"].map((i) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-lifecycle", checked: t.lifecycle === i, onChange: () => r({ ...t, lifecycle: i }, l) }),
          i === "gateway" ? "Crew (recommended)" : "The app itself"
        ] }, i))
      ] })
    ] }),
    /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "checkbox",
          checked: t.letConjureDecide,
          onChange: (i) => r({ ...t, letConjureDecide: i.target.checked, ingredients: i.target.checked ? [] : t.ingredients }, {})
        }
      ),
      "Let Conjure decide which parts the app needs"
    ] }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "App parts", children: c.map((i) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: t.ingredients.includes(i.id), onChange: () => m(i.id) }),
      /* @__PURE__ */ e("strong", { children: i.label }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: i.explain }),
      l[i.id] && /* @__PURE__ */ a("span", { className: "cj-ok", children: [
        "Added: ",
        l[i.id]
      ] })
    ] }, i.id)) }),
    /* @__PURE__ */ e(He, { items: u, selected: t.ingredients, onToggle: m })
  ] });
}
function ue({ buildId: n, current: t }) {
  var E;
  const [r, l] = p([]), [c, u] = p(t ?? ""), [m, i] = p(null), [f, o] = p(!1), [j, g] = p(!1), [v, x] = p(""), [d, y] = p(0), N = W(null);
  $(() => {
    k.get("/models").then((h) => {
      l(h.models ?? []), u((w) => w || t || h.default || "");
    }).catch(() => l([]));
  }, [t]), $(() => {
    if (!j) return;
    const h = (w) => {
      N.current && !N.current.contains(w.target) && g(!1);
    };
    return document.addEventListener("mousedown", h), () => document.removeEventListener("mousedown", h);
  }, [j]);
  const S = xe(() => {
    const h = v.trim().toLowerCase();
    return h ? r.filter((w) => w.name.toLowerCase().includes(h) || w.id.toLowerCase().includes(h)) : r;
  }, [r, v]);
  async function s(h) {
    if (g(!1), x(""), h === c) return;
    const w = c;
    u(h), o(!0), i(null);
    try {
      n ? await k.post(`/builds/${n}/model`, { model: h }) : await k.post("/settings/model", { model: h });
    } catch (P) {
      u(w), i(P instanceof Error ? P.message : "Crew did not switch the model.");
    } finally {
      o(!1);
    }
  }
  function F(h) {
    h.key === "Escape" ? g(!1) : h.key === "ArrowDown" ? (h.preventDefault(), y((w) => Math.min(w + 1, S.length - 1))) : h.key === "ArrowUp" ? (h.preventDefault(), y((w) => Math.max(w - 1, 0))) : h.key === "Enter" && S[d] && (h.preventDefault(), s(S[d].id));
  }
  if (r.length === 0) return null;
  const T = ((E = r.find((h) => h.id === c)) == null ? void 0 : E.name) ?? (c || "Crew default");
  return /* @__PURE__ */ a("div", { className: "cj-model", ref: N, children: [
    /* @__PURE__ */ a(
      "button",
      {
        type: "button",
        className: "cj-model-trigger",
        "aria-label": "Model",
        "aria-haspopup": "listbox",
        "aria-expanded": j,
        disabled: f,
        onClick: () => {
          g((h) => !h), y(Math.max(0, S.findIndex((h) => h.id === c)));
        },
        children: [
          f ? /* @__PURE__ */ e("span", { className: "cj-spin", "aria-hidden": "true", children: /* @__PURE__ */ e(Y, { size: 13 }) }) : /* @__PURE__ */ e(Ne, { size: 13, "aria-hidden": "true" }),
          /* @__PURE__ */ e("span", { className: "cj-model-name", children: T }),
          /* @__PURE__ */ e(ke, { size: 12, "aria-hidden": "true", className: "cj-model-chev" })
        ]
      }
    ),
    j && /* @__PURE__ */ a("div", { className: "cj-model-menu", onKeyDown: F, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          autoFocus: !0,
          "aria-label": "Filter models",
          placeholder: "Type to filter",
          value: v,
          onChange: (h) => {
            x(h.target.value), y(0);
          }
        }
      ),
      /* @__PURE__ */ a("ul", { role: "listbox", "aria-label": "Models", className: "cj-model-list", children: [
        S.map((h, w) => /* @__PURE__ */ a(
          "li",
          {
            role: "option",
            "aria-selected": h.id === c,
            "data-active": w === d,
            className: "cj-model-row",
            onMouseEnter: () => y(w),
            onClick: () => s(h.id),
            children: [
              /* @__PURE__ */ e("span", { className: "cj-model-check", children: h.id === c && /* @__PURE__ */ e(Ce, { size: 13, "aria-hidden": "true" }) }),
              /* @__PURE__ */ a("span", { className: "cj-model-text", children: [
                /* @__PURE__ */ e("span", { className: "cj-model-title", children: h.name }),
                h.name !== h.id && /* @__PURE__ */ e("span", { className: "cj-model-id", children: h.id })
              ] })
            ]
          },
          h.id
        )),
        S.length === 0 && /* @__PURE__ */ e("li", { className: "cj-model-empty", children: "No model matches." })
      ] }),
      /* @__PURE__ */ e("div", { className: "cj-model-foot", children: "Saved for new builds too" })
    ] }),
    m && /* @__PURE__ */ e("span", { className: "cj-error cj-small", children: m })
  ] });
}
function Ve({ spells: n, onPick: t, picked: r }) {
  return n.length === 0 ? null : /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", "aria-labelledby": "cj-starters", children: [
    /* @__PURE__ */ e("span", { id: "cj-starters", className: "cj-small", children: /* @__PURE__ */ e(A, { name: "starters" }) }),
    /* @__PURE__ */ e("ul", { className: "cj-chips", children: n.map((l) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ e(
      "button",
      {
        className: "cj-chip",
        title: r === l.id ? "Click again to clear" : l.summary,
        "aria-pressed": r === l.id,
        onClick: () => t(l),
        children: l.name
      }
    ) }, l.id)) })
  ] });
}
const qe = {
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
function he(n) {
  const t = typeof n == "string" ? n.toLowerCase() : "";
  return t === "light" || t.endsWith("-light") ? "light" : t === "dark" || t.endsWith("-dark") ? "dark" : (typeof document < "u" ? document.documentElement.dataset.mode : void 0) === "light" ? "light" : "dark";
}
function Ge(n) {
  return Object.fromEntries(Object.entries(qe[he(n)]).map(([t, r]) => [`--cj-${t}`, r]));
}
const Xe = ".conjure{background:var(--cj-bg);color:var(--cj-text);height:100%;min-height:520px;font-family:inherit;padding:16px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px}.conjure .cj-header{justify-content:space-between;flex:none}.conjure .cj-header h1{margin:0;font-size:1.25em}.conjure .cj-shell{flex:1;min-height:0;display:grid;grid-template-columns:220px minmax(0,1fr) minmax(420px,540px);gap:12px}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{min-height:0;overflow-y:auto}.conjure .cj-chat{display:flex;flex-direction:column;gap:10px}.conjure .cj-messages{flex:1;min-height:0;overflow-y:auto;list-style:none;padding:0;margin:0}.conjure .cj-chat{padding:10px;overflow:hidden}.conjure .cj-embed{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}.conjure .cj-embed>*{flex:1;min-height:0}.conjure .cj-questions{display:flex;flex-direction:column;gap:8px;padding:8px 4px}.conjure .cj-question{display:flex;flex-direction:column;align-items:flex-start;gap:4px}.conjure .cj-bubble{border:1px solid var(--cj-border);border-radius:10px;padding:8px 10px;white-space:pre-wrap}.conjure .cj-bubble-user{align-self:flex-end;background:var(--cj-bg);color:var(--cj-muted)}.conjure button.cj-primary.cj-small{padding:5px 10px}@media (max-width: 900px){.conjure{height:auto}.conjure .cj-shell{grid-template-columns:1fr}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{overflow:visible}}.conjure .cj-small{font-size:.85em}.conjure .cj-tight{gap:6px}.conjure h2.cj-small{margin:4px 0 0}.conjure .cj-chips,.conjure .cj-builds{list-style:none;padding:0;margin:0;display:flex;gap:6px}.conjure .cj-chips{flex-wrap:wrap}.conjure .cj-builds{flex-direction:column}.conjure button.cj-chip{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:999px;padding:4px 10px;font:inherit;font-size:.85em;cursor:pointer}.conjure button.cj-chip[aria-pressed=true]{border-color:var(--cj-ghost);color:var(--cj-ghost)}.conjure button.cj-build{width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;background:transparent;color:var(--cj-text);border:1px solid transparent;border-radius:8px;padding:6px 8px;font:inherit;cursor:pointer}.conjure button.cj-build:hover{border-color:var(--cj-border)}.conjure button.cj-build[aria-current=true]{background:var(--cj-surface);border-color:var(--cj-border)}.conjure .cj-card{display:flex;align-items:center;gap:4px;border:1px solid var(--cj-border);border-radius:8px;padding-right:4px}.conjure .cj-card[data-selected=true]{background:var(--cj-surface);border-color:var(--cj-accentText)}.conjure .cj-card button.cj-build{flex:1;min-width:0;border:0;background:transparent}.conjure .cj-icons{display:flex;gap:2px;flex:none}.conjure button.cj-icon{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;background:transparent;color:var(--cj-muted);border:1px solid transparent;border-radius:6px;cursor:pointer}.conjure button.cj-icon:hover{color:var(--cj-text);border-color:var(--cj-border)}.conjure button.cj-icon.cj-error{color:var(--cj-danger)}.conjure button.cj-link{background:none;border:0;padding:0;color:var(--cj-ghost);font:inherit;cursor:pointer;text-decoration:underline}.conjure button.cj-link.cj-error{color:var(--cj-danger)}.conjure button.cj-chip:focus-visible,.conjure button.cj-build:focus-visible,.conjure button.cj-link:focus-visible{outline:2px solid var(--cj-accent);outline-offset:2px}.conjure *{box-sizing:border-box}.conjure h1,.conjure h2,.conjure h3{color:var(--cj-text);margin:0 0 8px}.conjure .cj-label-plain{color:var(--cj-muted);font-weight:400;font-size:.85em}.conjure .cj-muted{color:var(--cj-muted)}.conjure .cj-panel{background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:12px;padding:16px}.conjure .cj-stack{display:flex;flex-direction:column;gap:12px}.conjure .cj-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.conjure button.cj-primary{background:var(--cj-accent);color:var(--cj-onAccent);border:0;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer}.conjure button.cj-primary:disabled{opacity:.6;cursor:not-allowed}.conjure button.cj-primary .cj-label-plain{color:var(--cj-onAccent)}.conjure button.cj-secondary{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:8px 12px;cursor:pointer}.conjure button:focus-visible,.conjure input:focus-visible,.conjure textarea:focus-visible,.conjure summary:focus-visible{outline:2px solid var(--cj-accent);outline-offset:2px}.conjure textarea,.conjure input[type=text]{width:100%;background:var(--cj-bg);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:10px;font:inherit}.conjure textarea:focus,.conjure input[type=text]:focus{border-color:var(--cj-accent);outline:1px solid var(--cj-accent);outline-offset:0}.conjure .cj-tag{display:inline-block;border:1px solid var(--cj-bruise);color:var(--cj-bruise);border-radius:999px;padding:0 8px;font-size:.75em}.conjure .cj-warn{color:var(--cj-warn)}.conjure .cj-ok{color:var(--cj-ghost)}.conjure .cj-error{color:var(--cj-danger)}.conjure .cj-stages{display:flex;gap:2px;align-items:center;flex-wrap:nowrap;min-width:0;overflow-x:auto;list-style:none;padding:0;margin:0}.conjure .cj-stage{border:1px solid var(--cj-border);border-radius:8px;padding:3px 8px;font-size:.85em;white-space:nowrap;color:var(--cj-muted)}.conjure .cj-stage[data-state=done]{color:var(--cj-accentText);border-color:var(--cj-accentText)}.conjure .cj-stage[data-state=current]{color:var(--cj-onAccent);background:var(--cj-accent);border-color:var(--cj-accent);font-weight:700}.conjure .cj-stage[data-state=failed]{color:var(--cj-danger);border-color:var(--cj-danger)}.conjure .cj-arrow{display:inline-flex;list-style:none;color:var(--cj-muted)}.conjure .cj-stage[data-state=current] .cj-label-plain{color:var(--cj-onAccent)}.conjure .cj-arrow[data-state=reached],.conjure .cj-arrow[data-state=working]{color:var(--cj-accentText)}.conjure .cj-spin{display:inline-flex;transform-origin:50% 50%;animation:cj-spin 1s linear infinite}.conjure table{width:100%;border-collapse:collapse}.conjure th,.conjure td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--cj-border)}.conjure .cj-with-icon{display:inline-flex;align-items:center;gap:8px}.conjure .cj-ghost{display:inline-flex;vertical-align:middle;color:var(--cj-ghost)}.conjure .cj-ghost[data-running=true]{animation:cj-float 1.4s ease-in-out infinite}@keyframes cj-float{0%,to{transform:translateY(0)}50%{transform:translateY(-3px)}}@keyframes cj-spin{0%{transform:rotate(0)}to{transform:rotate(360deg)}}@media (prefers-reduced-motion: reduce){.conjure .cj-ghost[data-running=true],.conjure .cj-spin{animation:none}}.conjure .cj-pass{color:var(--cj-accentText)}.conjure .cj-rules{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:6px}.conjure .cj-rule{display:grid;grid-template-columns:18px 76px 1fr;gap:6px;align-items:start}.conjure .cj-rule>.cj-small{grid-column:3}.conjure button.cj-link.cj-plain-link{color:var(--cj-accent);text-decoration:none;font-weight:600}.conjure button.cj-link.cj-plain-link:hover{text-decoration:underline}.conjure button.cj-build strong{font-size:.85em;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.conjure button.cj-icon{position:relative}.conjure button.cj-icon[data-tip]:hover:after,.conjure button.cj-icon[data-tip]:focus-visible:after{content:attr(data-tip);position:absolute;right:0;top:calc(100% + 4px);z-index:20;white-space:nowrap;font-size:11px;padding:3px 6px;border-radius:4px;background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);pointer-events:none;box-shadow:0 2px 6px #00000040}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat,.conjure .cj-scrollbox{overscroll-behavior:contain}.conjure .cj-scrollbox{overflow-y:auto}.conjure .cj-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.conjure .cj-track{flex-wrap:nowrap;min-width:0}.conjure button.cj-cancel:hover,.conjure button.cj-cancel:focus-visible{border-color:var(--cj-danger);color:var(--cj-danger)}@media (min-width: 901px){.conjure .cj-main{display:flex;flex-direction:column;overflow:hidden}.conjure .cj-main>*{flex:0 1 auto;min-height:0;overflow-y:auto}.conjure .cj-main>.cj-fixed{flex:none;overflow:visible}}.conjure .cj-model{position:relative;display:flex;flex-direction:column;gap:4px;padding-top:4px}.conjure button.cj-model-trigger{display:inline-flex;align-items:center;gap:6px;height:28px;min-width:0;align-self:flex-start;background:transparent;border:0;padding:0 4px;border-radius:6px;color:var(--cj-muted);font:inherit;font-size:12px;cursor:pointer}.conjure button.cj-model-trigger:hover{color:var(--cj-text)}.conjure .cj-model-name{max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}.conjure .cj-model-chev{flex:none}.conjure .cj-model-menu{position:absolute;bottom:calc(100% + 4px);left:0;z-index:30;width:min(320px,100%);max-height:300px;display:flex;flex-direction:column;background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:12px;box-shadow:0 8px 24px #00000059;overflow:hidden}.conjure .cj-model-menu input[type=text]{margin:6px;width:calc(100% - 12px);padding:4px 8px;font-size:13px}.conjure .cj-model-list{list-style:none;margin:0;padding:4px;overflow-y:auto;flex:1;min-height:0}.conjure .cj-model-row{display:flex;align-items:center;gap:10px;padding:6px 10px;border-radius:8px;cursor:pointer}.conjure .cj-model-row[data-active=true]{background:var(--cj-bg)}.conjure .cj-model-check{width:14px;flex:none;color:var(--cj-accent);display:inline-flex}.conjure .cj-model-text{display:flex;flex-direction:column;min-width:0}.conjure .cj-model-title{font-size:13px;font-weight:600;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.conjure .cj-model-row[aria-selected=true] .cj-model-title{color:var(--cj-accent)}.conjure .cj-model-id{font-size:11px;color:var(--cj-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.conjure .cj-model-empty{padding:10px;font-size:12px;color:var(--cj-muted)}.conjure .cj-model-foot{padding:6px 12px;font-size:11px;color:var(--cj-muted);border-top:1px solid var(--cj-border)}.conjure button.cj-go:hover:not(:disabled),.conjure button.cj-go:focus-visible{border-color:var(--cj-accent);color:var(--cj-accent)}.conjure .cj-folders{display:flex;flex-wrap:wrap;gap:6px;align-items:center}", _ = { ingredients: [], backendRuntime: "python", os: ["macos", "linux", "windows"], lifecycle: "gateway", letConjureDecide: !0 };
function Je(n, t) {
  return n.letConjureDecide || n.ingredients.length === 0 ? "Conjure decides" : n.ingredients.map((r) => {
    var l;
    return ((l = t.find((c) => c.id === r)) == null ? void 0 : l.label) ?? r;
  }).join(", ");
}
function Qe() {
  const n = W(null);
  return we(() => {
    const t = n.current;
    if (!t || typeof window > "u") return;
    const r = () => {
      if (window.innerWidth <= 900) {
        t.style.height = "";
        return;
      }
      t.style.height = `${Math.max(520, window.innerHeight - t.getBoundingClientRect().top)}px`;
    };
    return r(), window.addEventListener("resize", r), () => window.removeEventListener("resize", r);
  }, []), n;
}
function Ze({ renderBuild: n, renderCrypt: t }) {
  var Q, Z;
  const r = he((Q = Me()) == null ? void 0 : Q.mode), l = Qe(), c = (Z = Ie) == null ? void 0 : Z(), [u, m] = p([]), [i, f] = p([]), [o, j] = p(null), [g, v] = p(null), [x, d] = p([]), [y, N] = p(_), [S, s] = p({}), [F, T] = p(""), [E, h] = p(null), [w, P] = p(!1), [z, B] = p(null), [V, q] = p(!1), [pe, G] = p(!1), X = x.filter((b) => b.status === "waiting_user" || b.status === "passed").length;
  $(() => {
    try {
      c == null || c(X);
    } catch {
    }
  }, [X, c]);
  const L = se(async () => {
    const C = (await k.get("/builds")).builds ?? [];
    return d(C), C;
  }, []);
  $(() => {
    k.get("/ingredients").then((b) => m(b.ingredients ?? [])).catch(() => B("Could not load the app parts.")), k.get("/spells").then((b) => f(b.spells ?? [])).catch(() => {
    }), k.get("/docs/status").then(v).catch(() => {
    }), L().then((b) => {
      const C = b.find((M) => M.status === "running" || M.status === "waiting_user");
      C && h((M) => M ?? C.id);
    }).catch(() => {
    });
  }, [L]);
  function J() {
    T(""), N(_), s({}), j(null);
  }
  function me(b) {
    o && !b.trim() ? J() : T(b);
  }
  function je(b) {
    if (b.id === o) {
      J();
      return;
    }
    const C = de(b.ingredients, u);
    T(b.description), N({ ..._, letConjureDecide: !1, ingredients: C.ids, backendRuntime: b.options.backendRuntime ?? "python" }), s(C.added), j(b.id), B(null);
  }
  async function ge() {
    B(null), G(!0);
    try {
      const b = await k.post("/builds", { description: F, selections: y, spellId: o });
      h(b.build.id), P(!1), await L();
    } catch (b) {
      if (b instanceof D && b.code === "busy") {
        const C = b.body.running;
        B(`The cauldron is busy with ${(C == null ? void 0 : C.appName) || (C == null ? void 0 : C.id) || "another build"}. Wait for it, or cancel it first.`);
      } else
        B(b instanceof Error ? b.message : "Could not start the build.");
    } finally {
      G(!1);
    }
  }
  async function fe() {
    q(!0);
    try {
      await k.post("/docs/sync"), v(await k.get("/docs/status"));
    } finally {
      q(!1);
    }
  }
  const be = /* @__PURE__ */ a("div", { className: "cj-main cj-stack", "aria-label": "New app", children: [
    /* @__PURE__ */ a(Ue, { value: F, onChange: me, onPlan: ge, disabled: pe, error: z, children: [
      /* @__PURE__ */ a("div", { className: "cj-row cj-small", children: [
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ e(A, { name: "ingredients" }),
          ": ",
          /* @__PURE__ */ e("strong", { children: Je(y, u) })
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-link cj-plain-link", "aria-expanded": w, onClick: () => P((b) => !b), children: w ? "Hide parts" : "Edit parts" })
      ] }),
      /* @__PURE__ */ e(Ve, { spells: i, onPick: je, picked: o })
    ] }),
    w && /* @__PURE__ */ e(
      Ke,
      {
        all: u,
        value: y,
        added: S,
        onChange: (b, C) => {
          N(b), s(C);
        }
      }
    )
  ] });
  return /* @__PURE__ */ a("div", { ref: l, className: "conjure", "data-mode": r, style: Ge(r), children: [
    /* @__PURE__ */ e("style", { children: Xe }),
    /* @__PURE__ */ a("header", { className: "cj-row cj-header", children: [
      /* @__PURE__ */ a("h1", { children: [
        /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": x.some((b) => b.status === "running"), "aria-hidden": "true", children: /* @__PURE__ */ e(oe, { size: 22 }) }),
        " ",
        /* @__PURE__ */ e(A, { name: "builder" })
      ] }),
      (g == null ? void 0 : g.stale) && /* @__PURE__ */ a("div", { role: "status", className: "cj-row cj-warn cj-small", children: [
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ e(A, { name: "docs" }),
          " are over ",
          g.staleDays,
          " days old."
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: fe, disabled: V, children: V ? "Syncing…" : "Sync docs" })
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "cj-shell", children: [
      /* @__PURE__ */ a("aside", { className: "cj-rail cj-stack", "aria-label": "Builds", children: [
        /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", onClick: () => {
          h(null), B(null);
        }, "aria-pressed": E === null, children: [
          /* @__PURE__ */ e(Ae, { size: 16, "aria-hidden": "true" }),
          " New app"
        ] }),
        t == null ? void 0 : t(x, h, () => {
          L().catch(() => {
          });
        }, E)
      ] }),
      E && n ? n(E, () => {
        L().catch(() => {
        });
      }) : /* @__PURE__ */ a(R, { children: [
        be,
        /* @__PURE__ */ a("section", { className: "cj-chat cj-panel", "aria-label": "Chat with the build agent", children: [
          /* @__PURE__ */ e("strong", { children: "Conversation" }),
          /* @__PURE__ */ a("p", { className: "cj-muted", children: [
            /* @__PURE__ */ e(A, { name: "agent" }),
            " talks to you here once you start a plan."
          ] }),
          /* @__PURE__ */ e("div", { style: { marginTop: "auto" }, children: /* @__PURE__ */ e(ue, {}) })
        ] })
      ] })
    ] })
  ] });
}
function en({ buildId: n, slotKey: t, canReply: r, questions: l, onReply: c, version: u, model: m }) {
  const i = K(), o = r && l && l.length > 0 ? /* @__PURE__ */ e("div", { className: "cj-questions", role: "group", "aria-label": "Questions", children: l.map((j, g) => /* @__PURE__ */ a("div", { className: "cj-question", children: [
    /* @__PURE__ */ e("strong", { children: j.question }),
    /* @__PURE__ */ a("button", { className: "cj-chip", onClick: () => c(j.recommended), title: "Send the recommended answer", children: [
      "Use recommended: ",
      j.recommended
    ] })
  ] }, g)) }) : null;
  return /* @__PURE__ */ a("section", { className: "cj-chat cj-panel", "aria-label": "Chat with the build agent", children: [
    /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
      /* @__PURE__ */ e("strong", { children: "Conversation" }),
      /* @__PURE__ */ a("button", { className: "cj-primary cj-small cj-with-icon", onClick: () => i(`/chat?sid=${encodeURIComponent(t)}`), children: [
        /* @__PURE__ */ e(Te, { size: 14, "aria-hidden": "true" }),
        " Open full chat"
      ] })
    ] }),
    ee ? /* @__PURE__ */ e("div", { className: "cj-embed", children: /* @__PURE__ */ e(
      ee,
      {
        slotKey: t,
        frameless: !0,
        startAtBottom: !0,
        hide: ["header"],
        placeholder: r ? "Answer the Conjurer, or ask for changes" : "Message the Conjurer",
        aboveComposer: o,
        onSend: r ? (j) => c(j) : void 0
      }
    ) }) : /* @__PURE__ */ e(nn, { buildId: n, version: u, canReply: r, askBox: o, onReply: c }),
    /* @__PURE__ */ e(ue, { buildId: n, current: m })
  ] });
}
function nn({ buildId: n, version: t, canReply: r, askBox: l, onReply: c }) {
  const [u, m] = p([]), [i, f] = p(""), [o, j] = p(!1), g = W(null);
  $(() => {
    k.get(`/builds/${n}/messages?limit=30`).then((x) => m(x.messages ?? [])).catch(() => m([]));
  }, [n, t]), $(() => {
    g.current && (g.current.scrollTop = g.current.scrollHeight);
  }, [u]);
  async function v() {
    j(!0);
    try {
      await c(i), f("");
    } finally {
      j(!1);
    }
  }
  return /* @__PURE__ */ a(R, { children: [
    /* @__PURE__ */ e("ul", { className: "cj-stack cj-messages", ref: g, children: u.slice(-30).map((x, d) => /* @__PURE__ */ e("li", { className: x.role === "user" ? "cj-bubble cj-bubble-user" : "cj-bubble", children: (x.content ?? x.text ?? "").slice(0, 600) }, d)) }),
    l,
    r && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Reply", value: i, onChange: (x) => f(x.target.value), placeholder: "Answer the questions" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: v, disabled: !i.trim() || o, children: "Send" })
    ] })
  ] });
}
function an({ findings: n, round: t }) {
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Check findings", children: [
    /* @__PURE__ */ a("h3", { children: [
      /* @__PURE__ */ e(A, { name: "checker" }),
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
      /* @__PURE__ */ e("tbody", { children: n.map((r, l) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { className: r.severity === "error" ? "cj-error" : "cj-warn", children: r.rule }),
        /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("code", { children: r.path }) }),
        /* @__PURE__ */ e("td", { children: r.message })
      ] }, l)) })
    ] })
  ] });
}
const ae = O[5];
function tn({ build: n, permissions: t, pageRoute: r, onChanged: l }) {
  const c = K(), [u, m] = p(!1), [i, f] = p(!1), [o, j] = p(!1), [g, v] = p(null), [x, d] = p(null), [y, N] = p(!1), [S, s] = p(!1);
  if (n.status === "failed" || n.status === "cancelled") return null;
  const F = n.status === "installed", T = [`kirocrew app install ${n.sourcePath}`, `kirocrew app enable ${n.appName}`, `kirocrew app dev ${n.appName}`];
  async function E(w, P = {}) {
    N(!0), d(null);
    try {
      const z = await k.post(w, P);
      v(z.handOff ?? null), j(!1), l();
    } catch (z) {
      z instanceof D && z.code === "name_clash" ? j(!0) : z instanceof D ? d({ text: z.message, commands: z.body.commands }) : d({ text: "Something went wrong." });
    } finally {
      N(!1);
    }
  }
  async function h(w) {
    var P;
    try {
      await ((P = navigator.clipboard) == null ? void 0 : P.writeText(w)), s(!0);
    } catch {
      s(!1);
    }
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Install", children: [
    /* @__PURE__ */ e("h3", { children: /* @__PURE__ */ e(A, { themed: ae.themed, plain: ae.plain }) }),
    F ? /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("span", { className: "cj-ok", children: "Installed and enabled." }),
      r && /* @__PURE__ */ e("button", { className: "cj-primary", onClick: () => c(r), children: "Open app" })
    ] }) : g ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { children: [
        "Crew lets only you, the owner, ",
        g.verb,
        " apps. Do this, then press Done:"
      ] }),
      /* @__PURE__ */ e("ol", { children: g.steps.map((w, P) => /* @__PURE__ */ e("li", { children: w }, P)) }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("code", { children: g.sourcePath }),
        /* @__PURE__ */ e(
          "button",
          {
            className: "cj-primary",
            onClick: async () => {
              await h(g.sourcePath), c(g.appStoreRoute);
            },
            children: "Copy path and open the App Store"
          }
        ),
        S && /* @__PURE__ */ e("span", { className: "cj-ok", children: "Path copied. Paste it in Sources → Install from a local directory." })
      ] }),
      /* @__PURE__ */ a("details", { children: [
        /* @__PURE__ */ e("summary", { children: "Or use a terminal on the Crew host" }),
        /* @__PURE__ */ e("pre", { children: g.commands.join(`
`) })
      ] }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: y, onClick: () => E(`/builds/${n.id}/${g.verb}/confirm`), children: "Done" })
    ] }) : i ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "No problem. To install it later, run:" }),
      /* @__PURE__ */ e("pre", { children: T.join(`
`) })
    ] }) : o ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { className: "cj-warn", children: [
        "An app named ",
        n.appName,
        " is already installed. Replace it?"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: y, onClick: () => E(`/builds/${n.id}/install`, { replaceExisting: !0 }), children: "Yes, replace it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => {
          j(!1), f(!0);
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
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: y || u, onClick: () => {
          m(!0), E(`/builds/${n.id}/install`);
        }, children: "Yes, install it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => f(!0), children: "Not now" })
      ] })
    ] }),
    x && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error cj-stack", children: [
      /* @__PURE__ */ e("p", { children: x.text }),
      x.commands && /* @__PURE__ */ e("pre", { children: x.commands.join(`
`) })
    ] })
  ] });
}
const cn = { build: "cj-ok", unchecked: "cj-warn", "not built": "cj-error" };
function rn({ plan: n, onApprove: t, onAskChanges: r, nameClash: l, busy: c }) {
  const [u, m] = p(""), [i, f] = p("");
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
        /* @__PURE__ */ e("td", { className: cn[o.label], children: o.label }),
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
      n.bump && /* @__PURE__ */ a(R, { children: [
        " (version bump: ",
        n.bump,
        ")"
      ] })
    ] }),
    l ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { className: "cj-warn", children: [
        "An app named ",
        n.name,
        " already exists. Pick a new name, or make a new version of it."
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("input", { type: "text", "aria-label": "New app name", value: i, onChange: (o) => f(o.target.value), placeholder: "new-app-name" }),
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !i || c, onClick: () => t({ rename: i }), children: "Use this name" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: c, onClick: () => t({ asNewVersion: !0 }), children: "Make a new version" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-primary", disabled: c, onClick: () => t(), children: "Approve plan" }) }),
    /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Ask for plan changes", value: u, onChange: (o) => m(o.target.value), placeholder: "Ask for changes to the plan" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary cj-go", disabled: !u.trim() || c, onClick: () => {
        r(u), m("");
      }, children: "Ask for changes" })
    ] })
  ] });
}
const U = 3, te = { fail: 0, warning: 1, "not run": 2, "reviewed by the Conjurer": 3, pass: 4 };
function ln(n) {
  return n.replace(/## Checks against the Pact[\s\S]*?(?=\n## |$)/, "");
}
function sn({ result: n }) {
  return n === "pass" ? /* @__PURE__ */ e(Se, { size: 15, className: "cj-pass", "aria-label": "pass" }) : n === "fail" ? /* @__PURE__ */ e(Ee, { size: 15, className: "cj-error", "aria-label": "fail" }) : n === "warning" ? /* @__PURE__ */ e(Pe, { size: 15, className: "cj-warn", "aria-label": "warning" }) : n === "not run" ? /* @__PURE__ */ e(Fe, { size: 15, className: "cj-muted", "aria-label": "not run" }) : /* @__PURE__ */ e(ze, { size: 15, className: "cj-muted", "aria-label": n });
}
function ce({ r: n }) {
  return /* @__PURE__ */ a("li", { className: "cj-rule", children: [
    /* @__PURE__ */ e(sn, { result: n.result }),
    /* @__PURE__ */ e("code", { children: n.id }),
    /* @__PURE__ */ e("span", { children: n.statement }),
    n.findings.map((t, r) => /* @__PURE__ */ a("span", { className: t.severity === "error" ? "cj-error cj-small" : "cj-warn cj-small", children: [
      "↳ ",
      t.path,
      ": ",
      t.message
    ] }, r))
  ] });
}
function on({ rows: n }) {
  const [t, r] = p(!1), l = n.filter((i) => i.result !== "not applicable").sort((i, f) => (te[i.result] ?? 5) - (te[f.result] ?? 5)), c = n.filter((i) => i.result === "not applicable"), u = l.filter((i) => i.result === "pass").length, m = t ? l : l.slice(0, U);
  return /* @__PURE__ */ a("section", { className: "cj-stack cj-tight", "aria-label": "Checks against the Pact", children: [
    /* @__PURE__ */ a("strong", { children: [
      "Checks against ",
      /* @__PURE__ */ e(A, { name: "rules" }),
      ": ",
      u,
      " of ",
      l.length,
      " passed"
    ] }),
    /* @__PURE__ */ e("ul", { className: "cj-rules", children: m.map((i) => /* @__PURE__ */ e(ce, { r: i }, i.id)) }),
    l.length > U && /* @__PURE__ */ e("button", { className: "cj-link", onClick: () => r((i) => !i), children: t ? "Show less" : `View ${l.length - U} more` }),
    c.length > 0 && /* @__PURE__ */ a("details", { children: [
      /* @__PURE__ */ a("summary", { className: "cj-muted", children: [
        "Not applicable (",
        c.length,
        ")"
      ] }),
      /* @__PURE__ */ e("ul", { className: "cj-rules", children: c.map((i) => /* @__PURE__ */ e(ce, { r: i }, i.id)) })
    ] })
  ] });
}
function dn({ report: n, pact: t }) {
  return /* @__PURE__ */ a("details", { className: "cj-panel", "aria-label": I.report.plain, children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(A, { name: "report" }) }),
    /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e(We, { content: t ? ln(n) : n }),
      t && /* @__PURE__ */ e(on, { rows: t })
    ] })
  ] });
}
function H(n, t) {
  const r = O.findIndex((l) => l.id === n.stage);
  return t < r ? "done" : t > r ? "todo" : n.status === "failed" || n.status === "cancelled" ? "failed" : n.status === "installed" || n.status === "passed" && n.stage === "report" ? "done" : "current";
}
function un(n, t) {
  return n.status === "running" && H(n, t - 1) === "current" ? "working" : H(n, t) === "todo" ? "todo" : "reached";
}
const re = "cj-spin animate-spin";
function hn({ build: n }) {
  const t = n.status === "running";
  return /* @__PURE__ */ a("div", { className: "cj-row cj-track", "aria-label": "Build stages", children: [
    /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": t, "aria-hidden": "true", children: /* @__PURE__ */ e(oe, { size: 22 }) }),
    /* @__PURE__ */ e("ol", { className: "cj-stages", children: O.map((r, l) => {
      const c = H(n, l), u = l > 0 ? un(n, l) : null;
      return /* @__PURE__ */ a(ye, { children: [
        u && /* @__PURE__ */ e("li", { className: "cj-arrow", "data-state": u, "aria-hidden": "true", children: u === "working" ? /* @__PURE__ */ e("span", { className: re, children: /* @__PURE__ */ e(Y, { size: 16 }) }) : /* @__PURE__ */ e(De, { size: 16 }) }),
        /* @__PURE__ */ a("li", { className: "cj-stage cj-with-icon", "data-state": c, "aria-current": c === "current" ? "step" : void 0, children: [
          l === O.length - 1 && c === "current" && t && /* @__PURE__ */ e("span", { className: re, "aria-hidden": "true", children: /* @__PURE__ */ e(Y, { size: 14 }) }),
          /* @__PURE__ */ e(A, { themed: r.themed, plain: r.plain })
        ] })
      ] }, r.id);
    }) }),
    n.stage === "fix" && /* @__PURE__ */ a("span", { className: "cj-warn", children: [
      "Fix round ",
      n.fixRound,
      " of 3"
    ] })
  ] });
}
const pn = 2e3;
function mn({ buildId: n, onChanged: t, pollMs: r = pn }) {
  const [l, c] = p(null), [u, m] = p(null), [i, f] = p(null), [o, j] = p(!1), g = W(null), v = se(async () => {
    const s = await k.get(`/builds/${n}`);
    return c(s), s;
  }, [n]);
  $(() => {
    let s = !0;
    async function F() {
      try {
        const T = await v();
        s && T.build.status === "running" ? g.current = setTimeout(F, r) : s && t();
      } catch {
        s && m("Could not load this build.");
      }
    }
    return F(), () => {
      s = !1, g.current && clearTimeout(g.current);
    };
  }, [v, r, t]);
  async function x(s, F = {}) {
    j(!0), m(null);
    try {
      await k.post(s, F), f(null), (await v()).build.status === "running" && (g.current = setTimeout(function E() {
        v().then((h) => {
          h.build.status === "running" ? g.current = setTimeout(E, r) : t();
        });
      }, r));
    } catch (T) {
      T instanceof D && T.code === "name_exists" ? f({ choices: T.body.choices ?? [] }) : m(T instanceof Error ? T.message : "Something went wrong.");
    } finally {
      j(!1);
    }
  }
  if (!l) return /* @__PURE__ */ e("section", { className: "cj-main cj-panel", children: u ?? "Loading the build…" });
  const d = l.build, y = d.stage === "plan" && d.status === "waiting_user", N = (d.status === "passed" || d.status === "installed") && d.stage !== "plan", S = d.status === "running" && !l.findings;
  return /* @__PURE__ */ a(R, { children: [
    /* @__PURE__ */ a("div", { className: "cj-main cj-stack", "aria-label": "Current build", children: [
      /* @__PURE__ */ a("div", { className: "cj-panel cj-stack cj-fixed", children: [
        /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("strong", { children: d.appName ?? "New app" }),
          /* @__PURE__ */ a("div", { className: "cj-row", children: [
            (d.status === "running" || d.status === "waiting_user") && /* @__PURE__ */ e("button", { className: "cj-secondary cj-cancel", disabled: o, onClick: () => x(`/builds/${d.id}/cancel`), children: "Cancel build" }),
            d.status === "failed" && (d.failure ?? "").includes("did not finish") && /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: o, onClick: () => x(`/builds/${d.id}/retry`), children: "Try again" })
          ] })
        ] }),
        /* @__PURE__ */ e(hn, { build: d }),
        d.failure && /* @__PURE__ */ a("p", { className: "cj-error", children: [
          "Stopped: ",
          d.failure
        ] }),
        d.status === "cancelled" && /* @__PURE__ */ e("p", { className: "cj-muted", children: "Cancelled. Files were kept; nothing was installed." }),
        u && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: u })
      ] }),
      y && d.plan && /* @__PURE__ */ e(
        rn,
        {
          plan: d.plan,
          busy: o,
          nameClash: i,
          onApprove: (s) => x(`/builds/${d.id}/approve`, s ?? {}),
          onAskChanges: (s) => x(`/builds/${d.id}/messages`, { text: s })
        }
      ),
      y && d.planErrors && d.planErrors.length > 0 && /* @__PURE__ */ a("section", { className: "cj-panel cj-error", children: [
        "The plan did not match the schema: ",
        d.planErrors.join("; ")
      ] }),
      S && /* @__PURE__ */ e("p", { className: "cj-panel cj-muted", children: "Working on it. The chat on the right shows each step." }),
      N && /* @__PURE__ */ e(tn, { build: d, permissions: l.permissions ?? {}, pageRoute: l.pageRoute, onChanged: () => {
        v(), t();
      } }),
      l.findings && !y && (!N || l.findings.findings.length > 0) && /* @__PURE__ */ e(an, { findings: l.findings.findings, round: l.findings.round }),
      l.report && /* @__PURE__ */ e(dn, { report: l.report, pact: l.pact })
    ] }),
    /* @__PURE__ */ e(
      en,
      {
        buildId: d.id,
        slotKey: d.slotKey,
        version: d.updatedAt,
        canReply: y,
        questions: d.questions,
        model: d.model,
        onReply: (s) => x(`/builds/${d.id}/messages`, { text: s })
      }
    )
  ] });
}
function jn({ build: n, installed: t, onClose: r, onDone: l }) {
  const c = K(), [u, m] = p(!1), [i, f] = p(!1), [o, j] = p(null), [g, v] = p(null);
  async function x(d, y = {}) {
    f(!0), v(null);
    try {
      const N = await k.post(d, y);
      N.handOff ? j(N.handOff) : l();
    } catch (N) {
      v(N instanceof D ? { text: N.message, commands: N.body.commands } : { text: "Something went wrong." });
    } finally {
      f(!1);
    }
  }
  return /* @__PURE__ */ a("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "cj-uninstall-title", className: "cj-panel cj-stack", children: [
    /* @__PURE__ */ a("h3", { id: "cj-uninstall-title", children: [
      /* @__PURE__ */ e(A, { name: "uninstall" }),
      " ",
      n.appName,
      "?"
    ] }),
    o ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "Crew lets only you, the owner, uninstall apps. Do this, then press Done:" }),
      /* @__PURE__ */ e("ol", { children: o.steps.map((d, y) => /* @__PURE__ */ e("li", { children: d }, y)) }),
      /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => c("/apps/library"), children: "Open Apps → Library" }) }),
      /* @__PURE__ */ e("pre", { children: o.commands.join(`
`) }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: i, onClick: () => x(`/builds/${n.id}/uninstall/confirm`), children: "Done" })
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
        /* @__PURE__ */ e("input", { type: "checkbox", checked: u, onChange: (d) => m(d.target.checked) }),
        "Also delete the source"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: i, onClick: () => x(`/builds/${n.id}/uninstall`, { deleteSource: u }), children: "Yes, remove it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: r, children: "Keep it" })
      ] })
    ] }),
    g && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error", children: [
      /* @__PURE__ */ e("p", { children: g.text }),
      g.commands && /* @__PURE__ */ e("pre", { children: g.commands.join(`
`) })
    ] })
  ] });
}
const gn = {
  running: "Working",
  waiting_user: "Waiting for you",
  passed: "Passed",
  failed: "Failed",
  cancelled: "Cancelled",
  installed: "Installed"
}, ie = `${I.uninstall.themed} (${I.uninstall.plain})`;
function le(n, t) {
  return `${n.trim().replace(/\/+$/, "")}/${t.appName ?? t.id}`;
}
function fn({ builds: n, onOpen: t, refresh: r, selected: l = null }) {
  const [c, u] = p(null), [m, i] = p(""), [f, o] = p(null), [j, g] = p([]), [v, x] = p(!1);
  async function d() {
    if (c) {
      o(null);
      try {
        if (c.kind === "change") {
          const s = await k.post(`/builds/${c.build.id}/change`, { description: m });
          t(s.build.id);
        } else if (c.kind === "copy") {
          const s = await k.post(`/builds/${c.build.id}/copy`, { target: le(m, c.build) });
          o(`Copied to ${s.copiedTo}`);
        }
        u(null), i(""), r();
      } catch (s) {
        o(s instanceof D ? s.message : "Something went wrong.");
      }
    }
  }
  $(() => {
    (c == null ? void 0 : c.kind) !== "copy" || j.length || k.get("/folders/presets").then((s) => g(s.presets ?? [])).catch(() => {
    });
  }, [c, j.length]);
  async function y() {
    x(!0), o(null);
    try {
      const s = await k.post("/folders/pick");
      s.path ? i(s.path) : s.unsupported && o("This computer has no folder dialog Conjure can open. Pick a place below or type a path.");
    } catch (s) {
      o(s instanceof D ? s.message : "Could not open the folder dialog.");
    } finally {
      x(!1);
    }
  }
  async function N() {
    if (c) {
      o(null);
      try {
        await k.post(`/builds/${c.build.id}/delete`), u(null), r();
      } catch (s) {
        o(s instanceof D ? s.message : "Something went wrong.");
      }
    }
  }
  const S = (s) => s.status === "passed" || s.status === "installed";
  return /* @__PURE__ */ a("section", { className: "cj-stack cj-tight", "aria-labelledby": "cj-past-builds", children: [
    /* @__PURE__ */ e("h2", { id: "cj-past-builds", className: "cj-small", children: /* @__PURE__ */ e(A, { name: "pastBuilds" }) }),
    n.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted cj-small", children: "Nothing built yet." }) : /* @__PURE__ */ e("ul", { className: "cj-builds", children: n.map((s) => /* @__PURE__ */ a("li", { className: "cj-card", "data-selected": l === s.id, children: [
      /* @__PURE__ */ a("button", { className: "cj-build", "aria-current": l === s.id ? "true" : void 0, onClick: () => t(s.id), children: [
        /* @__PURE__ */ e("strong", { children: s.appName ?? s.id }),
        /* @__PURE__ */ a("span", { className: "cj-muted cj-small", children: [
          s.status === "removed" ? /* @__PURE__ */ e(A, { name: "removed" }) : gn[s.status] ?? s.status,
          s.version ? ` · ${s.version}` : ""
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-icons", children: [
        S(s) && /* @__PURE__ */ a(R, { children: [
          /* @__PURE__ */ e("button", { className: "cj-icon", "aria-label": "Change this app", "data-tip": "Change this app", onClick: () => {
            u({ kind: "change", build: s }), i("");
          }, children: /* @__PURE__ */ e($e, { size: 14, "aria-hidden": "true" }) }),
          /* @__PURE__ */ e("button", { className: "cj-icon", "aria-label": "Copy source", "data-tip": "Copy the source to a folder", onClick: () => {
            u({ kind: "copy", build: s }), i("");
          }, children: /* @__PURE__ */ e(Be, { size: 14, "aria-hidden": "true" }) })
        ] }),
        s.status === "cancelled" && /* @__PURE__ */ e("button", { className: "cj-icon cj-error", "aria-label": "Delete this build", "data-tip": "Delete this build", onClick: () => u({ kind: "delete", build: s }), children: /* @__PURE__ */ e(Le, { size: 14, "aria-hidden": "true" }) }),
        s.status !== "removed" && s.status !== "running" && s.status !== "cancelled" && s.appName && /* @__PURE__ */ e("button", { className: "cj-icon cj-error", "aria-label": ie, "data-tip": ie, onClick: () => u({ kind: "uninstall", build: s }), children: /* @__PURE__ */ e(Oe, { size: 14, "aria-hidden": "true" }) })
      ] })
    ] }, s.id)) }),
    (c == null ? void 0 : c.kind) === "delete" && /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", role: "dialog", "aria-label": "Delete build", children: [
      /* @__PURE__ */ a("span", { className: "cj-small", children: [
        "Delete the cancelled build ",
        c.build.appName ?? c.build.id,
        "? Its files in Conjure are removed. This cannot be undone."
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary cj-small", onClick: N, children: "Yes, delete it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => u(null), children: "Keep it" })
      ] })
    ] }),
    (c == null ? void 0 : c.kind) === "copy" && /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", role: "dialog", "aria-label": "Copy source", children: [
      /* @__PURE__ */ a("span", { className: "cj-small", children: [
        "Copy ",
        c.build.appName,
        " into:"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-folders", children: [
        /* @__PURE__ */ a("button", { className: "cj-primary cj-small cj-with-icon", disabled: v, onClick: y, children: [
          /* @__PURE__ */ e(Re, { size: 14, "aria-hidden": "true" }),
          " ",
          v ? "Waiting for you…" : "Choose folder…"
        ] }),
        j.map((s) => /* @__PURE__ */ e("button", { className: "cj-chip", "aria-pressed": m === s.path, onClick: () => i(s.path), children: s.label }, s.path))
      ] }),
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Folder to copy to", placeholder: "Or type a folder path", value: m, onChange: (s) => i(s.target.value) }),
      m.trim() && /* @__PURE__ */ a("span", { className: "cj-muted cj-small", children: [
        "It will be copied to ",
        le(m, c.build)
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary cj-small", disabled: !m.trim(), onClick: d, children: "Copy" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => u(null), children: "Close" })
      ] })
    ] }),
    c && c.kind === "change" && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          "aria-label": c.kind === "change" ? "Describe the change" : "Folder to copy to",
          placeholder: c.kind === "change" ? "What should change?" : "/Users/you/Projects/my-app",
          value: m,
          onChange: (s) => i(s.target.value)
        }
      ),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !m.trim(), onClick: d, children: c.kind === "change" ? "Plan the change" : "Copy" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => u(null), children: "Close" })
    ] }),
    (c == null ? void 0 : c.kind) === "uninstall" && /* @__PURE__ */ e(
      jn,
      {
        build: c.build,
        installed: c.build.status === "installed",
        onClose: () => u(null),
        onDone: () => {
          u(null), r();
        }
      }
    ),
    f && /* @__PURE__ */ e("p", { role: "status", children: f })
  ] });
}
function Nn() {
  return /* @__PURE__ */ e(
    Ze,
    {
      renderBuild: (n, t) => /* @__PURE__ */ e(mn, { buildId: n, onChanged: t }, n),
      renderCrypt: (n, t, r, l) => /* @__PURE__ */ e(fn, { builds: n, onOpen: t, refresh: r, selected: l })
    }
  );
}
export {
  Nn as default
};
