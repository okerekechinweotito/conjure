import { jsxs as a, jsx as e, Fragment as R } from "react/jsx-runtime";
import { useState as p, useEffect as D, useCallback as le, useRef as H, useLayoutEffect as ye, Fragment as xe } from "react";
import { WandSparkles as we, Cpu as ve, Ghost as oe, Plus as ke, MessageSquare as Ne, CircleCheck as Ce, CircleX as Ae, TriangleAlert as Te, Pause as Se, Eye as Pe, LoaderCircle as Z, ChevronRight as Ee, Pencil as $e, Copy as Be, X as Fe, Trash2 as De, FolderOpen as ze } from "lucide-react";
import { useTheme as Le, useNavBadge as Oe, useNavigate as U, ChatEmbed as ee } from "@kirocrew/app-sdk";
import { MarkdownRenderer as Re } from "@kirocrew/app-sdk/ui";
const Ie = "/apps/conjure/api";
class $ extends Error {
  constructor(c, r) {
    super(String(r.error ?? `HTTP ${c}`)), this.status = c, this.code = String(r.code ?? ""), this.body = r;
  }
}
async function ne(n, c, r) {
  const s = await fetch(`${Ie}${c}`, {
    method: n,
    credentials: "same-origin",
    headers: r === void 0 ? {} : { "Content-Type": "application/json" },
    body: r === void 0 ? void 0 : JSON.stringify(r)
  }), t = await s.json().catch(() => ({}));
  if (!s.ok) throw new $(s.status, t);
  return t;
}
const x = {
  get: (n) => ne("GET", n),
  post: (n, c = {}) => ne("POST", n, c)
}, M = {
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
  const { themed: c, plain: r } = n.name ? M[n.name] : { themed: n.themed, plain: n.plain }, s = n.as ?? "span";
  return /* @__PURE__ */ a(s, { className: "cj-label", title: r, children: [
    /* @__PURE__ */ e("span", { className: "cj-label-themed", children: c }),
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
function Me({ value: n, onChange: c, onPlan: r, disabled: s, error: t, children: d }) {
  const m = O[0];
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack cj-fixed", "aria-labelledby": "cj-description", children: [
    /* @__PURE__ */ e("label", { htmlFor: "cj-description-text", id: "cj-description", children: /* @__PURE__ */ e(N, { name: "description", as: "h2" }) }),
    /* @__PURE__ */ e(
      "textarea",
      {
        id: "cj-description-text",
        rows: 4,
        value: n,
        placeholder: "Build me a Kiro Crew app that turns my meeting notes into action items and posts a short summary every evening.",
        onChange: (i) => c(i.target.value)
      }
    ),
    d,
    t && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: t }),
    /* @__PURE__ */ e("div", { className: "cj-row", style: { justifyContent: "flex-end" }, children: /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", onClick: r, disabled: s, children: [
      /* @__PURE__ */ e(we, { size: 16, "aria-hidden": "true" }),
      /* @__PURE__ */ e(N, { themed: m.themed, plain: m.plain })
    ] }) })
  ] });
}
const We = {
  "self-managed": "Conjure checks the files and the registration code, but cannot start your program. Start it yourself and confirm it appears in Apps → Library.",
  "client-install": "Conjure checks the install command for syntax errors, but cannot run it on your machine. Run the steps yourself.",
  "native-launcher": "Conjure checks the open command, but cannot build or open native programs. Click Open in Apps → Library yourself."
};
function _e({ items: n, selected: c, onToggle: r }) {
  const s = n.filter((t) => c.includes(t.id));
  return /* @__PURE__ */ a("details", { className: "cj-panel", children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(N, { name: "advanced" }) }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "Advanced parts", children: n.map((t) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: c.includes(t.id), onChange: () => r(t.id) }),
      /* @__PURE__ */ e("strong", { children: t.label }),
      /* @__PURE__ */ e("span", { className: "cj-tag", children: "not fully checked" }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: t.reason })
    ] }, t.id)) }),
    s.length > 0 && /* @__PURE__ */ a("div", { role: "note", className: "cj-warn cj-stack", children: [
      /* @__PURE__ */ e("strong", { children: "Checks Conjure will skip, and what you must test yourself:" }),
      s.map((t) => /* @__PURE__ */ a("p", { children: [
        t.label,
        ": ",
        We[t.id] ?? t.reason
      ] }, t.id))
    ] })
  ] });
}
function de(n, c) {
  var d, m;
  const r = Object.fromEntries(c.map((i) => [i.id, i])), s = [...new Set(n)], t = {};
  for (let i = 0; i < s.length; i++)
    for (const f of ((d = r[s[i]]) == null ? void 0 : d.needs) ?? [])
      s.includes(f) || (s.push(f), t[f] = `${r[s[i]].label} needs a ${((m = r[f]) == null ? void 0 : m.label.toLowerCase()) ?? f}`);
  return { ids: s, added: t };
}
function Ye({ all: n, value: c, onChange: r, added: s }) {
  const t = n.filter((i) => i.level === "full"), d = n.filter((i) => i.level === "unchecked");
  function m(i) {
    const f = c.ingredients.includes(i) ? c.ingredients.filter((j) => j !== i) : [...c.ingredients, i], o = de(f, n);
    r({ ...c, ingredients: o.ids, letConjureDecide: !1 }, o.added);
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack cj-scrollbox", "aria-labelledby": "cj-ingredients", children: [
    /* @__PURE__ */ e("h2", { id: "cj-ingredients", children: /* @__PURE__ */ e(N, { name: "ingredients" }) }),
    /* @__PURE__ */ a("fieldset", { className: "cj-stack", children: [
      /* @__PURE__ */ e("legend", { children: "Options" }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Backend runtime", children: [
        "Backend runtime:",
        ["python", "node"].map((i) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-runtime", checked: c.backendRuntime === i, onChange: () => r({ ...c, backendRuntime: i }, s) }),
          i === "python" ? "Python" : "Node"
        ] }, i))
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", role: "radiogroup", "aria-label": "Lifecycle", children: [
        "Managed by:",
        ["gateway", "app"].map((i) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
          /* @__PURE__ */ e("input", { type: "radio", name: "cj-lifecycle", checked: c.lifecycle === i, onChange: () => r({ ...c, lifecycle: i }, s) }),
          i === "gateway" ? "Crew (recommended)" : "The app itself"
        ] }, i))
      ] })
    ] }),
    /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "checkbox",
          checked: c.letConjureDecide,
          onChange: (i) => r({ ...c, letConjureDecide: i.target.checked, ingredients: i.target.checked ? [] : c.ingredients }, {})
        }
      ),
      "Let Conjure decide which parts the app needs"
    ] }),
    /* @__PURE__ */ e("div", { className: "cj-stack", role: "group", "aria-label": "App parts", children: t.map((i) => /* @__PURE__ */ a("label", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "checkbox", checked: c.ingredients.includes(i.id), onChange: () => m(i.id) }),
      /* @__PURE__ */ e("strong", { children: i.label }),
      /* @__PURE__ */ e("span", { className: "cj-muted", children: i.explain }),
      s[i.id] && /* @__PURE__ */ a("span", { className: "cj-ok", children: [
        "Added: ",
        s[i.id]
      ] })
    ] }, i.id)) }),
    /* @__PURE__ */ e(_e, { items: d, selected: c.ingredients, onToggle: m })
  ] });
}
function ue({ buildId: n, current: c }) {
  const [r, s] = p([]), [t, d] = p(c ?? ""), [m, i] = p(null), [f, o] = p(!1);
  D(() => {
    x.get("/models").then((h) => {
      s(h.models ?? []), d((y) => y || c || h.default || "");
    }).catch(() => s([]));
  }, [c]);
  async function j(h) {
    const y = t;
    d(h), o(!0), i(null);
    try {
      n ? await x.post(`/builds/${n}/model`, { model: h }) : await x.post("/settings/model", { model: h });
    } catch (b) {
      d(y), i(b instanceof Error ? b.message : "Crew did not switch the model.");
    } finally {
      o(!1);
    }
  }
  return r.length === 0 ? null : /* @__PURE__ */ a("div", { className: "cj-model", children: [
    /* @__PURE__ */ a("label", { className: "cj-row cj-small", children: [
      /* @__PURE__ */ e(ve, { size: 14, "aria-hidden": "true" }),
      /* @__PURE__ */ e("span", { children: "Model" }),
      /* @__PURE__ */ a("select", { "aria-label": "Model", value: t, disabled: f, onChange: (h) => j(h.target.value), children: [
        !t && /* @__PURE__ */ e("option", { value: "", children: "Crew default" }),
        r.map((h) => /* @__PURE__ */ e("option", { value: h.id, children: h.name }, h.id))
      ] })
    ] }),
    m && /* @__PURE__ */ e("span", { className: "cj-error cj-small", children: m })
  ] });
}
function He({ spells: n, onPick: c, picked: r }) {
  return n.length === 0 ? null : /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", "aria-labelledby": "cj-starters", children: [
    /* @__PURE__ */ e("span", { id: "cj-starters", className: "cj-small", children: /* @__PURE__ */ e(N, { name: "starters" }) }),
    /* @__PURE__ */ e("ul", { className: "cj-chips", children: n.map((s) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ e(
      "button",
      {
        className: "cj-chip",
        title: r === s.id ? "Click again to clear" : s.summary,
        "aria-pressed": r === s.id,
        onClick: () => c(s),
        children: s.name
      }
    ) }, s.id)) })
  ] });
}
const Ue = {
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
  const c = typeof n == "string" ? n.toLowerCase() : "";
  return c === "light" || c.endsWith("-light") ? "light" : c === "dark" || c.endsWith("-dark") ? "dark" : (typeof document < "u" ? document.documentElement.dataset.mode : void 0) === "light" ? "light" : "dark";
}
function Ve(n) {
  return Object.fromEntries(Object.entries(Ue[he(n)]).map(([c, r]) => [`--cj-${c}`, r]));
}
const qe = ".conjure{background:var(--cj-bg);color:var(--cj-text);height:100%;min-height:520px;font-family:inherit;padding:16px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px}.conjure .cj-header{justify-content:space-between;flex:none}.conjure .cj-header h1{margin:0;font-size:1.25em}.conjure .cj-shell{flex:1;min-height:0;display:grid;grid-template-columns:220px minmax(0,1fr) minmax(420px,540px);gap:12px}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{min-height:0;overflow-y:auto}.conjure .cj-chat{display:flex;flex-direction:column;gap:10px}.conjure .cj-messages{flex:1;min-height:0;overflow-y:auto;list-style:none;padding:0;margin:0}.conjure .cj-chat{padding:10px;overflow:hidden}.conjure .cj-embed{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}.conjure .cj-embed>*{flex:1;min-height:0}.conjure .cj-questions{display:flex;flex-direction:column;gap:8px;padding:8px 4px}.conjure .cj-question{display:flex;flex-direction:column;align-items:flex-start;gap:4px}.conjure .cj-bubble{border:1px solid var(--cj-border);border-radius:10px;padding:8px 10px;white-space:pre-wrap}.conjure .cj-bubble-user{align-self:flex-end;background:var(--cj-bg);color:var(--cj-muted)}.conjure button.cj-primary.cj-small{padding:5px 10px}@media (max-width: 900px){.conjure{height:auto}.conjure .cj-shell{grid-template-columns:1fr}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat{overflow:visible}}.conjure .cj-small{font-size:.85em}.conjure .cj-tight{gap:6px}.conjure h2.cj-small{margin:4px 0 0}.conjure .cj-chips,.conjure .cj-builds{list-style:none;padding:0;margin:0;display:flex;gap:6px}.conjure .cj-chips{flex-wrap:wrap}.conjure .cj-builds{flex-direction:column}.conjure button.cj-chip{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:999px;padding:4px 10px;font:inherit;font-size:.85em;cursor:pointer}.conjure button.cj-chip[aria-pressed=true]{border-color:var(--cj-ghost);color:var(--cj-ghost)}.conjure button.cj-build{width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;background:transparent;color:var(--cj-text);border:1px solid transparent;border-radius:8px;padding:6px 8px;font:inherit;cursor:pointer}.conjure button.cj-build:hover{border-color:var(--cj-border)}.conjure button.cj-build[aria-current=true]{background:var(--cj-surface);border-color:var(--cj-border)}.conjure .cj-card{display:flex;align-items:center;gap:4px;border:1px solid var(--cj-border);border-radius:8px;padding-right:4px}.conjure .cj-card[data-selected=true]{background:var(--cj-surface);border-color:var(--cj-accentText)}.conjure .cj-card button.cj-build{flex:1;min-width:0;border:0;background:transparent}.conjure .cj-icons{display:flex;gap:2px;flex:none}.conjure button.cj-icon{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;background:transparent;color:var(--cj-muted);border:1px solid transparent;border-radius:6px;cursor:pointer}.conjure button.cj-icon:hover{color:var(--cj-text);border-color:var(--cj-border)}.conjure button.cj-icon.cj-error{color:var(--cj-danger)}.conjure button.cj-link{background:none;border:0;padding:0;color:var(--cj-ghost);font:inherit;cursor:pointer;text-decoration:underline}.conjure button.cj-link.cj-error{color:var(--cj-danger)}.conjure button.cj-chip:focus-visible,.conjure button.cj-build:focus-visible,.conjure button.cj-link:focus-visible{outline:2px solid var(--cj-accent);outline-offset:2px}.conjure *{box-sizing:border-box}.conjure h1,.conjure h2,.conjure h3{color:var(--cj-text);margin:0 0 8px}.conjure .cj-label-plain{color:var(--cj-muted);font-weight:400;font-size:.85em}.conjure .cj-muted{color:var(--cj-muted)}.conjure .cj-panel{background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:12px;padding:16px}.conjure .cj-stack{display:flex;flex-direction:column;gap:12px}.conjure .cj-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.conjure button.cj-primary{background:var(--cj-accent);color:var(--cj-onAccent);border:0;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer}.conjure button.cj-primary:disabled{opacity:.6;cursor:not-allowed}.conjure button.cj-primary .cj-label-plain{color:var(--cj-onAccent)}.conjure button.cj-secondary{background:transparent;color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:8px 12px;cursor:pointer}.conjure button:focus-visible,.conjure input:focus-visible,.conjure textarea:focus-visible,.conjure summary:focus-visible{outline:2px solid var(--cj-accent);outline-offset:2px}.conjure textarea,.conjure input[type=text]{width:100%;background:var(--cj-bg);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:8px;padding:10px;font:inherit}.conjure textarea:focus,.conjure input[type=text]:focus{border-color:var(--cj-accent);outline:1px solid var(--cj-accent);outline-offset:0}.conjure .cj-tag{display:inline-block;border:1px solid var(--cj-bruise);color:var(--cj-bruise);border-radius:999px;padding:0 8px;font-size:.75em}.conjure .cj-warn{color:var(--cj-warn)}.conjure .cj-ok{color:var(--cj-ghost)}.conjure .cj-error{color:var(--cj-danger)}.conjure .cj-stages{display:flex;gap:2px;align-items:center;flex-wrap:nowrap;min-width:0;overflow-x:auto;list-style:none;padding:0;margin:0}.conjure .cj-stage{border:1px solid var(--cj-border);border-radius:8px;padding:3px 8px;font-size:.85em;white-space:nowrap;color:var(--cj-muted)}.conjure .cj-stage[data-state=done]{color:var(--cj-accentText);border-color:var(--cj-accentText)}.conjure .cj-stage[data-state=current]{color:var(--cj-onAccent);background:var(--cj-accent);border-color:var(--cj-accent);font-weight:700}.conjure .cj-stage[data-state=failed]{color:var(--cj-danger);border-color:var(--cj-danger)}.conjure .cj-arrow{display:inline-flex;list-style:none;color:var(--cj-muted)}.conjure .cj-stage[data-state=current] .cj-label-plain{color:var(--cj-onAccent)}.conjure .cj-arrow[data-state=reached],.conjure .cj-arrow[data-state=working]{color:var(--cj-accentText)}.conjure .cj-spin{display:inline-flex;transform-origin:50% 50%;animation:cj-spin 1s linear infinite}.conjure table{width:100%;border-collapse:collapse}.conjure th,.conjure td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--cj-border)}.conjure .cj-with-icon{display:inline-flex;align-items:center;gap:8px}.conjure .cj-ghost{display:inline-flex;vertical-align:middle;color:var(--cj-ghost)}.conjure .cj-ghost[data-running=true]{animation:cj-float 1.4s ease-in-out infinite}@keyframes cj-float{0%,100% {transform: translateY(0);} 50% {transform: translateY(-3px);} @keyframes cj-spin {to {transform: rotate(360deg);}}}@media (prefers-reduced-motion: reduce){.conjure .cj-ghost[data-running=true],.conjure .cj-spin{animation:none}}.conjure .cj-pass{color:var(--cj-accentText)}.conjure .cj-rules{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:6px}.conjure .cj-rule{display:grid;grid-template-columns:18px 76px 1fr;gap:6px;align-items:start}.conjure .cj-rule>.cj-small{grid-column:3}.conjure button.cj-link.cj-plain-link{color:var(--cj-accent);text-decoration:none;font-weight:600}.conjure button.cj-link.cj-plain-link:hover{text-decoration:underline}.conjure button.cj-build strong{font-size:.85em;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.conjure button.cj-icon{position:relative}.conjure button.cj-icon[data-tip]:hover:after,.conjure button.cj-icon[data-tip]:focus-visible:after{content:attr(data-tip);position:absolute;right:0;top:calc(100% + 4px);z-index:20;white-space:nowrap;font-size:11px;padding:3px 6px;border-radius:4px;background:var(--cj-surface);color:var(--cj-text);border:1px solid var(--cj-border);pointer-events:none;box-shadow:0 2px 6px #00000040}.conjure .cj-rail,.conjure .cj-main,.conjure .cj-chat,.conjure .cj-scrollbox{overscroll-behavior:contain}.conjure .cj-scrollbox{overflow-y:auto}.conjure .cj-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.conjure .cj-track{flex-wrap:nowrap;min-width:0}.conjure button.cj-cancel:hover,.conjure button.cj-cancel:focus-visible{border-color:var(--cj-danger);color:var(--cj-danger)}@media (min-width: 901px){.conjure .cj-main{display:flex;flex-direction:column;overflow:hidden}.conjure .cj-main>*{flex:0 1 auto;min-height:0;overflow-y:auto}.conjure .cj-main>.cj-fixed{flex:none;overflow:visible}}.conjure .cj-model{display:flex;flex-direction:column;gap:4px;padding-top:6px;border-top:1px solid var(--cj-border)}.conjure .cj-model select{background:var(--cj-bg);color:var(--cj-text);border:1px solid var(--cj-border);border-radius:6px;padding:3px 6px;font:inherit;max-width:100%}.conjure .cj-model select:focus{border-color:var(--cj-accent);outline:1px solid var(--cj-accent)}.conjure .cj-folders{display:flex;flex-wrap:wrap;gap:6px;align-items:center}", W = { ingredients: [], backendRuntime: "python", os: ["macos", "linux", "windows"], lifecycle: "gateway", letConjureDecide: !0 };
function Ke(n, c) {
  return n.letConjureDecide || n.ingredients.length === 0 ? "Conjure decides" : n.ingredients.map((r) => {
    var s;
    return ((s = c.find((t) => t.id === r)) == null ? void 0 : s.label) ?? r;
  }).join(", ");
}
function Ge() {
  const n = H(null);
  return ye(() => {
    const c = n.current;
    if (!c || typeof window > "u") return;
    const r = () => {
      if (window.innerWidth <= 900) {
        c.style.height = "";
        return;
      }
      c.style.height = `${Math.max(520, window.innerHeight - c.getBoundingClientRect().top)}px`;
    };
    return r(), window.addEventListener("resize", r), () => window.removeEventListener("resize", r);
  }, []), n;
}
function Xe({ renderBuild: n, renderCrypt: c }) {
  var J, Q;
  const r = he((J = Le()) == null ? void 0 : J.mode), s = Ge(), t = (Q = Oe) == null ? void 0 : Q(), [d, m] = p([]), [i, f] = p([]), [o, j] = p(null), [h, y] = p(null), [b, u] = p([]), [w, v] = p(W), [F, l] = p({}), [T, C] = p(""), [A, B] = p(null), [S, P] = p(!1), [E, z] = p(null), [V, q] = p(!1), [pe, K] = p(!1), G = b.filter((g) => g.status === "waiting_user" || g.status === "passed").length;
  D(() => {
    try {
      t == null || t(G);
    } catch {
    }
  }, [G, t]);
  const L = le(async () => {
    const k = (await x.get("/builds")).builds ?? [];
    return u(k), k;
  }, []);
  D(() => {
    x.get("/ingredients").then((g) => m(g.ingredients ?? [])).catch(() => z("Could not load the app parts.")), x.get("/spells").then((g) => f(g.spells ?? [])).catch(() => {
    }), x.get("/docs/status").then(y).catch(() => {
    }), L().then((g) => {
      const k = g.find((I) => I.status === "running" || I.status === "waiting_user");
      k && B((I) => I ?? k.id);
    }).catch(() => {
    });
  }, [L]);
  function X() {
    C(""), v(W), l({}), j(null);
  }
  function me(g) {
    o && !g.trim() ? X() : C(g);
  }
  function je(g) {
    if (g.id === o) {
      X();
      return;
    }
    const k = de(g.ingredients, d);
    C(g.description), v({ ...W, letConjureDecide: !1, ingredients: k.ids, backendRuntime: g.options.backendRuntime ?? "python" }), l(k.added), j(g.id), z(null);
  }
  async function ge() {
    z(null), K(!0);
    try {
      const g = await x.post("/builds", { description: T, selections: w, spellId: o });
      B(g.build.id), P(!1), await L();
    } catch (g) {
      if (g instanceof $ && g.code === "busy") {
        const k = g.body.running;
        z(`The cauldron is busy with ${(k == null ? void 0 : k.appName) || (k == null ? void 0 : k.id) || "another build"}. Wait for it, or cancel it first.`);
      } else
        z(g instanceof Error ? g.message : "Could not start the build.");
    } finally {
      K(!1);
    }
  }
  async function fe() {
    q(!0);
    try {
      await x.post("/docs/sync"), y(await x.get("/docs/status"));
    } finally {
      q(!1);
    }
  }
  const be = /* @__PURE__ */ a("div", { className: "cj-main cj-stack", "aria-label": "New app", children: [
    /* @__PURE__ */ a(Me, { value: T, onChange: me, onPlan: ge, disabled: pe, error: E, children: [
      /* @__PURE__ */ a("div", { className: "cj-row cj-small", children: [
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ e(N, { name: "ingredients" }),
          ": ",
          /* @__PURE__ */ e("strong", { children: Ke(w, d) })
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-link cj-plain-link", "aria-expanded": S, onClick: () => P((g) => !g), children: S ? "Hide parts" : "Edit parts" })
      ] }),
      /* @__PURE__ */ e(He, { spells: i, onPick: je, picked: o })
    ] }),
    S && /* @__PURE__ */ e(
      Ye,
      {
        all: d,
        value: w,
        added: F,
        onChange: (g, k) => {
          v(g), l(k);
        }
      }
    )
  ] });
  return /* @__PURE__ */ a("div", { ref: s, className: "conjure", "data-mode": r, style: Ve(r), children: [
    /* @__PURE__ */ e("style", { children: qe }),
    /* @__PURE__ */ a("header", { className: "cj-row cj-header", children: [
      /* @__PURE__ */ a("h1", { children: [
        /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": b.some((g) => g.status === "running"), "aria-hidden": "true", children: /* @__PURE__ */ e(oe, { size: 22 }) }),
        " ",
        /* @__PURE__ */ e(N, { name: "builder" })
      ] }),
      (h == null ? void 0 : h.stale) && /* @__PURE__ */ a("div", { role: "status", className: "cj-row cj-warn cj-small", children: [
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ e(N, { name: "docs" }),
          " are over ",
          h.staleDays,
          " days old."
        ] }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: fe, disabled: V, children: V ? "Syncing…" : "Sync docs" })
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "cj-shell", children: [
      /* @__PURE__ */ a("aside", { className: "cj-rail cj-stack", "aria-label": "Builds", children: [
        /* @__PURE__ */ a("button", { className: "cj-primary cj-with-icon", onClick: () => {
          B(null), z(null);
        }, "aria-pressed": A === null, children: [
          /* @__PURE__ */ e(ke, { size: 16, "aria-hidden": "true" }),
          " New app"
        ] }),
        c == null ? void 0 : c(b, B, () => {
          L().catch(() => {
          });
        }, A)
      ] }),
      A && n ? n(A, () => {
        L().catch(() => {
        });
      }) : /* @__PURE__ */ a(R, { children: [
        be,
        /* @__PURE__ */ a("section", { className: "cj-chat cj-panel", "aria-label": "Chat with the build agent", children: [
          /* @__PURE__ */ e("strong", { children: "Conversation" }),
          /* @__PURE__ */ a("p", { className: "cj-muted", children: [
            /* @__PURE__ */ e(N, { name: "agent" }),
            " talks to you here once you start a plan."
          ] }),
          /* @__PURE__ */ e("div", { style: { marginTop: "auto" }, children: /* @__PURE__ */ e(ue, {}) })
        ] })
      ] })
    ] })
  ] });
}
function Je({ buildId: n, slotKey: c, canReply: r, questions: s, onReply: t, version: d, model: m }) {
  const i = U(), o = r && s && s.length > 0 ? /* @__PURE__ */ e("div", { className: "cj-questions", role: "group", "aria-label": "Questions", children: s.map((j, h) => /* @__PURE__ */ a("div", { className: "cj-question", children: [
    /* @__PURE__ */ e("strong", { children: j.question }),
    /* @__PURE__ */ a("button", { className: "cj-chip", onClick: () => t(j.recommended), title: "Send the recommended answer", children: [
      "Use recommended: ",
      j.recommended
    ] })
  ] }, h)) }) : null;
  return /* @__PURE__ */ a("section", { className: "cj-chat cj-panel", "aria-label": "Chat with the build agent", children: [
    /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
      /* @__PURE__ */ e("strong", { children: "Conversation" }),
      /* @__PURE__ */ a("button", { className: "cj-primary cj-small cj-with-icon", onClick: () => i(`/chat?sid=${encodeURIComponent(c)}`), children: [
        /* @__PURE__ */ e(Ne, { size: 14, "aria-hidden": "true" }),
        " Open full chat"
      ] })
    ] }),
    ee ? /* @__PURE__ */ e("div", { className: "cj-embed", children: /* @__PURE__ */ e(
      ee,
      {
        slotKey: c,
        frameless: !0,
        startAtBottom: !0,
        hide: ["header"],
        placeholder: r ? "Answer the Conjurer, or ask for changes" : "Message the Conjurer",
        aboveComposer: o,
        onSend: r ? (j) => t(j) : void 0
      }
    ) }) : /* @__PURE__ */ e(Qe, { buildId: n, version: d, canReply: r, askBox: o, onReply: t }),
    /* @__PURE__ */ e(ue, { buildId: n, current: m })
  ] });
}
function Qe({ buildId: n, version: c, canReply: r, askBox: s, onReply: t }) {
  const [d, m] = p([]), [i, f] = p(""), [o, j] = p(!1), h = H(null);
  D(() => {
    x.get(`/builds/${n}/messages?limit=30`).then((b) => m(b.messages ?? [])).catch(() => m([]));
  }, [n, c]), D(() => {
    h.current && (h.current.scrollTop = h.current.scrollHeight);
  }, [d]);
  async function y() {
    j(!0);
    try {
      await t(i), f("");
    } finally {
      j(!1);
    }
  }
  return /* @__PURE__ */ a(R, { children: [
    /* @__PURE__ */ e("ul", { className: "cj-stack cj-messages", ref: h, children: d.slice(-30).map((b, u) => /* @__PURE__ */ e("li", { className: b.role === "user" ? "cj-bubble cj-bubble-user" : "cj-bubble", children: (b.content ?? b.text ?? "").slice(0, 600) }, u)) }),
    s,
    r && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Reply", value: i, onChange: (b) => f(b.target.value), placeholder: "Answer the questions" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: y, disabled: !i.trim() || o, children: "Send" })
    ] })
  ] });
}
function Ze({ findings: n, round: c }) {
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
      /* @__PURE__ */ e("tbody", { children: n.map((r, s) => /* @__PURE__ */ a("tr", { children: [
        /* @__PURE__ */ e("td", { className: r.severity === "error" ? "cj-error" : "cj-warn", children: r.rule }),
        /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("code", { children: r.path }) }),
        /* @__PURE__ */ e("td", { children: r.message })
      ] }, s)) })
    ] })
  ] });
}
const ae = O[5];
function en({ build: n, permissions: c, pageRoute: r, onChanged: s }) {
  const t = U(), [d, m] = p(!1), [i, f] = p(!1), [o, j] = p(!1), [h, y] = p(null), [b, u] = p(null), [w, v] = p(!1), [F, l] = p(!1);
  if (n.status === "failed" || n.status === "cancelled") return null;
  const T = n.status === "installed", C = [`kirocrew app install ${n.sourcePath}`, `kirocrew app enable ${n.appName}`, `kirocrew app dev ${n.appName}`];
  async function A(S, P = {}) {
    v(!0), u(null);
    try {
      const E = await x.post(S, P);
      y(E.handOff ?? null), j(!1), s();
    } catch (E) {
      E instanceof $ && E.code === "name_clash" ? j(!0) : E instanceof $ ? u({ text: E.message, commands: E.body.commands }) : u({ text: "Something went wrong." });
    } finally {
      v(!1);
    }
  }
  async function B(S) {
    var P;
    try {
      await ((P = navigator.clipboard) == null ? void 0 : P.writeText(S)), l(!0);
    } catch {
      l(!1);
    }
  }
  return /* @__PURE__ */ a("section", { className: "cj-panel cj-stack", "aria-label": "Install", children: [
    /* @__PURE__ */ e("h3", { children: /* @__PURE__ */ e(N, { themed: ae.themed, plain: ae.plain }) }),
    T ? /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("span", { className: "cj-ok", children: "Installed and enabled." }),
      r && /* @__PURE__ */ e("button", { className: "cj-primary", onClick: () => t(r), children: "Open app" })
    ] }) : h ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { children: [
        "Crew lets only you, the owner, ",
        h.verb,
        " apps. Do this, then press Done:"
      ] }),
      /* @__PURE__ */ e("ol", { children: h.steps.map((S, P) => /* @__PURE__ */ e("li", { children: S }, P)) }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("code", { children: h.sourcePath }),
        /* @__PURE__ */ e(
          "button",
          {
            className: "cj-primary",
            onClick: async () => {
              await B(h.sourcePath), t(h.appStoreRoute);
            },
            children: "Copy path and open the App Store"
          }
        ),
        F && /* @__PURE__ */ e("span", { className: "cj-ok", children: "Path copied. Paste it in Sources → Install from a local directory." })
      ] }),
      /* @__PURE__ */ a("details", { children: [
        /* @__PURE__ */ e("summary", { children: "Or use a terminal on the Crew host" }),
        /* @__PURE__ */ e("pre", { children: h.commands.join(`
`) })
      ] }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: w, onClick: () => A(`/builds/${n.id}/${h.verb}/confirm`), children: "Done" })
    ] }) : i ? /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e("p", { children: "No problem. To install it later, run:" }),
      /* @__PURE__ */ e("pre", { children: C.join(`
`) })
    ] }) : o ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { className: "cj-warn", children: [
        "An app named ",
        n.appName,
        " is already installed. Replace it?"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: w, onClick: () => A(`/builds/${n.id}/install`, { replaceExisting: !0 }), children: "Yes, replace it" }),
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
      /* @__PURE__ */ e("pre", { children: JSON.stringify(c, null, 2) }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: w || d, onClick: () => {
          m(!0), A(`/builds/${n.id}/install`);
        }, children: "Yes, install it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => f(!0), children: "Not now" })
      ] })
    ] }),
    b && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error cj-stack", children: [
      /* @__PURE__ */ e("p", { children: b.text }),
      b.commands && /* @__PURE__ */ e("pre", { children: b.commands.join(`
`) })
    ] })
  ] });
}
const nn = { build: "cj-ok", unchecked: "cj-warn", "not built": "cj-error" };
function an({ plan: n, onApprove: c, onAskChanges: r, nameClash: s, busy: t }) {
  const [d, m] = p(""), [i, f] = p("");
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
        /* @__PURE__ */ e("td", { className: nn[o.label], children: o.label }),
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
    s ? /* @__PURE__ */ a("div", { role: "alert", className: "cj-stack", children: [
      /* @__PURE__ */ a("p", { className: "cj-warn", children: [
        "An app named ",
        n.name,
        " already exists. Pick a new name, or make a new version of it."
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("input", { type: "text", "aria-label": "New app name", value: i, onChange: (o) => f(o.target.value), placeholder: "new-app-name" }),
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !i || t, onClick: () => c({ rename: i }), children: "Use this name" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: t, onClick: () => c({ asNewVersion: !0 }), children: "Make a new version" })
      ] })
    ] }) : /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-primary", disabled: t, onClick: () => c(), children: "Approve plan" }) }),
    /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Ask for plan changes", value: d, onChange: (o) => m(o.target.value), placeholder: "Ask for changes to the plan" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: !d.trim() || t, onClick: () => {
        r(d), m("");
      }, children: "Ask for changes" })
    ] })
  ] });
}
const _ = 3, ce = { fail: 0, warning: 1, "not run": 2, "reviewed by the Conjurer": 3, pass: 4 };
function cn(n) {
  return n.replace(/## Checks against the Pact[\s\S]*?(?=\n## |$)/, "");
}
function tn({ result: n }) {
  return n === "pass" ? /* @__PURE__ */ e(Ce, { size: 15, className: "cj-pass", "aria-label": "pass" }) : n === "fail" ? /* @__PURE__ */ e(Ae, { size: 15, className: "cj-error", "aria-label": "fail" }) : n === "warning" ? /* @__PURE__ */ e(Te, { size: 15, className: "cj-warn", "aria-label": "warning" }) : n === "not run" ? /* @__PURE__ */ e(Se, { size: 15, className: "cj-muted", "aria-label": "not run" }) : /* @__PURE__ */ e(Pe, { size: 15, className: "cj-muted", "aria-label": n });
}
function te({ r: n }) {
  return /* @__PURE__ */ a("li", { className: "cj-rule", children: [
    /* @__PURE__ */ e(tn, { result: n.result }),
    /* @__PURE__ */ e("code", { children: n.id }),
    /* @__PURE__ */ e("span", { children: n.statement }),
    n.findings.map((c, r) => /* @__PURE__ */ a("span", { className: c.severity === "error" ? "cj-error cj-small" : "cj-warn cj-small", children: [
      "↳ ",
      c.path,
      ": ",
      c.message
    ] }, r))
  ] });
}
function rn({ rows: n }) {
  const [c, r] = p(!1), s = n.filter((i) => i.result !== "not applicable").sort((i, f) => (ce[i.result] ?? 5) - (ce[f.result] ?? 5)), t = n.filter((i) => i.result === "not applicable"), d = s.filter((i) => i.result === "pass").length, m = c ? s : s.slice(0, _);
  return /* @__PURE__ */ a("section", { className: "cj-stack cj-tight", "aria-label": "Checks against the Pact", children: [
    /* @__PURE__ */ a("strong", { children: [
      "Checks against ",
      /* @__PURE__ */ e(N, { name: "rules" }),
      ": ",
      d,
      " of ",
      s.length,
      " passed"
    ] }),
    /* @__PURE__ */ e("ul", { className: "cj-rules", children: m.map((i) => /* @__PURE__ */ e(te, { r: i }, i.id)) }),
    s.length > _ && /* @__PURE__ */ e("button", { className: "cj-link", onClick: () => r((i) => !i), children: c ? "Show less" : `View ${s.length - _} more` }),
    t.length > 0 && /* @__PURE__ */ a("details", { children: [
      /* @__PURE__ */ a("summary", { className: "cj-muted", children: [
        "Not applicable (",
        t.length,
        ")"
      ] }),
      /* @__PURE__ */ e("ul", { className: "cj-rules", children: t.map((i) => /* @__PURE__ */ e(te, { r: i }, i.id)) })
    ] })
  ] });
}
function sn({ report: n, pact: c }) {
  return /* @__PURE__ */ a("details", { className: "cj-panel", "aria-label": M.report.plain, children: [
    /* @__PURE__ */ e("summary", { children: /* @__PURE__ */ e(N, { name: "report" }) }),
    /* @__PURE__ */ a("div", { className: "cj-stack", children: [
      /* @__PURE__ */ e(Re, { content: c ? cn(n) : n }),
      c && /* @__PURE__ */ e(rn, { rows: c })
    ] })
  ] });
}
function Y(n, c) {
  const r = O.findIndex((s) => s.id === n.stage);
  return c < r ? "done" : c > r ? "todo" : n.status === "failed" || n.status === "cancelled" ? "failed" : n.status === "installed" || n.status === "passed" && n.stage === "report" ? "done" : "current";
}
function ln(n, c) {
  return n.status === "running" && Y(n, c - 1) === "current" ? "working" : Y(n, c) === "todo" ? "todo" : "reached";
}
const re = "cj-spin animate-spin";
function on({ build: n }) {
  const c = n.status === "running";
  return /* @__PURE__ */ a("div", { className: "cj-row cj-track", "aria-label": "Build stages", children: [
    /* @__PURE__ */ e("span", { className: "cj-ghost", "data-running": c, "aria-hidden": "true", children: /* @__PURE__ */ e(oe, { size: 22 }) }),
    /* @__PURE__ */ e("ol", { className: "cj-stages", children: O.map((r, s) => {
      const t = Y(n, s), d = s > 0 ? ln(n, s) : null;
      return /* @__PURE__ */ a(xe, { children: [
        d && /* @__PURE__ */ e("li", { className: "cj-arrow", "data-state": d, "aria-hidden": "true", children: d === "working" ? /* @__PURE__ */ e("span", { className: re, children: /* @__PURE__ */ e(Z, { size: 16 }) }) : /* @__PURE__ */ e(Ee, { size: 16 }) }),
        /* @__PURE__ */ a("li", { className: "cj-stage cj-with-icon", "data-state": t, "aria-current": t === "current" ? "step" : void 0, children: [
          s === O.length - 1 && t === "current" && c && /* @__PURE__ */ e("span", { className: re, "aria-hidden": "true", children: /* @__PURE__ */ e(Z, { size: 14 }) }),
          /* @__PURE__ */ e(N, { themed: r.themed, plain: r.plain, compact: !0 })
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
const dn = 2e3;
function un({ buildId: n, onChanged: c, pollMs: r = dn }) {
  const [s, t] = p(null), [d, m] = p(null), [i, f] = p(null), [o, j] = p(!1), h = H(null), y = le(async () => {
    const l = await x.get(`/builds/${n}`);
    return t(l), l;
  }, [n]);
  D(() => {
    let l = !0;
    async function T() {
      try {
        const C = await y();
        l && C.build.status === "running" ? h.current = setTimeout(T, r) : l && c();
      } catch {
        l && m("Could not load this build.");
      }
    }
    return T(), () => {
      l = !1, h.current && clearTimeout(h.current);
    };
  }, [y, r, c]);
  async function b(l, T = {}) {
    j(!0), m(null);
    try {
      await x.post(l, T), f(null), (await y()).build.status === "running" && (h.current = setTimeout(function A() {
        y().then((B) => {
          B.build.status === "running" ? h.current = setTimeout(A, r) : c();
        });
      }, r));
    } catch (C) {
      C instanceof $ && C.code === "name_exists" ? f({ choices: C.body.choices ?? [] }) : m(C instanceof Error ? C.message : "Something went wrong.");
    } finally {
      j(!1);
    }
  }
  if (!s) return /* @__PURE__ */ e("section", { className: "cj-main cj-panel", children: d ?? "Loading the build…" });
  const u = s.build, w = u.stage === "plan" && u.status === "waiting_user", v = (u.status === "passed" || u.status === "installed") && u.stage !== "plan", F = u.status === "running" && !s.findings;
  return /* @__PURE__ */ a(R, { children: [
    /* @__PURE__ */ a("div", { className: "cj-main cj-stack", "aria-label": "Current build", children: [
      /* @__PURE__ */ a("div", { className: "cj-panel cj-stack cj-fixed", children: [
        /* @__PURE__ */ a("div", { className: "cj-row", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("strong", { children: u.appName ?? "New app" }),
          /* @__PURE__ */ a("div", { className: "cj-row", children: [
            (u.status === "running" || u.status === "waiting_user") && /* @__PURE__ */ e("button", { className: "cj-secondary cj-cancel", disabled: o, onClick: () => b(`/builds/${u.id}/cancel`), children: "Cancel build" }),
            u.status === "failed" && (u.failure ?? "").includes("did not finish") && /* @__PURE__ */ e("button", { className: "cj-secondary", disabled: o, onClick: () => b(`/builds/${u.id}/retry`), children: "Try again" })
          ] })
        ] }),
        /* @__PURE__ */ e(on, { build: u }),
        u.failure && /* @__PURE__ */ a("p", { className: "cj-error", children: [
          "Stopped: ",
          u.failure
        ] }),
        u.status === "cancelled" && /* @__PURE__ */ e("p", { className: "cj-muted", children: "Cancelled. Files were kept; nothing was installed." }),
        d && /* @__PURE__ */ e("p", { role: "alert", className: "cj-error", children: d })
      ] }),
      w && u.plan && /* @__PURE__ */ e(
        an,
        {
          plan: u.plan,
          busy: o,
          nameClash: i,
          onApprove: (l) => b(`/builds/${u.id}/approve`, l ?? {}),
          onAskChanges: (l) => b(`/builds/${u.id}/messages`, { text: l })
        }
      ),
      w && u.planErrors && u.planErrors.length > 0 && /* @__PURE__ */ a("section", { className: "cj-panel cj-error", children: [
        "The plan did not match the schema: ",
        u.planErrors.join("; ")
      ] }),
      F && /* @__PURE__ */ e("p", { className: "cj-panel cj-muted", children: "Working on it. The chat on the right shows each step." }),
      v && /* @__PURE__ */ e(en, { build: u, permissions: s.permissions ?? {}, pageRoute: s.pageRoute, onChanged: () => {
        y(), c();
      } }),
      s.findings && !w && (!v || s.findings.findings.length > 0) && /* @__PURE__ */ e(Ze, { findings: s.findings.findings, round: s.findings.round }),
      s.report && /* @__PURE__ */ e(sn, { report: s.report, pact: s.pact })
    ] }),
    /* @__PURE__ */ e(
      Je,
      {
        buildId: u.id,
        slotKey: u.slotKey,
        version: u.updatedAt,
        canReply: w,
        questions: u.questions,
        model: u.model,
        onReply: (l) => b(`/builds/${u.id}/messages`, { text: l })
      }
    )
  ] });
}
function hn({ build: n, installed: c, onClose: r, onDone: s }) {
  const t = U(), [d, m] = p(!1), [i, f] = p(!1), [o, j] = p(null), [h, y] = p(null);
  async function b(u, w = {}) {
    f(!0), y(null);
    try {
      const v = await x.post(u, w);
      v.handOff ? j(v.handOff) : s();
    } catch (v) {
      y(v instanceof $ ? { text: v.message, commands: v.body.commands } : { text: "Something went wrong." });
    } finally {
      f(!1);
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
      /* @__PURE__ */ e("ol", { children: o.steps.map((u, w) => /* @__PURE__ */ e("li", { children: u }, w)) }),
      /* @__PURE__ */ e("div", { className: "cj-row", children: /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => t("/apps/library"), children: "Open Apps → Library" }) }),
      /* @__PURE__ */ e("pre", { children: o.commands.join(`
`) }),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: i, onClick: () => b(`/builds/${n.id}/uninstall/confirm`), children: "Done" })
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
        /* @__PURE__ */ e("input", { type: "checkbox", checked: d, onChange: (u) => m(u.target.checked) }),
        "Also delete the source"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary", disabled: i, onClick: () => b(`/builds/${n.id}/uninstall`, { deleteSource: d }), children: "Yes, remove it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: r, children: "Keep it" })
      ] })
    ] }),
    h && /* @__PURE__ */ a("div", { role: "alert", className: "cj-error", children: [
      /* @__PURE__ */ e("p", { children: h.text }),
      h.commands && /* @__PURE__ */ e("pre", { children: h.commands.join(`
`) })
    ] })
  ] });
}
const pn = {
  running: "Working",
  waiting_user: "Waiting for you",
  passed: "Passed",
  failed: "Failed",
  cancelled: "Cancelled",
  installed: "Installed"
}, ie = `${M.uninstall.themed} (${M.uninstall.plain})`;
function se(n, c) {
  return `${n.trim().replace(/\/+$/, "")}/${c.appName ?? c.id}`;
}
function mn({ builds: n, onOpen: c, refresh: r, selected: s = null }) {
  const [t, d] = p(null), [m, i] = p(""), [f, o] = p(null), [j, h] = p([]), [y, b] = p(!1);
  async function u() {
    if (t) {
      o(null);
      try {
        if (t.kind === "change") {
          const l = await x.post(`/builds/${t.build.id}/change`, { description: m });
          c(l.build.id);
        } else if (t.kind === "copy") {
          const l = await x.post(`/builds/${t.build.id}/copy`, { target: se(m, t.build) });
          o(`Copied to ${l.copiedTo}`);
        }
        d(null), i(""), r();
      } catch (l) {
        o(l instanceof $ ? l.message : "Something went wrong.");
      }
    }
  }
  D(() => {
    (t == null ? void 0 : t.kind) !== "copy" || j.length || x.get("/folders/presets").then((l) => h(l.presets ?? [])).catch(() => {
    });
  }, [t, j.length]);
  async function w() {
    b(!0), o(null);
    try {
      const l = await x.post("/folders/pick");
      l.path ? i(l.path) : l.unsupported && o("This computer has no folder dialog Conjure can open. Pick a place below or type a path.");
    } catch (l) {
      o(l instanceof $ ? l.message : "Could not open the folder dialog.");
    } finally {
      b(!1);
    }
  }
  async function v() {
    if (t) {
      o(null);
      try {
        await x.post(`/builds/${t.build.id}/delete`), d(null), r();
      } catch (l) {
        o(l instanceof $ ? l.message : "Something went wrong.");
      }
    }
  }
  const F = (l) => l.status === "passed" || l.status === "installed";
  return /* @__PURE__ */ a("section", { className: "cj-stack cj-tight", "aria-labelledby": "cj-past-builds", children: [
    /* @__PURE__ */ e("h2", { id: "cj-past-builds", className: "cj-small", children: /* @__PURE__ */ e(N, { name: "pastBuilds" }) }),
    n.length === 0 ? /* @__PURE__ */ e("p", { className: "cj-muted cj-small", children: "Nothing built yet." }) : /* @__PURE__ */ e("ul", { className: "cj-builds", children: n.map((l) => /* @__PURE__ */ a("li", { className: "cj-card", "data-selected": s === l.id, children: [
      /* @__PURE__ */ a("button", { className: "cj-build", "aria-current": s === l.id ? "true" : void 0, onClick: () => c(l.id), children: [
        /* @__PURE__ */ e("strong", { children: l.appName ?? l.id }),
        /* @__PURE__ */ a("span", { className: "cj-muted cj-small", children: [
          l.status === "removed" ? /* @__PURE__ */ e(N, { name: "removed" }) : pn[l.status] ?? l.status,
          l.version ? ` · ${l.version}` : ""
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-icons", children: [
        F(l) && /* @__PURE__ */ a(R, { children: [
          /* @__PURE__ */ e("button", { className: "cj-icon", "aria-label": "Change this app", "data-tip": "Change this app", onClick: () => {
            d({ kind: "change", build: l }), i("");
          }, children: /* @__PURE__ */ e($e, { size: 14, "aria-hidden": "true" }) }),
          /* @__PURE__ */ e("button", { className: "cj-icon", "aria-label": "Copy source", "data-tip": "Copy the source to a folder", onClick: () => {
            d({ kind: "copy", build: l }), i("");
          }, children: /* @__PURE__ */ e(Be, { size: 14, "aria-hidden": "true" }) })
        ] }),
        l.status === "cancelled" && /* @__PURE__ */ e("button", { className: "cj-icon cj-error", "aria-label": "Delete this build", "data-tip": "Delete this build", onClick: () => d({ kind: "delete", build: l }), children: /* @__PURE__ */ e(Fe, { size: 14, "aria-hidden": "true" }) }),
        l.status !== "removed" && l.status !== "running" && l.status !== "cancelled" && l.appName && /* @__PURE__ */ e("button", { className: "cj-icon cj-error", "aria-label": ie, "data-tip": ie, onClick: () => d({ kind: "uninstall", build: l }), children: /* @__PURE__ */ e(De, { size: 14, "aria-hidden": "true" }) })
      ] })
    ] }, l.id)) }),
    (t == null ? void 0 : t.kind) === "delete" && /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", role: "dialog", "aria-label": "Delete build", children: [
      /* @__PURE__ */ a("span", { className: "cj-small", children: [
        "Delete the cancelled build ",
        t.build.appName ?? t.build.id,
        "? Its files in Conjure are removed. This cannot be undone."
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary cj-small", onClick: v, children: "Yes, delete it" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => d(null), children: "Keep it" })
      ] })
    ] }),
    (t == null ? void 0 : t.kind) === "copy" && /* @__PURE__ */ a("div", { className: "cj-stack cj-tight", role: "dialog", "aria-label": "Copy source", children: [
      /* @__PURE__ */ a("span", { className: "cj-small", children: [
        "Copy ",
        t.build.appName,
        " into:"
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-folders", children: [
        /* @__PURE__ */ a("button", { className: "cj-primary cj-small cj-with-icon", disabled: y, onClick: w, children: [
          /* @__PURE__ */ e(ze, { size: 14, "aria-hidden": "true" }),
          " ",
          y ? "Waiting for you…" : "Choose folder…"
        ] }),
        j.map((l) => /* @__PURE__ */ e("button", { className: "cj-chip", "aria-pressed": m === l.path, onClick: () => i(l.path), children: l.label }, l.path))
      ] }),
      /* @__PURE__ */ e("input", { type: "text", "aria-label": "Folder to copy to", placeholder: "Or type a folder path", value: m, onChange: (l) => i(l.target.value) }),
      m.trim() && /* @__PURE__ */ a("span", { className: "cj-muted cj-small", children: [
        "It will be copied to ",
        se(m, t.build)
      ] }),
      /* @__PURE__ */ a("div", { className: "cj-row", children: [
        /* @__PURE__ */ e("button", { className: "cj-primary cj-small", disabled: !m.trim(), onClick: u, children: "Copy" }),
        /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => d(null), children: "Close" })
      ] })
    ] }),
    t && t.kind === "change" && /* @__PURE__ */ a("div", { className: "cj-row", children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "text",
          "aria-label": t.kind === "change" ? "Describe the change" : "Folder to copy to",
          placeholder: t.kind === "change" ? "What should change?" : "/Users/you/Projects/my-app",
          value: m,
          onChange: (l) => i(l.target.value)
        }
      ),
      /* @__PURE__ */ e("button", { className: "cj-primary", disabled: !m.trim(), onClick: u, children: t.kind === "change" ? "Plan the change" : "Copy" }),
      /* @__PURE__ */ e("button", { className: "cj-secondary", onClick: () => d(null), children: "Close" })
    ] }),
    (t == null ? void 0 : t.kind) === "uninstall" && /* @__PURE__ */ e(
      hn,
      {
        build: t.build,
        installed: t.build.status === "installed",
        onClose: () => d(null),
        onDone: () => {
          d(null), r();
        }
      }
    ),
    f && /* @__PURE__ */ e("p", { role: "status", children: f })
  ] });
}
function xn() {
  return /* @__PURE__ */ e(
    Xe,
    {
      renderBuild: (n, c) => /* @__PURE__ */ e(un, { buildId: n, onChanged: c }, n),
      renderCrypt: (n, c, r, s) => /* @__PURE__ */ e(mn, { builds: n, onOpen: c, refresh: r, selected: s })
    }
  );
}
export {
  xn as default
};
