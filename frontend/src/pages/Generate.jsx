import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Bubble } from "@/components/Mascot";
import { toast } from "sonner";
import { Sparkles, Loader2, CheckCircle2, XCircle, Play } from "lucide-react";
import { api, errMsg, runJob } from "@/lib/api";
import { useSettings } from "@/lib/settings";
import { runTests, validateTestDefs } from "@/lib/runner";
import { detectConcepts } from "@/lib/analysis";
import { TECH } from "@/components/common";

const INP = "h-7 w-full rounded border bg-transparent px-2 text-[12px]";
const TYPES = ["complete-missing-code", "write-function", "fix-broken-code", "debug-calculation", "recreate-design", "complete-website", "add-missing-functionality", "extend-project", "refactor", "reusable-component", "logic-problem", "predict-output", "improve-responsiveness", "improve-accessibility", "build-from-scratch"];
const passed = (t) => t.status === "passed";
const MAX_REPAIRS = 2;

async function validate(d, allowed) {
  const r = {};
  const defs = validateTestDefs(d.tests);
  r.tests_valid = !defs.length;
  r.test_problems = defs;
  const ref = await runTests(d.solution_files, {}, [...d.tests, { id: "__render", steps: [{ op: "exists", sel: "body *" }, { op: "noErrors" }] }]);
  const refTests = ref.filter((t) => t.id !== "__render");
  r.renders = passed(ref.find((t) => t.id === "__render"));
  r.reference_all_pass = refTests.every(passed) && r.renders;
  r.reference_failures = ref.filter((t) => !passed(t)).map(({ id, name, message, expected, actual }) => ({ id, name, message, expected, actual }));
  const starter = await runTests(d.starter_files, {}, d.tests);
  const sameJs = Object.keys(d.solution_files).filter((p) => /\.(js|html|css)$/.test(p)).every((p) => (d.starter_files[p] || "").trim() === (d.solution_files[p] || "").trim());
  r.starter_fails = starter.some((t) => !passed(t)) && !sameJs;
  const broken = await runTests(d.broken_files || d.starter_files, {}, d.tests);
  r.broken_fails = broken.some((t) => !passed(t));
  r.concepts_used = detectConcepts(d.solution_files);
  r.concepts_outside = r.concepts_used.filter((c) => !allowed.includes(c));
  r.concepts_ok = !r.concepts_outside.length;
  const html = Object.entries(d.solution_files).filter(([p]) => p.endsWith(".html")).map(([, c]) => c).join("\n");
  r.missing_assets = [...html.matchAll(/(?:src|href)=["'](?!https?:|data:|mailto:|tel:|#)([^"']+)["']/g)].map((m) => m[1].replace(/^\.\//, "")).filter((p) => !(p in d.solution_files));
  r.assets_ok = !r.missing_assets.length;
  r.ok = r.tests_valid && r.reference_all_pass && r.starter_fails && r.broken_fails && r.concepts_ok && r.assets_ok;
  return r;
}

const CHECKS = [["tests_valid", "Test definitions are valid"], ["renders", "Reference renders without errors"], ["reference_all_pass", "Reference solution passes all its tests"], ["starter_fails", "Starter code does not already solve it"], ["broken_fails", "Deliberately broken version fails tests"], ["concepts_ok", "Solution only uses allowed concepts"], ["assets_ok", "Required files/assets exist"]];

export default function Generate() {
  const nav = useNavigate();
  const { catalog, enabled, nameOf } = useSettings();
  const [params] = useSearchParams();
  const [base, setBase] = useState([]);
  const [p, setP] = useState({ technology: "js", concepts: params.get("concept") ? [params.get("concept")] : [], difficulty: 1, assignment_type: "complete-missing-code", category: "", duration: 30, starter_amount: "auto", guidance: "auto", visual: true, design_mode: "exact", max_concepts: 6, free_text: "", base_assignment_id: "", allow_stretch: false });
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
      say("Generating assignment with AI (this can take 1–3 minutes)…");
      let d = await runJob("/ai/generate", { ...p, base_assignment_id: p.base_assignment_id || null });
      say(`Draft “${d.title}” received with ${d.tests.length} tests. Validating in the sandbox…`);
      let r = await validate(d, d.allowed_concepts);
      for (let i = 0; i < MAX_REPAIRS && !r.ok; i++) {
        say(`Validation failed (${CHECKS.filter(([k]) => !r[k]).map(([, l]) => l).join("; ")}). Asking AI to repair (${i + 1}/${MAX_REPAIRS})…`, "st-warn");
        d = await runJob(`/drafts/${d.id}/repair`, { report: r });
        r = await validate(d, d.allowed_concepts);
      }
      setReport(r);
      if (!r.ok) { say("Could not produce a valid assignment – it was NOT published. Try again or adjust the request.", "st-failed"); return; }
      say("All validation checks passed. Publishing to your library…", "st-passed");
      await api.post(`/drafts/${d.id}/publish`, { report: r });
      setPublished(d);
      say(`Published “${d.title}”.`, "st-passed");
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
