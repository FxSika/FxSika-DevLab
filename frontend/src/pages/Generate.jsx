import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Bubble } from "@/components/Mascot";
import { toast } from "sonner";
import { Sparkles, Loader2, CheckCircle2, XCircle, Play } from "lucide-react";
import { api, errMsg } from "@/lib/api";
import { generateValidated, CHECKS } from "@/lib/generateFlow";
import { useSettings } from "@/lib/settings";
import { TECH } from "@/components/common";

const INP = "h-7 w-full rounded border bg-transparent px-2 text-[12px]";
const TYPES = ["complete-missing-code", "write-function", "fix-broken-code", "debug-calculation", "recreate-design", "complete-website", "add-missing-functionality", "extend-project", "refactor", "reusable-component", "logic-problem", "predict-output", "improve-responsiveness", "improve-accessibility", "build-from-scratch"];
export default function Generate() {
  const nav = useNavigate();
  const { catalog, enabled, nameOf } = useSettings();
  const [params] = useSearchParams();
  const [base, setBase] = useState([]);
  const [p, setP] = useState({ technology: params.get("concept")?.split(":")[0] || "js", concepts: params.get("concept") ? [params.get("concept")] : [], difficulty: 1, assignment_type: "complete-missing-code", category: "", duration: 30, starter_amount: "auto", guidance: "auto", visual: true, design_mode: "exact", max_concepts: 6, free_text: "", base_assignment_id: "", allow_stretch: false });
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState(null);
  const [published, setPublished] = useState(null);
  const set = (k) => (e) => setP((s) => ({ ...s, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.type === "number" ? +e.target.value : e.target.value }));
  const say = (text, tone = "") => setLog((l) => [...l, { text, tone, t: new Date().toLocaleTimeString() }]);

  useEffect(() => { api.get("/assignments").then((r) => setBase(r.data)).catch(() => {}); }, []);
  const pool = catalog.filter((c) => (p.technology === "combined" || c.tech === p.technology || (p.technology === "js" && false)) && (p.allow_stretch || enabled.includes(c.id)));

  const run = async () => {
    setBusy(true); setLog([]); setReport(null); setPublished(null);
    try {
      const res = await generateValidated({ ...p, base_assignment_id: p.base_assignment_id || null }, say);
      setReport(res.report);
      if (res.published) setPublished(res.draft);
    } catch (e) { say(errMsg(e), "st-failed"); toast.error(errMsg(e)); }
    finally { setBusy(false); }
  };
  const start = async () => { const { data } = await api.post("/attempts", { assignment_id: published.id }); nav(`/workspace/${data.id}`); };

  return (
    <div className="h-full flex flex-col" data-testid="generate-page">
      <header className="px-4 sm:px-6 pt-5 pb-3 border-b"><h1 className="font-display text-2xl">Generate</h1>
        <p className="text-muted-foreground text-[12px] mt-1">New assignments are validated in the browser sandbox before publishing: the reference must pass its tests, starter and broken versions must fail, and only your enabled concepts may be used.</p></header>
      <div className="flex-1 min-h-0 overflow-auto lg:overflow-hidden grid grid-cols-1 lg:grid-cols-[minmax(380px,520px)_1fr]">
        <div className="lg:overflow-auto p-4 sm:p-5 lg:border-r space-y-3 text-[12.5px]">
          <div className="grid grid-cols-2 gap-3">
            <label>Technology<select className={INP} value={p.technology} onChange={(e) => setP({ ...p, technology: e.target.value, concepts: [] })} data-testid="gen-technology">{Object.entries(TECH).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <label>Difficulty<select className={INP} value={p.difficulty} onChange={set("difficulty")} data-testid="gen-difficulty">{[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>Level {d}</option>)}</select></label>
            <label>Assignment type<select className={INP} value={p.assignment_type} onChange={set("assignment_type")} data-testid="gen-type">{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
            <label>Project category / theme<input className={INP} value={p.category} onChange={set("category")} placeholder="e.g. restaurant, trading, fitness" data-testid="gen-category" /></label>
            <label>Duration (min)<input type="number" className={INP} value={p.duration} onChange={set("duration")} data-testid="gen-duration" /></label>
            <label>Max concepts<input type="number" className={INP} value={p.max_concepts} onChange={set("max_concepts")} data-testid="gen-max-concepts" /></label>
            <label>Starter code<select className={INP} value={p.starter_amount} onChange={set("starter_amount")} data-testid="gen-starter"><option value="auto">Match difficulty</option><option value="extensive">Extensive with TODOs</option><option value="partial">Partial</option><option value="minimal">Minimal</option><option value="none">Empty files</option></select></label>
            <label>Guidance<select className={INP} value={p.guidance} onChange={set("guidance")} data-testid="gen-guidance"><option value="auto">Match difficulty</option><option value="step-by-step">Step-by-step</option><option value="requirements">Requirements only</option><option value="client-brief">Client brief</option></select></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={p.visual} onChange={set("visual")} data-testid="gen-visual" />Visual assignment</label>
            <label>Design mode<select className={INP} value={p.design_mode} onChange={set("design_mode")} disabled={!p.visual} data-testid="gen-design-mode"><option value="exact">Exact recreation</option><option value="creative">Creative freedom</option></select></label>
          </div>
          <div>
            <div className="flex items-center mb-1">Concepts to combine <span className="text-muted-foreground ml-1">({p.concepts.length || "all enabled"})</span>
              <label className="ml-auto flex items-center gap-1 text-[11px] text-muted-foreground"><input type="checkbox" checked={p.allow_stretch} onChange={set("allow_stretch")} data-testid="gen-allow-stretch" />allow stretch (not yet enabled)</label></div>
            <div className="max-h-48 overflow-auto border rounded p-1.5 flex flex-wrap gap-1" data-testid="gen-concepts">
              {pool.map((c) => {
                const on = p.concepts.includes(c.id);
                return <button key={c.id} onClick={() => setP({ ...p, concepts: on ? p.concepts.filter((x) => x !== c.id) : [...p.concepts, c.id] })} className={`h-6 px-2 rounded border text-[11px] ${on ? "bg-primary text-primary-foreground border-primary" : "text-muted-foreground hover:text-foreground"} ${enabled.includes(c.id) ? "" : "border-dashed"}`} data-testid={`gen-concept-${c.id}`}>{c.name}</button>;
              })}
            </div>
          </div>
          <label className="block">Variation of an existing assignment (optional)<select className={INP} value={p.base_assignment_id} onChange={set("base_assignment_id")} data-testid="gen-base">{[<option key="" value="">— none —</option>, ...base.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)]}</select></label>
          <label className="block">Free-text request<textarea rows={4} className={`${INP} h-auto py-1.5`} value={p.free_text} onChange={set("free_text")} placeholder="Generate a modern restaurant ordering application that I can build using only HTML, CSS, variables, regular functions, onclick and basic DOM manipulation…" data-testid="gen-free-text" /></label>
          <button className="tbtn border text-primary h-8 px-3" onClick={run} disabled={busy} data-testid="gen-submit-btn">{busy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}Generate & validate</button>
        </div>
        <div className="lg:overflow-auto p-4 sm:p-5 text-[12.5px] border-t lg:border-t-0" data-testid="gen-output">
          {!log.length && <Bubble mood="idle">Tell me what you want to practise – I will build it, test it and only publish it once it is verified. (1–3 AI requests)</Bubble>}
          {busy && <div className="mb-3"><Bubble mood="thinking">Working on it… building, then checking the solution in the sandbox.</Bubble></div>}
          <div className="mono text-[12px] space-y-1" data-testid="gen-log">{log.map((l, i) => <div key={i} className={l.tone}><span className="text-muted-foreground mr-2">{l.t}</span>{l.text}</div>)}</div>
          {report && (
            <div className="mt-4 border rounded p-3 space-y-1" data-testid="gen-report">
              {CHECKS.map(([k, l]) => <div key={k} className="flex items-center gap-2">{report[k] ? <CheckCircle2 size={14} className="st-passed" /> : <XCircle size={14} className="st-failed" />}{l}</div>)}
              {report.concepts_outside?.length > 0 && <p className="st-failed">Outside allowed: {report.concepts_outside.map(nameOf).join(", ")}</p>}
              {report.reference_failures?.length > 0 && <p className="st-failed">Reference failures: {report.reference_failures.map((f) => `${f.name || f.id}: ${f.message}`).join(" | ")}</p>}
            </div>
          )}
          {published && (
            <div className="mt-4 border border-primary/40 rounded p-3" data-testid="gen-published">
              <div className="font-semibold">{published.title}</div>
              <p className="text-muted-foreground mt-1">{published.description}</p>
              <p className="mt-1 text-muted-foreground">{published.tests.length} tests · {published.requirements.length} requirements · concepts: {published.allowed_concepts.slice(0, 8).map(nameOf).join(", ")}</p>
              <button className="tbtn border text-primary mt-2" onClick={start} data-testid="gen-start-btn"><Play size={13} />Open in workspace</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
