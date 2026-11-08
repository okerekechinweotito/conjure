import { jsxs as t, jsx as e, Fragment as M } from "react/jsx-runtime";
import { useState as h, useRef as Y, useEffect as F, useMemo as Ce, useCallback as de, useLayoutEffect as Se, Fragment as Ae } from "react";
import { WandSparkles as Te, LoaderCircle as U, Cpu as Ee, ChevronDown as Pe, Check as ze, Ghost as ue, Plus as $e, MessageSquare as Be, CircleCheck as Fe, CircleX as De, TriangleAlert as Le, Pause as Oe, Eye as Ie, ChevronRight as Re, Pencil as Me, Copy as _e, X as We, Trash2 as Ye, FolderOpen as Ke } from "lucide-react";
import { useTheme as Ue, useNavBadge as He, useNavigate as q, ChatEmbed as ne } from "@kirocrew/app-sdk";
import { MarkdownRenderer as H } from "@kirocrew/app-sdk/ui";
const Ve = "/apps/conjure/api";
class $ extends Error {
  constructor(a, r) {
    super(String(r.error ?? `HTTP ${a}`)), this.status = a, this.code = String(r.code ?? ""), this.body = r;
  }
}
async function te(n, a, r) {
  const i = await fetch(`${Ve}${a}`, {
    method: n,
    credentials: "same-origin",
    headers: r === void 0 ? {} : { "Content-Type": "application/json" },
    body: r === void 0 ? void 0 : JSON.stringify(r)
  }), c = await i.json().catch(() => ({}));
  if (!i.ok) throw new $(i.status, c);
  return c;
}
const A = {
  get: (n) => te("GET", n),
  post: (n, a = {}) => te("POST", n, a)
}, W = {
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
function T(n) {
  const { themed: a, plain: r } = n.name ? W[n.name] : { themed: n.themed, plain: n.plain }, i = n.as ?? "span";
  return /* @__PURE__ */ t(i, { className: "cj-label", title: r, children: [
    /* @__PURE__ */ e("span", { className: "cj-label-themed", children: a }),
    n.compact ? /* @__PURE__ */ t("span", { className: "cj-sr", children: [
      " (",
      r,
      ")"
    ] }) : /* @__PURE__ */ t("span", { className: "cj-label-plain", children: [
      " (",
      r,
      ")"
    ] })
  ] });
}
function qe({ value: n, onChange: a, onPlan: r, disabled: i, error: c, children: d }) {
  const m = R[0];
  return /* @__PURE__ */ t("section", { className: "cj-panel cj-stack cj-fixed", "aria-labelledby": "cj-description", children: [
    /* @__PURE__ */ e("label", { htmlFor: "cj-description-text", id: "cj-description", children: /* @__PURE__ */ e(T, { name: "description", as: "h2" }) }),
    /* @__PURE__ */ e(
      "textarea",
      {
        id: "cj-description-text",
        rows: 4,
        value: n,
        placeholder: "Build me a Kiro Crew app that drafts release notes from my recent commits",
        onChange: (s) => a(s.target.value)
      }
    ),
    d,
    c && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: c }),
    /* @__PURE__ */ e("div", { className: "cj-row", style: { justifyContent: "flex-end" }, children: /* @__PURE__ */ t("button", { className: "cj-primary cj-with-icon", onClick: r, disabled: i, children: [
      /* @__PURE__ */ e(Te, { size: 16, "aria-hidden": "true" }),
      /* @__PURE__ */ e(T, { themed: m.themed, plain: m.plain })
    ] }) })
  ] });
}
const Ge = {
  "self-managed": "Conjure checks the files and the registration code, but cannot start your program. Start it yourself and confirm it appears in Apps → Library.",
  "client-install": "Conjure checks the install command for syntax errors, but cannot run it on your machine. Run the steps yourself.",
  "native-launcher": "Conjure checks the open command, but cannot build or open native programs. Click Open in Apps → Library yourself."
};
function Je({ items: n, selected: a, onToggle: r }) {
  const i = n.filter((c) => a.includes(c.id));
  return /* @__PURE__ */ t("details", { className: "cj-panel", children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(T, { name: "advanced" }) }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "Advanced parts", children: n.map((c) => /* @__PURE__ */ t("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: a.includes(c.id), onChange: () => r(c.id) }),
      /* @__PURE__ */ e("strong", { children: c.label }),
      /* @__PURE__ */ e("span", { className: "cj-tag", children: "not fully checked" }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: c.reason })
    ] }, c.id)) }),
    i.length > 0 && /* @__PURE__ */ t("div", { role: "note", className: "cj-warn cj-stack", children: [
      /* @__PURE__ */ e("strong", { children: "Checks Conjure will skip, and what you must test yourself:" }),
      i.map((c) => /* @__PURE__ */ t("p", { children: [
        c.label,
        ": ",
        Ge[c.id] ?? c.reason
      ] }, c.id))
    ] })
  ] });
}
function pe(n, a) {
  var d, m;
  const r = Object.fromEntries(a.map((s) => [s.id, s])), i = [...new Set(n)], c = {};
  for (let s = 0; s < i.length; s++)
    for (const j of ((d = r[i[s]]) == null ? void 0 : d.needs) ?? [])
      i.includes(j) || (i.push(j), c[j] = `${r[i[s]].label} needs a ${((m = r[j]) == null ? void 0 : m.label.toLowerCase()) ?? j}`);
  return { ids: i, added: c };
}
function Xe({ all: n, value: a, onChange: r, added: i }) {
  const c = n.filter((s) => s.level === "full"), d = n.filter((s) => s.level === "unchecked");
  function m(s) {
    const j = a.ingredients.includes(s) ? a.ingredients.filter((f) => f !== s) : [...a.ingredients, s], o = pe(j, n);
    r({ ...a, ingredients: o.ids, letConjureDecide: !1 }, o.added);
  }
  return /* @__PURE__ */ t("section", { className: "cj-panel cj-stack cj-scrollbox", "aria-labelledby": "cj-ingredients", children: [
    /* @__PURE__ */ e("h2", { id: "cj-ingredients", children: /* @__PURE__ */ e(T, { name: "ingredients" }) }),
    /* @__PURE__ */ t("fieldset", { className: "cj-stack", children: [
      /* @__PURE__ */ e("legend", { children: "Options" }),
      /* @__PURE__ */ t("div", { className: "cj-row", role: "radiogroup", "aria-label": "Backend runtime", children: [
        "Backend runtime:",
        ["python", "node"].map((s) => /* @__PURE__ */ t("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-runtime", checked: a.backendRuntime === s, onChange: () => r({ ...a, backendRuntime: s }, i) }),
          s === "python" ? "Python" : "Node"
        ] }, s))
      ] }),
      /* @__PURE__ */ t("div", { className: "cj-row", role: "radiogroup", "aria-label": "Lifecycle", children: [
        "Managed by:",
        ["gateway", "app"].map((s) => /* @__PURE__ */ t("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-lifecycle", checked: a.lifecycle === s, onChange: () => r({ ...a, lifecycle: s }, i) }),
          s === "gateway" ? "Crew (recommended)" : "The app itself"
        ] }, s))
      ] })
    ] }),
    /* @__PURE__ */ t("label", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "checkbox",
          checked: a.letConjureDecide,
          onChange: (s) => r({ ...a, letConjureDecide: s.target.checked, ingredients: s.target.checked ? [] : a.ingredients }, {})
        }
      ),
      "Let Conjure decide which parts the app needs"
    ] }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "App parts", children: c.map((s) => /* @__PURE__ */ t("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: a.ingredients.includes(s.id), onChange: () => m(s.id) }),
      /* @__PURE__ */ e("strong", { children: s.label }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: s.explain }),
      i[s.id] && /* @__PURE__ */ t("span", { className: "cj-ok", children: [
        "Added: ",
        i[s.id]
      ] })
    ] }, s.id)) }),
    /* @__PURE__ */ e(Je, { items: d, selected: a.ingredients, onToggle: m })
  ] });
}
function he({ buildId: n, current: a }) {
  var y;
  const [r, i] = h([]), [c, d] = h(a ?? ""), [m, s] = h(null), [j, o] = h(!1), [f, g] = h(!1), [w, x] = h(""), [u, N] = h(0), C = Y(null);
  F(() => {
    A.get("/models").then((p) => {
      i(p.models ?? []), d((k) => k || a || p.default || "");
    }).catch(() => i([]));
  }, [a]), F(() => {
    if (!f) return;
    const p = (k) => {
      C.current && !C.current.contains(k.target) && g(!1);
    };
    return document.addEventListener("mousedown", p), () => document.removeEventListener("mousedown", p);
  }, [f]);
  const E = Ce(() => {
    const p = w.trim().toLowerCase();
    return p ? r.filter((k) => k.name.toLowerCase().includes(p) || k.id.toLowerCase().includes(p)) : r;
  }, [r, w]);
  async function v(p) {
    if (g(!1), x(""), p === c) return;
    const k = c;
    d(p), o(!0), s(null);
    try {
      n ? await A.post(`/builds/${n}/model`, { model: p }) : await A.post("/settings/model", { model: p });
    } catch (z) {
      d(k), s(z instanceof Error ? z.message : "Crew did not switch the model.");
    } finally {
      o(!1);
    }
  }
  function P(p) {
    p.key === "Escape" ? g(!1) : p.key === "ArrowDown" ? (p.preventDefault(), N((k) => Math.min(k + 1, E.length - 1))) : p.key === "ArrowUp" ? (p.preventDefault(), N((k) => Math.max(k - 1, 0))) : p.key === "Enter" && E[u] && (p.preventDefault(), v(E[u].id));
  }
  if (r.length === 0) return null;
  const l = ((y = r.find((p) => p.id === c)) == null ? void 0 : y.name) ?? (c || "Crew default");
  return /* @__PURE__ */ t("div", { className: "cj-model", ref: C, children: [
    /* @__PURE__ */ t(
      "button",
      {
        type: "button",
        className: "cj-model-trigger",
        "aria-label": "Model",
        "aria-haspopup": "listbox",
        "aria-expanded": f,
        disabled: j,
        onClick: () => {
          g((p) => !p), N(Math.max(0, E.findIndex((p) => p.id === c)));
        },
        children: [
          j ? /* @__PURE__ */ e("span", { className: "cj-spin", "aria-hidden": "true", children: /* @__PURE__ */ e(U, { size: 13 }) }) : /* @__PURE__ */ e(Ee, { size: 13, "aria-hidden": "true" }),
          /* @__PURE__ */ e("span", { className: "cj-model-name", children: l }),
          /* @__PURE__ */ e(Pe, { size: 12, "aria-hidden": "true", className: "cj-model-chev" })
        ]
      }
    ),
    f && /* @__PURE__ */ t("div", { className: "cj-model-menu", onKeyDown: P, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          autoFocus: !0,
          "aria-label": "Filter models",
          placeholder: "Type to filter",
          value: w,
          onChange: (p) => {
            x(p.target.value), N(0);
          }
        }
      ),
      /* @__PURE__ */ t("ul", { role: "listbox", "aria-label": "Models", className: "cj-model-list", children: [
        E.map((p, k) => /* @__PURE__ */ t(
          "li",
          {
            role: "option",
            "aria-selected": p.id === c,
            "data-active": k === u,
            className: "cj-model-row",
            onMouseEnter: () => N(k),
            onClick: () => v(p.id),
            children: [
              /* @__PURE__ */ e("span", { className: "cj-model-check", children: p.id === c && /* @__PURE__ */ e(ze, { size: 13, "aria-hidden": "true" }) }),
              /* @__PURE__ */ t("span", { className: "cj-model-text", children: [
                /* @__PURE__ */ e("span", { className: "cj-model-title", children: p.name }),
                p.name !== p.id && /* @__PURE__ */ e("span", { className: "cj-model-id", children: p.id })
              ] })
            ]
          },
          p.id
        )),
        E.length === 0 && /* @__PURE__ */ e("li", { className: "cj-model-empty", children: "No model matches." })
      ] }),
      /* @__PURE__ */ e("div", { className: "cj-model-foot", children: "Saved for new builds too" })
    ] }),
    m && /* @__PURE__ */ e("span", { className: "cj-error cj-small", children: m })
  ] });
}
function Qe({ spells: n, onPick: a, picked: r }) {
  return n.length === 0 ? null : /* @__PURE__ */ t("div", { className: "cj-stack cj-tight", "aria-labelledby": "cj-starters", children: [
    /* @__PURE__ */ e("span", { id: "cj-starters", className: "cj-small", children: /* @__PURE__ */ e(T, { name: "starters" }) }),
    /* @__PURE__ */ e("ul", { className: "cj-chips", children: n.map((i) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ e(
      "button",
      {
        className: "cj-chip",
        title: r === i.id ? "Click again to clear" : i.summary,
        "aria-pressed": r === i.id,
        onClick: () => a(i),
        children: i.name
      }
    ) }, i.id)) })
  ] });
}
const Ze = {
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
function me(n) {
  const a = typeof n == "string" ? n.toLowerCase() : "";
  return a === "light" || a.endsWith("-light") ? "light" : a === "dark" || a.endsWith("-dark") ? "dark" : (typeof document < "u" ? document.documentElement.dataset.mode : void 0) === "light" ? "light" : "dark";
}
function en(n) {
  return Object.fromEntries(Object.entries(Ze[me(n)]).map(([a, r]) => [`--cj-${a}`, r]));
}
const nn = ".conjure{background:var(--cj-bg);color:var(--cj-text);height:100%;min-height:520px;font-family:inherit;padding:16px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px}.conjure .cj-header{justify-content:space-between;flex:none}.conjure .cj-header h1{margin:0;font-size:1.25em}.conjure .cj-shell{flex:1;min-height:0;display:grid;grid-template-columns:220px minmax(0,1fr) minmax(420px,540px);gap:12px}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{min-height:0;overflow-y:auto}.conjure .cj-chat{display:flex;flex-direction:column;gap:10px}.conjure .cj-messages{flex:1;min-height:0;overflow-y:auto;list-style:none;padding:0;margin:0}.conjure .cj-chat{padding:10px;overflow:hidden}.conjure .cj-embed{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}.conjure .cj-embed>*{flex:1;min-height:0}.conjure .cj-questions{display:flex;flex-direction:column;gap:8px;padding:8px 4px}.conjure .cj-question{display:flex;flex-direction:column;align-items:flex-start;gap:4px}.conjure .cj-bubble{border:1px solid var(--cj-border);border-radius:10px;padding:8px 10px;white-space:pre-wrap}.conjure .cj-bubble-user{align-self:flex-end;background:var(--cj-bg);color:var(--cj-muted)}.conjure button.cj-primary.cj-small{padding:5px 10px}@media (max-width: 900px){.conjure{height:auto}.conjure .cj-shell{grid-template-columns:1fr}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{overflow:visible}}.conjure .cj-small{font-size:.85em}.conjure .cj-tight{gap:6px}.conjure h2.cj-small{margin:4px 0 0}.conjure .cj-chips,.conjure .cj-builds{list-style:none;padding:0;margin:0;display:flex;gap:6px}.conjure .cj-chips{flex-wrap:wrap}.conjure .cj-builds{flex-direction:column}.conjure button.cj-chip{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:999px;padding:4px 10px;font:inherit;font-size:.85em;cursor:pointer}.conjure button.cj-chip[aria-pressed=true]{border-color:var(--cj-ghost);color:var(--cj-ghost)}.conjure button.cj-build{width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;background:transparent;color:var(--cj-text);border:1px solid transparent;border-radius:8px;padding:6px 8px;font:inherit;cursor:pointer}.conjure button.cj-build:hover{border-color:var(--cj-border)}.conjure button.cj-build[aria-current=true]{background:var(--cj-surface);border-color:var(--cj-border)}.conjure .cj-card{display:flex;align-items:center;gap:4px;border:1px solid var(--cj-border);border-radius:8px;padding-right:4px}.conjure .cj-card[data-selected=true]{background:var(--cj-surface);border-color:var(--cj-accentText)}.conjure .cj-card button.cj-build{flex:1;min-width:0;border:0;background:transparent}.conjure .cj-icons{display:flex;gap:2px;flex:none}.conjure button.cj-icon{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;background:transparent;color:var(--cj-muted);border:1px solid transparent;border-radius:6px;cursor:pointer}.conjure button.cj-icon:hover{color:var(--cj-text);border-color:var(--cj-border)}.conjure button.cj-icon.cj-error{color:var(--cj-danger)}.conjure button.cj-link{background:none;border:0;padding:0;color:var(--cj-ghost);font:inherit;cursor:pointer;text-decoration:underline}.conjure button.cj-link.cj-error{color:var(--cj-danger)}.conjure button.cj-chip:focus-visible,.conjure button.cj-build:focus-visible,.conjure button.cj-link:focus-visible{outline:2px solid var(--cj-accent);outline-offset:2px}.conjure *{box-sizing:border-box}.conjure h1,.conjure h2,.conjure h3{color:var(--cj-text);margin:0 0 8px}.conjure .cj-label-plain{color:var(--cj-muted);font-weight:400;font-size:.85em}.conjure .cj-muted{color:var(--cj-muted)}.conjure .cj-panel{background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:12px;padding:16px}.conjure .cj-stack{display:flex;flex-direction:column;gap:12px}.conjure .cj-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.conjure button.cj-primary{background:var(--cj-accent);color:var(--cj-onAccent);border:0;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer}.conjure button.cj-primary:disabled{opacity:.6;cursor:not-allowed}.conjure button.cj-primary .cj-label-plain{color:var(--cj-onAccent)}.conjure button.cj-secondary{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:8px 12px;cursor:pointer}.conjure button:focus-visible,.conjure input:focus-visible,.conjure textarea:focus-visible,.conjure summary:focus-visible{outline:2px solid var(--cj-accent);outline-offset:2px}.conjure textarea,.conjure input[type=text]{width:100%;background:var(--cj-bg);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:10px;font:inherit}.conjure textarea:focus,.conjure input[type=text]:focus{border-color:var(--cj-accent);outline:1px solid var(--cj-accent);outline-offset:0}.conjure .cj-tag{display:inline-block;border:1px solid var(--cj-bruise);color:var(--cj-bruise);border-radius:999px;padding:0 8px;font-size:.75em}.conjure .cj-warn{color:var(--cj-warn)}.conjure .cj-ok{color:var(--cj-ghost)}.conjure .cj-error{color:var(--cj-danger)}.conjure .cj-stages{display:flex;gap:2px;align-items:center;flex-wrap:nowrap;min-width:0;overflow-x:auto;list-style:none;padding:0;margin:0}.conjure .cj-stage{border:1px solid var(--cj-border);border-radius:8px;padding:3px 8px;font-size:.85em;white-space:nowrap;color:var(--cj-muted)}.conjure .cj-stage[data-state=done]{color:var(--cj-accentText);border-color:var(--cj-accentText)}.conjure .cj-stage[data-state=current]{color:var(--cj-onAccent);background:var(--cj-accent);border-color:var(--cj-accent);font-weight:700}.conjure .cj-stage[data-state=failed]{color:var(--cj-danger);border-color:var(--cj-danger)}.conjure .cj-arrow{display:inline-flex;list-style:none;color:var(--cj-muted)}.conjure .cj-stage[data-state=current] .cj-label-plain{color:var(--cj-onAccent)}.conjure .cj-arrow[data-state=reached],.conjure .cj-arrow[data-state=working]{color:var(--cj-accentText)}.conjure .cj-spin{display:inline-flex;transform-origin:50% 50%;animation:cj-spin 1s linear infinite}.conjure table{width:100%;border-collapse:collapse}.conjure th,.conjure td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--cj-border)}.conjure .cj-with-icon{display:inline-flex;align-items:center;gap:8px}.conjure .cj-ghost{display:inline-flex;vertical-align:middle;color:var(--cj-ghost)}.conjure .cj-ghost[data-running=true]{animation:cj-float 1.4s ease-in-out infinite}@keyframes cj-float{0%,to{transform:translateY(0)}50%{transform:translateY(-3px)}}@keyframes cj-spin{0%{transform:rotate(0)}to{transform:rotate(360deg)}}@media (prefers-reduced-motion: reduce){.conjure .cj-ghost[data-running=true],.conjure .cj-spin{animation:none}}.conjure .cj-pass{color:var(--cj-accentText)}.conjure .cj-rules{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:6px}.conjure .cj-rule{display:grid;grid-template-columns:18px 76px 1fr;gap:6px;align-items:start}.conjure .cj-rule>.cj-small{grid-column:3}.conjure button.cj-link.cj-plain-link{color:var(--cj-accent);text-decoration:none;font-weight:600}.conjure button.cj-link.cj-plain-link:hover{text-decoration:underline}.conjure button.cj-build strong{font-size:.85em;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.conjure button.cj-icon{position:relative}.conjure button.cj-icon[data-tip]:hover:after,.conjure button.cj-icon[data-tip]:focus-visible:after{content:attr(data-tip);position:absolute;right:0;top:calc(100% + 4px);z-index:20;white-space:nowrap;font-size:11px;padding:3px 6px;border-radius:4px;background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);pointer-events:none;box-shadow:0 2px 6px #00000040}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat,.conjure .cj-scrollbox{overscroll-behavior:contain}.conjure .cj-scrollbox{overflow-y:auto}.conjure .cj-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.conjure .cj-track{flex-wrap:nowrap;min-width:0}.conjure button.cj-cancel:hover,.conjure button.cj-cancel:focus-visible{border-color:var(--cj-danger);color:var(--cj-danger)}@media (min-width: 901px){.conjure .cj-main{display:flex;flex-direction:column;overflow:hidden}.conjure .cj-main>*{flex:0 1 auto;min-height:0;overflow-y:auto}.conjure .cj-main>.cj-fixed{flex:none;overflow:visible}}.conjure .cj-model{position:relative;display:flex;flex-direction:column;gap:4px;padding-top:4px}.conjure button.cj-model-trigger{display:inline-flex;align-items:center;gap:6px;height:28px;min-width:0;align-self:flex-start;background:transparent;border:0;padding:0 4px;border-radius:6px;color:var(--cj-muted);font:inherit;font-size:12px;cursor:pointer}.conjure button.cj-model-trigger:hover{color:var(--cj-text)}.conjure .cj-model-name{max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}.conjure .cj-model-chev{flex:none}.conjure .cj-model-menu{position:absolute;bottom:calc(100% + 4px);left:0;z-index:30;width:min(320px,100%);max-height:300px;display:flex;flex-direction:column;background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:12px;box-shadow:0 8px 24px #00000059;overflow:hidden}.conjure .cj-model-menu input[type=text]{margin:6px;width:calc(100% - 12px);padding:4px 8px;font-size:13px}.conjure .cj-model-list{list-style:none;margin:0;padding:4px;overflow-y:auto;flex:1;min-height:0}.conjure .cj-model-row{display:flex;align-items:center;gap:10px;padding:6px 10px;border-radius:8px;cursor:pointer}.conjure .cj-model-row[data-active=true]{background:var(--cj-bg)}.conjure .cj-model-check{width:14px;flex:none;color:var(--cj-accent);display:inline-flex}.conjure .cj-model-text{display:flex;flex-direction:column;min-width:0}.conjure .cj-model-title{font-size:13px;font-weight:600;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.conjure .cj-model-row[aria-selected=true] .cj-model-title{color:var(--cj-accent)}.conjure .cj-model-id{font-size:11px;color:var(--cj-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.conjure .cj-model-empty{padding:10px;font-size:12px;color:var(--cj-muted)}.conjure .cj-model-foot{padding:6px 12px;font-size:11px;color:var(--cj-muted);border-top:1px solid var(--cj-border)}.conjure button.cj-secondary.cj-go:hover,.conjure button.cj-secondary.cj-go:focus-visible{border-color:var(--cj-accent);color:var(--cj-accent)}.conjure button.cj-secondary.cj-go:disabled{cursor:not-allowed}.conjure .cj-report{display:flex;flex-direction:column;gap:20px;padding-top:10px}.conjure .cj-report-section+.cj-report-section{border-top:1px solid var(--cj-border);padding-top:16px}.conjure .cj-folders{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.conjure .cj-builds li:nth-last-child(-n+2) button.cj-icon[data-tip]:hover:after,.conjure .cj-builds li:nth-last-child(-n+2) button.cj-icon[data-tip]:focus-visible:after{top:auto;bottom:calc(100% + 4px)}.conjure .cj-busy-note{margin:0;padding:6px 4px}", K = { ingredients: [], backendRuntime: "python", os: ["macos", "linux", "windows"], lifecycle: "gateway", letConjureDecide: !0 };
function tn(n, a) {
  return n.letConjureDecide || n.ingredients.length === 0 ? "Conjure decides" : n.ingredients.map((r) => {
    var i;
    return ((i = a.find((c) => c.id === r)) == null ? void 0 : i.label) ?? r;
  }).join(", ");
}
const je = "conjure.seenPassed";
function an() {
  try {
    return JSON.parse(localStorage.getItem(je) || "{}");
  } catch {
    return {};
  }
}
function cn(n) {
  try {
    localStorage.setItem(je, JSON.stringify(n));
  } catch {
  }
}
function rn(n, a) {
  return n.filter((r) => r.status === "waiting_user" || r.status === "passed" && a[r.id] !== r.updatedAt).length;
}
function sn() {
  const n = Y(null);
  return Se(() => {
    const a = n.current;
    if (!a || typeof window > "u") return;
    const r = () => {
      if (window.innerWidth <= 900) {
        a.style.height = "";
        return;
      }
      a.style.height = `${Math.max(520, window.innerHeight - a.getBoundingClientRect().top)}px`;
    };
    r(), window.addEventListener("resize", r);
    const i = typeof ResizeObserver < "u" ? new ResizeObserver(r) : null;
    return i == null || i.observe(document.body), () => {
      window.removeEventListener("resize", r), i == null || i.disconnect();
    };
  }, []), n;
}
function ln({ renderBuild: n, renderCrypt: a }) {
  var Z, ee;
  const r = me((Z = Ue()) == null ? void 0 : Z.mode), i = sn(), c = (ee = He) == null ? void 0 : ee(), [d, m] = h([]), [s, j] = h([]), [o, f] = h(null), [g, w] = h(null), [x, u] = h([]), [N, C] = h(K), [E, v] = h({}), [P, l] = h(""), [y, p] = h(null), [k, z] = h(!1), [B, L] = h(null), [G, J] = h(!1), [ge, X] = h(!1), [_, fe] = h(() => an());
  F(() => {
    const b = x.find((S) => S.id === y);
    if (b && b.status === "passed" && _[b.id] !== b.updatedAt) {
      const S = { ..._, [b.id]: b.updatedAt };
      fe(S), cn(S);
    }
  }, [y, x, _]);
  const Q = rn(x, _);
  F(() => {
    try {
      c == null || c(Q);
    } catch {
    }
  }, [Q, c]);
  const I = de(async () => {
    const S = (await A.get("/builds")).builds ?? [];
    return u(S), p((D) => D && !S.some((ke) => ke.id === D) ? null : D), S;
  }, []);
  F(() => {
    A.get("/ingredients").then((b) => m(b.ingredients ?? [])).catch(() => L("Could not load the app parts.")), A.get("/spells").then((b) => j(b.spells ?? [])).catch(() => {
    }), A.get("/docs/status").then(w).catch(() => {
    }), I().then((b) => {
      const S = b.find((D) => D.status === "running" || D.status === "waiting_user");
      S && p((D) => D ?? S.id);
    }).catch(() => {
    });
  }, [I]);
  function be() {
    l(""), C(K), v({}), f(null);
  }
  function xe(b) {
    l(b), o && !b.trim() && f(null);
  }
  function ye(b) {
    if (b.id === o) {
      be();
      return;
    }
    const S = pe(b.ingredients, d);
    l(b.description), C({ ...K, letConjureDecide: !1, ingredients: S.ids, backendRuntime: b.options.backendRuntime ?? "python" }), v(S.added), f(b.id), L(null);
  }
  async function we() {
    L(null), X(!0);
    try {
      const b = await A.post("/builds", { description: P, selections: N, spellId: o });
      p(b.build.id), z(!1), await I();
    } catch (b) {
      if (b instanceof $ && b.code === "busy") {
        const S = b.body.running;
        L(`The cauldron is busy with ${(S == null ? void 0 : S.appName) || (S == null ? void 0 : S.id) || "another build"}. Wait for it, or cancel it first.`);
      } else
        L(b instanceof Error ? b.message : "Could not start the build.");
    } finally {
      X(!1);
    }
  }
  async function ve() {
    J(!0);
    try {
      await A.post("/docs/sync"), w(await A.get("/docs/status"));
    } finally {
      J(!1);
    }
  }
  const Ne = /* @__PURE__ */ t("div", { className: "cj-main cj-stack", "aria-label": "New app", children: [
    /* @__PURE__ */ t(qe, { value: P, onChange: xe, onPlan: we, disabled: ge, error: B, children: [
      /* @__PURE__ */ t("div", { className: "cj-row cj-small", children: [
        /* @__PURE__ */ t("span", { children: [
          /* @__PURE__ */ e(T, { name: "ingredients" }),
          ": ",
          /* @__PURE__ */ e("strong", { children: tn(N, d) })
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-link cj-plain-link", "aria-expanded": k, onClick: () => z((b) => !b), children: k ? "Hide parts" : "Edit parts" })
      ] }),
      /* @__PURE__ */ e(Qe, { spells: s, onPick: ye, picked: o })
    ] }),
    k && /* @__PURE__ */ e(
      Xe,
      {
        all: d,
        value: N,
        added: E,
        onChange: (b, S) => {
          C(b), v(S);
        }
      }
    )
  ] });
  return /* @__PURE__ */ t("div", { ref: i, className: "conjure", "data-mode": r, style: en(r), children: [
    /* @__PURE__ */ e("style", { children: nn }),
    /* @__PURE__ */ t("header", { className: "cj-row cj-header", children: [
      /* @__PURE__ */ t("h1", { children: [
        /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": x.some((b) => b.status === "running"), "aria-hidden": "true", children: /* @__PURE__ */ e(ue, { size: 22 }) }),
        " ",
        /* @__PURE__ */ e(T, { name: "builder" })
      ] }),
      (g == null ? void 0 : g.stale) && /* @__PURE__ */ t("div", { role: "status", className: "cj-row cj-warn cj-small", children: [
        /* @__PURE__ */ t("span", { children: [
          /* @__PURE__ */ e(T, { name: "docs" }),
          " are over ",
          g.staleDays,
          " days old."
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: ve, disabled: G, children: G ? "Syncing…" : "Sync docs" })
      ] })
    ] }),
    /* @__PURE__ */ t("div", { className: "cj-shell", children: [
      /* @__PURE__ */ t("aside", { className: "cj-rail cj-stack", "aria-label": "Builds", children: [
        /* @__PURE__ */ t("button", { className: "cj-primary cj-with-icon", onClick: () => {
          p(null), L(null);
        }, "aria-pressed": y === null, children: [
          /* @__PURE__ */ e($e, { size: 16, "aria-hidden": "true" }),
          " New app"
        ] }),
        a == null ? void 0 : a(x, p, () => {
          I().catch(() => {
          });
        }, y)
      ] }),
      y && n ? n(y, () => {
        I().catch(() => {
        });
      }) : /* @__PURE__ */ t(M, { children: [
        Ne,
        /* @__PURE__ */ t("section", { className: "cj-chat cj-panel", "aria-label": "Chat with the build agent", children: [
          /* @__PURE__ */ e("strong", { children: "Conversation" }),
          /* @__PURE__ */ t("p", { className: "cj-muted", children: [
            /* @__PURE__ */ e(T, { name: "agent" }),
            " talks to you here once you start a plan."
          ] }),
          /* @__PURE__ */ e("div", { style: { marginTop: "auto" }, children: /* @__PURE__ */ e(he, {}) })
        ] })
      ] })
    ] })
  ] });
}
async function on() {
  throw new Error("The Conjurer is busy with this stage.");
}
function dn({ buildId: n, slotKey: a, canReply: r, questions: i, onReply: c, version: d, model: m, busy: s = !1 }) {
  const j = q(), o = r && i && i.length > 0, f = /* @__PURE__ */ e("p", { className: "cj-muted cj-small cj-busy-note", role: "status", children: "The Conjurer is busy with this stage. You can send messages again when it stops, or press Cancel build." }), g = o ? /* @__PURE__ */ e("div", { className: "cj-questions", role: "group", "aria-label": "Questions", children: i.map((w, x) => /* @__PURE__ */ t("div", { className: "cj-question", children: [
    /* @__PURE__ */ e("strong", { children: w.question }),
    /* @__PURE__ */ t("button", { className: "cj-chip", onClick: () => c(w.recommended), title: "Send the recommended answer", children: [
      "Use recommended: ",
      w.recommended
    ] })
  ] }, x)) }) : null;
  return /* @__PURE__ */ t("section", { className: "cj-chat cj-panel", "aria-label": "Chat with the build agent", children: [
    /* @__PURE__ */ t("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
      /* @__PURE__ */ e("strong", { children: "Conversation" }),
      /* @__PURE__ */ t("button", { className: "cj-primary cj-small cj-with-icon", onClick: () => j(`/chat?sid=${encodeURIComponent(a)}`), children: [
        /* @__PURE__ */ e(Be, { size: 14, "aria-hidden": "true" }),
        " Open full chat"
      ] })
    ] }),
    ne ? /* @__PURE__ */ e("div", { className: "cj-embed", children: /* @__PURE__ */ e(
      ne,
      {
        slotKey: a,
        frameless: !0,
        startAtBottom: !0,
        hide: ["header"],
        placeholder: r ? "Answer the Conjurer, or ask for changes" : "Message the Conjurer",
        aboveComposer: s ? f : g,
        onSend: s ? on : r ? (w) => c(w) : void 0
      }
    ) }) : /* @__PURE__ */ e(un, { buildId: n, version: d, canReply: r, askBox: g, onReply: c }),
    /* @__PURE__ */ e(he, { buildId: n, current: m })
  ] });
}
function un({ buildId: n, version: a, canReply: r, askBox: i, onReply: c }) {
  const [d, m] = h([]), [s, j] = h(""), [o, f] = h(!1), g = Y(null);
  F(() => {
    A.get(`/builds/${n}/messages?limit=30`).then((x) => m(x.messages ?? [])).catch(() => m([]));
  }, [n, a]), F(() => {
    g.current && (g.current.scrollTop = g.current.scrollHeight);
  }, [d]);
  async function w() {
    f(!0);
    try {
      await c(s), j("");
    } finally {
      f(!1);
    }
  }
  return /* @__PURE__ */ t(M, { children: [
    /* @__PURE__ */ e("ul", { className: "cj-stack cj-messages", ref: g, children: d.slice(-30).map((x, u) => /* @__PURE__ */ e("li", { className: x.role === "user" ? "cj-bubble cj-bubble-user" : "cj-bubble", children: (x.content ?? x.text ?? "").slice(0, 600) }, u)) }),
    i,
    r && /* @__PURE__ */ t("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Reply", value: s, onChange: (x) => j(x.target.value), placeholder: "Answer the questions" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: w, disabled: !s.trim() || o, children: "Send" })
    ] })
  ] });
}
function pn({ findings: n, round: a }) {
  return /* @__PURE__ */ t("section", { className: "cj-panel cj-stack", "aria-label": "Check findings", children: [
    /* @__PURE__ */ t("h3", { children: [
      /* @__PURE__ */ e(T, { name: "checker" }),
      " ",
      /* @__PURE__ */ t("span", { className: "cj-muted", children: [
        "round ",
        a
      ] })
    ] }),
    n.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-ok", children: "No findings." }) : /* @__PURE__ */ t("table", { children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ t("tr", { children: [
        /* @__PURE__ */ e("th", { children: "Rule" }),
        /* @__PURE__ */ e("th", { children: "File" }),
        /* @__PURE__ */ e("th", { children: "Message" })
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: n.map((r, i) => /* @__PURE__ */ t("tr", { children: [
        /* @__PURE__ */ e("td", { className: r.severity === "error" ? "cj-error" : "cj-warn", children: r.rule }),
        /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("code", { children: r.path }) }),
        /* @__PURE__ */ e("td", { children: r.message })
      ] }, i)) })
    ] })
  ] });
}
const ae = R[5];
function hn({ build: n, permissions: a, pageRoute: r, onChanged: i }) {
  const c = q(), [d, m] = h(!1), [s, j] = h(!1), [o, f] = h(!1), [g, w] = h(null), [x, u] = h(null), [N, C] = h(!1), [E, v] = h(!1);
  if (n.status === "failed" || n.status === "cancelled") return null;
  const P = n.status === "installed", l = [`kirocrew app install ${n.sourcePath}`, `kirocrew app enable ${n.appName}`, `kirocrew app dev ${n.appName}`];
  async function y(k, z = {}) {
    C(!0), u(null);
    try {
      const B = await A.post(k, z);
      w(B.handOff ?? null), f(!1), i();
    } catch (B) {
      B instanceof $ && B.code === "name_clash" ? f(!0) : B instanceof $ ? u({ text: B.message, commands: B.body.commands }) : u({ text: "Something went wrong." });
    } finally {
      C(!1);
    }
  }
  async function p(k) {
    var z;
    try {
      await ((z = navigator.clipboard) == null ? void 0 : z.writeText(k)), v(!0);
    } catch {
      v(!1);
    }
  }
  return /* @__PURE__ */ t("section", { className: "cj-panel cj-stack cj-fixed", "aria-label": "Install", children: [
    /* @__PURE__ */ e("h3", { children: /* @__PURE__ */ e(T, { themed: ae.themed, plain: ae.plain }) }),
    P ? /* @__PURE__ */ t("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("span", { className: "cj-ok", children: "Installed and enabled." }),
      r && /* @__PURE__ */ e("button", { className: "cj-primary", onClick: () => c(r), children: "Open app" })
    ] }) : g ? /* @__PURE__ */ t("div", { className: "cj-stack", children: [
      /* @__PURE__ */ t("p", { children: [
        "Crew lets only you, the owner, ",
        g.verb,
        " apps. Do this, then press Done:"
      ] }),
      /* @__PURE__ */ e("ol", { children: g.steps.map((k, z) => /* @__PURE__ */ e("li", { children: k }, z)) }),
      /* @__PURE__ */ t("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("code", { children: g.sourcePath }),
        /* @__PURE__ */ e(
          "button",
          {
            className: "cj-primary",
            onClick: async () => {
              await p(g.sourcePath), c(g.appStoreRoute);
            },
            children: "Copy path and open the App Store"
          }
        ),
        E && /* @__PURE__ */ e("span", { className: "cj-ok", children: "Path copied. Paste it in Sources → Install from a local directory." })
      ] }),
      /* @__PURE__ */ t("details", { children: [
        /* @__PURE__ */ e("summary", { children: "Or use a terminal on the Crew host" }),
        /* @__PURE__ */ e("pre", { children: g.commands.join(`
`) })
      ] }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: N, onClick: () => y(`/builds/${n.id}/${g.verb}/confirm`), children: "Done" })
    ] }) : s ? /* @__PURE__ */ t("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "No problem. To install it later, run:" }),
      /* @__PURE__ */ e("pre", { children: l.join(`
`) })
    ] }) : o ? /* @__PURE__ */ t("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ t("p", { className: "cj-warn", children: [
        "An app named ",
        n.appName,
        " is already installed. Replace it?"
      ] }),
      /* @__PURE__ */ t("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: N, onClick: () => y(`/builds/${n.id}/install`, { replaceExisting: !0 }), children: "Yes, replace it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => {
          f(!1), j(!0);
        }, children: "No, keep the installed one" })
      ] })
    ] }) : /* @__PURE__ */ t("div", { className: "cj-stack", children: [
      /* @__PURE__ */ t("p", { children: [
        "Install and enable ",
        n.appName,
        " now? It declares these permissions:"
      ] }),
      /* @__PURE__ */ e("pre", { children: JSON.stringify(a, null, 2) }),
      /* @__PURE__ */ t("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: N || d, onClick: () => {
          m(!0), y(`/builds/${n.id}/install`);
        }, children: "Yes, install it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => j(!0), children: "Not now" })
      ] })
    ] }),
    x && /* @__PURE__ */ t("div", { role: "alert", className: "cj-error cj-stack", children: [
      /* @__PURE__ */ e("p", { children: x.text }),
      x.commands && /* @__PURE__ */ e("pre", { children: x.commands.join(`
`) })
    ] })
  ] });
}
const mn = { build: "cj-ok", unchecked: "cj-warn", "not built": "cj-error" };
function jn({ plan: n, onApprove: a, onAskChanges: r, nameClash: i, busy: c }) {
  const [d, m] = h(""), [s, j] = h("");
  return /* @__PURE__ */ t("section", { className: "cj-panel cj-stack", "aria-label": "Build plan", children: [
    /* @__PURE__ */ t("h3", { children: [
      n.displayName,
      " ",
      /* @__PURE__ */ t("span", { className: "cj-muted", children: [
        "(",
        n.name,
        ")"
      ] })
    ] }),
    /* @__PURE__ */ e("p", { children: n.description }),
    /* @__PURE__ */ t("table", { children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ t("tr", { children: [
        /* @__PURE__ */ e("th", { children: "Part" }),
        /* @__PURE__ */ e("th", { children: "Label" }),
        /* @__PURE__ */ e("th", { children: "What and why" })
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: n.contributions.map((o, f) => /* @__PURE__ */ t("tr", { children: [
        /* @__PURE__ */ e("td", { children: o.ingredient }),
        /* @__PURE__ */ e("td", { className: mn[o.label], children: o.label }),
        /* @__PURE__ */ t("td", { children: [
          o.summary,
          o.reason && /* @__PURE__ */ e("div", { className: "cj-muted", children: o.reason }),
          o.docRef && /* @__PURE__ */ e("code", { className: "cj-muted", children: o.docRef })
        ] })
      ] }, f)) })
    ] }),
    /* @__PURE__ */ t("div", { children: [
      /* @__PURE__ */ e("strong", { children: "Permissions it will declare" }),
      n.permissions.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted", children: "None." }) : /* @__PURE__ */ e("ul", { children: n.permissions.map((o, f) => /* @__PURE__ */ t("li", { children: [
        /* @__PURE__ */ e("code", { children: o.field }),
        ": ",
        o.why,
        o.advisory && /* @__PURE__ */ e("span", { className: "cj-tag", style: { marginLeft: 6 }, children: "advisory: not enforced by Crew yet" })
      ] }, f)) })
    ] }),
    n.notBuilt.length > 0 && /* @__PURE__ */ t("div", { children: [
      /* @__PURE__ */ e("strong", { children: "Not built" }),
      /* @__PURE__ */ e("ul", { children: n.notBuilt.map((o, f) => /* @__PURE__ */ t("li", { children: [
        o.feature,
        ": ",
        o.reason
      ] }, f)) })
    ] }),
    n.credentials && n.credentials.length > 0 && /* @__PURE__ */ t("p", { className: "cj-warn", children: [
      "You will supply: ",
      n.credentials.map((o) => `${o.name} (${o.where})`).join(", ")
    ] }),
    n.suggestions && n.suggestions.length > 0 && /* @__PURE__ */ e("ul", { className: "cj-muted", children: n.suggestions.map((o, f) => /* @__PURE__ */ t("li", { children: [
      "Suggestion: ",
      o
    ] }, f)) }),
    n.filesToChange && n.filesToChange.length > 0 && /* @__PURE__ */ t("p", { children: [
      "Files that will change: ",
      /* @__PURE__ */ e("code", { children: n.filesToChange.join(", ") }),
      n.bump && /* @__PURE__ */ t(M, { children: [
        " (version bump: ",
        n.bump,
        ")"
      ] })
    ] }),
    i ? /* @__PURE__ */ t("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ t("p", { className: "cj-warn", children: [
        "An app named ",
        n.name,
        " already exists. Pick a new name, or make a new version of it."
      ] }),
      /* @__PURE__ */ t("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("input", { type: "text", "aria-label": "New app name", value: s, onChange: (o) => j(o.target.value), placeholder: "new-app-name" }),
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !s || c, onClick: () => a({ rename: s }), children: "Use this name" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: c, onClick: () => a({ asNewVersion: !0 }), children: "Make a new version" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-primary", disabled: c, onClick: () => a(), children: "Approve plan" }) }),
    /* @__PURE__ */ t("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Ask for plan changes", value: d, onChange: (o) => m(o.target.value), placeholder: "Ask for changes to the plan" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary cj-go", disabled: !d.trim() || c, onClick: () => {
        r(d), m("");
      }, children: "Ask for changes" })
    ] })
  ] });
}
const O = 3, ce = { fail: 0, warning: 1, "not run": 2, "reviewed by the Conjurer": 3, pass: 4 };
function gn(n) {
  return n.replace(/## Checks against the Pact[\s\S]*?(?=\n## |$)/, "");
}
function fn({ result: n }) {
  return n === "pass" ? /* @__PURE__ */ e(Fe, { size: 15, className: "cj-pass", "aria-label": "pass" }) : n === "fail" ? /* @__PURE__ */ e(De, { size: 15, className: "cj-error", "aria-label": "fail" }) : n === "warning" ? /* @__PURE__ */ e(Le, { size: 15, className: "cj-warn", "aria-label": "warning" }) : n === "not run" ? /* @__PURE__ */ e(Oe, { size: 15, className: "cj-muted", "aria-label": "not run" }) : /* @__PURE__ */ e(Ie, { size: 15, className: "cj-muted", "aria-label": n });
}
function re({ r: n }) {
  return /* @__PURE__ */ t("li", { className: "cj-rule", children: [
    /* @__PURE__ */ e(fn, { result: n.result }),
    /* @__PURE__ */ e("code", { children: n.id }),
    /* @__PURE__ */ e("span", { children: n.statement }),
    n.findings.map((a, r) => /* @__PURE__ */ t("span", { className: a.severity === "error" ? "cj-error cj-small" : "cj-warn cj-small", children: [
      "↳ ",
      a.path,
      ": ",
      a.message
    ] }, r))
  ] });
}
function bn({ rows: n }) {
  const [a, r] = h(!1), i = n.filter((s) => s.result !== "not applicable").sort((s, j) => (ce[s.result] ?? 5) - (ce[j.result] ?? 5)), c = n.filter((s) => s.result === "not applicable"), d = i.filter((s) => s.result === "pass").length, m = a ? i : i.slice(0, O);
  return /* @__PURE__ */ t("section", { className: "cj-stack cj-tight", "aria-label": "Checks against the Pact", children: [
    /* @__PURE__ */ t("strong", { children: [
      "Checks against ",
      /* @__PURE__ */ e(T, { name: "rules" }),
      ": ",
      d,
      " of ",
      i.length,
      " passed"
    ] }),
    /* @__PURE__ */ e("ul", { className: "cj-rules", children: m.map((s) => /* @__PURE__ */ e(re, { r: s }, s.id)) }),
    i.length > O && /* @__PURE__ */ e("button", { className: "cj-link", onClick: () => r((s) => !s), children: a ? "Show less" : `View ${i.length - O} more` }),
    c.length > 0 && /* @__PURE__ */ t("details", { children: [
      /* @__PURE__ */ t("summary", { className: "cj-muted", children: [
        "Not applicable (",
        c.length,
        ")"
      ] }),
      /* @__PURE__ */ e("ul", { className: "cj-rules", children: c.map((s) => /* @__PURE__ */ e(re, { r: s }, s.id)) })
    ] })
  ] });
}
function xn(n) {
  return n.split(/\n(?=## )/).map((a) => a.trim()).filter(Boolean);
}
const ie = /^- (\[[ x]\]|n\/a) /;
function yn({ section: n }) {
  const [a, r] = h(!1), i = n.split(`
`), c = i.findIndex((j) => ie.test(j));
  if (c < 0) return /* @__PURE__ */ e(H, { content: n });
  const d = i.slice(c).filter((j) => ie.test(j)), m = i.slice(0, c).join(`
`), s = a ? d : d.slice(0, O);
  return /* @__PURE__ */ t("div", { className: "cj-stack cj-tight", children: [
    /* @__PURE__ */ e(H, { content: `${m}

${s.join(`
`)}` }),
    d.length > O && /* @__PURE__ */ e("button", { className: "cj-link cj-plain-link", onClick: () => r((j) => !j), children: a ? "Show less" : `View ${d.length - O} more` })
  ] });
}
function wn({ report: n, pact: a }) {
  const r = xn(a ? gn(n) : n);
  return /* @__PURE__ */ t("details", { className: "cj-panel", "aria-label": W.report.plain, children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(T, { name: "report" }) }),
    /* @__PURE__ */ t("div", { className: "cj-report", children: [
      r.map((i, c) => /* @__PURE__ */ e("div", { className: "cj-report-section", children: i.startsWith("## Publish") ? /* @__PURE__ */ e(yn, { section: i }) : /* @__PURE__ */ e(H, { content: i }) }, c)),
      a && a.length > 0 && /* @__PURE__ */ e("div", { className: "cj-report-section", children: /* @__PURE__ */ e(bn, { rows: a }) })
    ] })
  ] });
}
function V(n, a) {
  const r = R.findIndex((i) => i.id === n.stage);
  return a < r ? "done" : a > r ? "todo" : n.status === "failed" || n.status === "cancelled" ? "failed" : n.status === "installed" || n.status === "passed" && n.stage === "report" ? "done" : "current";
}
function vn(n, a) {
  return n.status === "running" && V(n, a - 1) === "current" ? "working" : V(n, a) === "todo" ? "todo" : "reached";
}
const se = "cj-spin animate-spin";
function Nn({ build: n }) {
  const a = n.status === "running";
  return /* @__PURE__ */ t("div", { className: "cj-row cj-track", "aria-label": "Build stages", children: [
    /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": a, "aria-hidden": "true", children: /* @__PURE__ */ e(ue, { size: 22 }) }),
    /* @__PURE__ */ e("ol", { className: "cj-stages", children: R.map((r, i) => {
      const c = V(n, i), d = i > 0 ? vn(n, i) : null;
      return /* @__PURE__ */ t(Ae, { children: [
        d && /* @__PURE__ */ e("li", { className: "cj-arrow", "data-state": d, "aria-hidden": "true", children: d === "working" ? /* @__PURE__ */ e("span", { className: se, children: /* @__PURE__ */ e(U, { size: 16 }) }) : /* @__PURE__ */ e(Re, { size: 16 }) }),
        /* @__PURE__ */ t("li", { className: "cj-stage cj-with-icon", "data-state": c, "aria-current": c === "current" ? "step" : void 0, children: [
          i === R.length - 1 && c === "current" && a && /* @__PURE__ */ e("span", { className: se, "aria-hidden": "true", children: /* @__PURE__ */ e(U, { size: 14 }) }),
          /* @__PURE__ */ e(T, { themed: r.themed, plain: r.plain })
        ] })
      ] }, r.id);
    }) }),
    n.stage === "fix" && /* @__PURE__ */ t("span", { className: "cj-warn", children: [
      "Fix round ",
      n.fixRound,
      " of 3"
    ] })
  ] });
}
const kn = 2e3;
function Cn({ buildId: n, onChanged: a, pollMs: r = kn }) {
  const [i, c] = h(null), [d, m] = h(null), [s, j] = h(null), [o, f] = h(!1), g = Y(null), w = de(async () => {
    const v = await A.get(`/builds/${n}`);
    return c(v), v;
  }, [n]);
  F(() => {
    let v = !0;
    async function P() {
      try {
        const l = await w();
        v && l.build.status === "running" ? g.current = setTimeout(P, r) : v && a();
      } catch {
        v && m("Could not load this build.");
      }
    }
    return P(), () => {
      v = !1, g.current && clearTimeout(g.current);
    };
  }, [w, r, a]);
  async function x(v, P = {}) {
    f(!0), m(null);
    try {
      await A.post(v, P), j(null), (await w()).build.status === "running" && (g.current = setTimeout(function y() {
        w().then((p) => {
          p.build.status === "running" ? g.current = setTimeout(y, r) : a();
        });
      }, r));
    } catch (l) {
      l instanceof $ && l.code === "name_exists" ? j({ choices: l.body.choices ?? [] }) : m(l instanceof Error ? l.message : "Something went wrong.");
    } finally {
      f(!1);
    }
  }
  if (!i) return /* @__PURE__ */ e("section", { className: "cj-main cj-panel", children: d ?? "Loading the build…" });
  const u = i.build, N = u.stage === "plan" && u.status === "waiting_user", C = (u.status === "passed" || u.status === "installed") && u.stage !== "plan", E = u.status === "running" && !i.findings;
  return /* @__PURE__ */ t(M, { children: [
    /* @__PURE__ */ t("div", { className: "cj-main cj-stack", "aria-label": "Current build", children: [
      /* @__PURE__ */ t("div", { className: "cj-panel cj-stack cj-fixed", children: [
        /* @__PURE__ */ t("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("strong", { children: u.appName ?? "New app" }),
          /* @__PURE__ */ t("div", { className: "cj-row", children: [
            (u.status === "running" || u.status === "waiting_user") && /* @__PURE__ */ e("button", { className: "cj-secondary cj-cancel", disabled: o, onClick: () => x(`/builds/${u.id}/cancel`), children: "Cancel build" }),
            u.status === "failed" && (u.failure ?? "").includes("did not finish") && /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: o, onClick: () => x(`/builds/${u.id}/retry`), children: "Try again" })
          ] })
        ] }),
        /* @__PURE__ */ e(Nn, { build: u }),
        u.failure && /* @__PURE__ */ t("p", { className: "cj-error", children: [
          "Stopped: ",
          u.failure
        ] }),
        u.status === "cancelled" && /* @__PURE__ */ e("p", { className: "cj-muted", children: "Cancelled. Files were kept; nothing was installed." }),
        d && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: d })
      ] }),
      N && u.plan && /* @__PURE__ */ e(
        jn,
        {
          plan: u.plan,
          busy: o,
          nameClash: s,
          onApprove: (v) => x(`/builds/${u.id}/approve`, v ?? {}),
          onAskChanges: (v) => x(`/builds/${u.id}/messages`, { text: v })
        }
      ),
      N && u.planErrors && u.planErrors.length > 0 && /* @__PURE__ */ t("section", { className: "cj-panel cj-error", children: [
        "The plan did not match the schema: ",
        u.planErrors.join("; ")
      ] }),
      E && /* @__PURE__ */ e("p", { className: "cj-panel cj-muted", children: "Working on it. The chat on the right shows each step." }),
      C && /* @__PURE__ */ e(hn, { build: u, permissions: i.permissions ?? {}, pageRoute: i.pageRoute, onChanged: () => {
        w(), a();
      } }),
      i.findings && !N && (!C || i.findings.findings.length > 0) && /* @__PURE__ */ e(pn, { findings: i.findings.findings, round: i.findings.round }),
      i.report && /* @__PURE__ */ e(wn, { report: i.report, pact: i.pact })
    ] }),
    /* @__PURE__ */ e(
      dn,
      {
        buildId: u.id,
        slotKey: u.slotKey,
        version: u.updatedAt,
        canReply: N,
        questions: u.questions,
        model: u.model,
        busy: u.status === "running",
        onReply: (v) => x(`/builds/${u.id}/messages`, { text: v })
      }
    )
  ] });
}
function Sn({ build: n, installed: a, onClose: r, onDone: i }) {
  const c = q(), [d, m] = h(!1), [s, j] = h(!1), [o, f] = h(null), [g, w] = h(null);
  async function x(u, N = {}) {
    j(!0), w(null);
    try {
      const C = await A.post(u, N);
      C.handOff ? f(C.handOff) : i();
    } catch (C) {
      w(C instanceof $ ? { text: C.message, commands: C.body.commands } : { text: "Something went wrong." });
    } finally {
      j(!1);
    }
  }
  return /* @__PURE__ */ t("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "cj-uninstall-title", className: "cj-panel cj-stack", children: [
    /* @__PURE__ */ t("h3", { id: "cj-uninstall-title", children: [
      /* @__PURE__ */ e(T, { name: "uninstall" }),
      " ",
      n.appName,
      "?"
    ] }),
    o ? /* @__PURE__ */ t("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "Crew lets only you, the owner, uninstall apps. Do this, then press Done:" }),
      /* @__PURE__ */ e("ol", { children: o.steps.map((u, N) => /* @__PURE__ */ e("li", { children: u }, N)) }),
      /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => c("/apps/library"), children: "Open Apps → Library" }) }),
      /* @__PURE__ */ e("pre", { children: o.commands.join(`
`) }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: s, onClick: () => x(`/builds/${n.id}/uninstall/confirm`), children: "Done" })
    ] }) : /* @__PURE__ */ t("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "This will:" }),
      /* @__PURE__ */ t("ul", { children: [
        a ? /* @__PURE__ */ t("li", { children: [
          "uninstall ",
          n.appName,
          " from Crew, keeping its app data"
        ] }) : /* @__PURE__ */ t("li", { children: [
          "mark ",
          n.appName,
          " as removed (it is not installed)"
        ] }),
        d ? /* @__PURE__ */ e("li", { className: "cj-warn", children: "delete its source folder; this cannot be undone" }) : /* @__PURE__ */ e("li", { children: "keep its source folder and build report" })
      ] }),
      /* @__PURE__ */ t("label", { className: "cj-row", children: [
        /* @__PURE__ */ e("input", { type: "checkbox", checked: d, onChange: (u) => m(u.target.checked) }),
        "Also delete the source"
      ] }),
      /* @__PURE__ */ t("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: s, onClick: () => x(`/builds/${n.id}/uninstall`, { deleteSource: d }), children: "Yes, remove it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: r, children: "Keep it" })
      ] })
    ] }),
    g && /* @__PURE__ */ t("div", { role: "alert", className: "cj-error", children: [
      /* @__PURE__ */ e("p", { children: g.text }),
      g.commands && /* @__PURE__ */ e("pre", { children: g.commands.join(`
`) })
    ] })
  ] });
}
const An = {
  running: "Working",
  waiting_user: "Waiting for you",
  passed: "Passed",
  failed: "Failed",
  cancelled: "Cancelled",
  installed: "Installed"
}, le = `${W.uninstall.themed} (${W.uninstall.plain})`, Tn = 200;
let En = 1e3;
function oe(n, a) {
  const r = n.trim().replace(/\/+$/, ""), i = a.appName ?? a.id;
  return r.split("/").pop() === i ? r : `${r}/${i}`;
}
function Pn({ builds: n, onOpen: a, refresh: r, selected: i = null }) {
  const [c, d] = h(null), [m, s] = h(""), [j, o] = h(null), [f, g] = h([]), [w, x] = h(!1), [u, N] = h(null);
  async function C(l) {
    if (c) {
      o(null), N(null);
      try {
        if (c.kind === "change") {
          const y = await A.post(`/builds/${c.build.id}/change`, { description: m });
          a(y.build.id);
        } else if (c.kind === "copy") {
          const y = await A.post(`/builds/${c.build.id}/copy`, { target: l ?? oe(m, c.build) });
          o(`Copied to ${y.copiedTo}`);
        }
        d(null), s(""), r();
      } catch (y) {
        y instanceof $ && y.code === "target_exists" && typeof y.body.suggestion == "string" && N(y.body.suggestion), o(y instanceof $ ? y.message : "Something went wrong.");
      }
    }
  }
  F(() => {
    (c == null ? void 0 : c.kind) !== "copy" || f.length || A.get("/folders/presets").then((l) => g(l.presets ?? [])).catch(() => {
    });
  }, [c, f.length]);
  async function E() {
    x(!0), o(null);
    try {
      let l = await A.post("/folders/pick");
      for (let y = 0; l.pending && y < Tn; y++)
        await new Promise((p) => setTimeout(p, En)), l = await A.get("/folders/pick");
      l.path ? s(l.path) : l.unsupported && o("This computer has no folder dialog Conjure can open. Pick a place below or type a path.");
    } catch (l) {
      o(l instanceof $ ? l.message : "Could not open the folder dialog.");
    } finally {
      x(!1);
    }
  }
  async function v() {
    if (c) {
      o(null);
      try {
        await A.post(`/builds/${c.build.id}/delete`), d(null), r();
      } catch (l) {
        o(l instanceof $ ? l.message : "Something went wrong.");
      }
    }
  }
  const P = (l) => l.status === "passed" || l.status === "installed";
  return /* @__PURE__ */ t("section", { className: "cj-stack cj-tight", "aria-labelledby": "cj-past-builds", children: [
    /* @__PURE__ */ e("h2", { id: "cj-past-builds", className: "cj-small", children: /* @__PURE__ */ e(T, { name: "pastBuilds" }) }),
    n.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted cj-small", children: "Nothing built yet." }) : /* @__PURE__ */ e("ul", { className: "cj-builds", children: n.map((l) => /* @__PURE__ */ t("li", { className: "cj-card", "data-selected": i === l.id, children: [
      /* @__PURE__ */ t("button", { className: "cj-build", "aria-current": i === l.id ? "true" : void 0, onClick: () => a(l.id), children: [
        /* @__PURE__ */ e("strong", { children: l.appName ?? l.id }),
        /* @__PURE__ */ t("span", { className: "cj-muted cj-small", children: [
          l.status === "removed" ? /* @__PURE__ */ e(T, { name: "removed" }) : An[l.status] ?? l.status,
          l.version ? ` · ${l.version}` : ""
        ] })
      ] }),
      /* @__PURE__ */ t("div", { className: "cj-icons", children: [
        P(l) && /* @__PURE__ */ t(M, { children: [
          /* @__PURE__ */ e("button", { className: "cj-icon", "aria-label": "Change this app", "data-tip": "Change this app", onClick: () => {
            d({ kind: "change", build: l }), s("");
          }, children: /* @__PURE__ */ e(Me, { size: 14, "aria-hidden": "true" }) }),
          /* @__PURE__ */ e("button", { className: "cj-icon", "aria-label": "Copy source", "data-tip": "Copy the source to a folder", onClick: () => {
            d({ kind: "copy", build: l }), s("");
          }, children: /* @__PURE__ */ e(_e, { size: 14, "aria-hidden": "true" }) })
        ] }),
        l.status === "cancelled" && /* @__PURE__ */ e("button", { className: "cj-icon cj-error", "aria-label": "Delete this build", "data-tip": "Delete this build", onClick: () => d({ kind: "delete", build: l }), children: /* @__PURE__ */ e(We, { size: 14, "aria-hidden": "true" }) }),
        l.status !== "removed" && l.status !== "running" && l.status !== "cancelled" && l.appName && /* @__PURE__ */ e("button", { className: "cj-icon cj-error", "aria-label": le, "data-tip": le, onClick: () => d({ kind: "uninstall", build: l }), children: /* @__PURE__ */ e(Ye, { size: 14, "aria-hidden": "true" }) })
      ] })
    ] }, l.id)) }),
    (c == null ? void 0 : c.kind) === "delete" && /* @__PURE__ */ t("div", { className: "cj-stack cj-tight", role: "dialog", "aria-label": "Delete build", children: [
      /* @__PURE__ */ t("span", { className: "cj-small", children: [
        "Delete the cancelled build ",
        c.build.appName ?? c.build.id,
        "? Its files in Conjure are removed. This cannot be undone."
      ] }),
      /* @__PURE__ */ t("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary cj-small", onClick: v, children: "Yes, delete it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => d(null), children: "Keep it" })
      ] })
    ] }),
    (c == null ? void 0 : c.kind) === "copy" && /* @__PURE__ */ t("div", { className: "cj-stack cj-tight", role: "dialog", "aria-label": "Copy source", children: [
      /* @__PURE__ */ t("span", { className: "cj-small", children: [
        "Copy ",
        c.build.appName,
        " into:"
      ] }),
      /* @__PURE__ */ t("div", { className: "cj-folders", children: [
        /* @__PURE__ */ t("button", { className: "cj-primary cj-small cj-with-icon", disabled: w, onClick: E, children: [
          /* @__PURE__ */ e(Ke, { size: 14, "aria-hidden": "true" }),
          " ",
          w ? "Waiting for you…" : "Choose folder…"
        ] }),
        f.map((l) => /* @__PURE__ */ e("button", { className: "cj-chip", "aria-pressed": m === l.path, onClick: () => s(l.path), children: l.label }, l.path))
      ] }),
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Folder to copy to", placeholder: "Or type a folder path", value: m, onChange: (l) => s(l.target.value) }),
      m.trim() && /* @__PURE__ */ t("span", { className: "cj-muted cj-small", children: [
        "It will be copied to ",
        oe(m, c.build)
      ] }),
      /* @__PURE__ */ t("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary cj-small", disabled: !m.trim(), onClick: () => C(), children: "Copy" }),
        u && /* @__PURE__ */ t("button", { className: "cj-secondary cj-go", onClick: () => C(u), children: [
          "Copy to ",
          u.split("/").pop(),
          " instead"
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => d(null), children: "Close" })
      ] })
    ] }),
    c && c.kind === "change" && /* @__PURE__ */ t("div", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          "aria-label": c.kind === "change" ? "Describe the change" : "Folder to copy to",
          placeholder: c.kind === "change" ? "What should change?" : "/Users/you/Projects/my-app",
          value: m,
          onChange: (l) => s(l.target.value)
        }
      ),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !m.trim(), onClick: () => C(), children: c.kind === "change" ? "Plan the change" : "Copy" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => d(null), children: "Close" })
    ] }),
    (c == null ? void 0 : c.kind) === "uninstall" && /* @__PURE__ */ e(
      Sn,
      {
        build: c.build,
        installed: c.build.status === "installed",
        onClose: () => d(null),
        onDone: () => {
          d(null), r();
        }
      }
    ),
    j && /* @__PURE__ */ e("p", { role: "status", children: j })
  ] });
}
function Ln() {
  return /* @__PURE__ */ e(
    ln,
    {
      renderBuild: (n, a) => /* @__PURE__ */ e(Cn, { buildId: n, onChanged: a }, n),
      renderCrypt: (n, a, r, i) => /* @__PURE__ */ e(Pn, { builds: n, onOpen: a, refresh: r, selected: i })
    }
  );
}
export {
  Ln as default
};
