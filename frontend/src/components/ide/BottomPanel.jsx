import { useState } from "react";
import { Terminal, AlertOctagon, FlaskConical, Bot, Trash2, Loader2, CheckCheck, Send } from "lucide-react";
import { StatusIcon, STATUS } from "@/components/common";
import Markdown from "@/components/Markdown";
import Mascot from "@/components/Mascot";

const LVL = { log: "text-foreground", info: "text-sky-400", warn: "st-warn", error: "st-failed" };

function ConsoleTab({ logs, clear }) {
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center px-2 h-7 border-b text-[11px] text-muted-foreground">{logs.length} messages<button className="tbtn h-6 ml-auto" onClick={clear} data-testid="console-clear-btn"><Trash2 size={12} />Clear</button></div>
      <div className="flex-1 overflow-auto mono text-[12px]" data-testid="console-output">
        {logs.map((l, i) => (
          <div key={i} className={`px-3 py-0.5 border-b border-border/40 whitespace-pre-wrap ${LVL[l.level] || ""} ${l.level === "error" ? "bg-red-500/5" : l.level === "warn" ? "bg-amber-500/5" : ""}`}>
            <span className="text-muted-foreground mr-2">{l.level === "log" ? "›" : l.level}</span>{l.text}
          </div>
        ))}
        {!logs.length && <div className="p-3 text-muted-foreground">console.log, console.warn and console.error output from the preview appears here.</div>}
      </div>
    </div>
  );
}

function ProblemsTab({ problems, onJump }) {
  return (
    <div className="h-full overflow-auto mono text-[12px]" data-testid="problems-list">
      {problems.map((p, i) => (
        <button key={i} onClick={() => onJump(p)} className="w-full text-left px-3 py-1 border-b border-border/40 hover:bg-accent flex gap-2" data-testid={`problem-${i}`}>
          <span className={p.kind === "syntax" ? "st-failed" : "st-warn"}>{p.kind === "syntax" ? "syntax" : p.kind || "runtime"}</span>
          <span className="flex-1 whitespace-pre-wrap">{p.message}</span>
          <span className="text-muted-foreground">{p.file || "?"}{p.line ? `:${p.line}` : ""}</span>
        </button>
      ))}
      {!problems.length && <div className="p-3 text-muted-foreground font-sans">No syntax or runtime errors.</div>}
    </div>
  );
}

function TestRow({ t, i }) {
  const masked = t.hidden && t.status !== "passed";
  return (
    <div className="px-3 py-1.5 border-b border-border/40 fade-in" data-testid={`test-result-${t.id}`}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <StatusIcon status={t.status} />
        <span className="font-medium">{masked ? `Hidden test ${i + 1} – checks an extra scenario` : t.name}</span>
        <span className={`text-[11px] st-${t.status}`} data-testid={`test-status-${t.id}`}>{STATUS[t.status]?.label}</span>
        {!t.mandatory && <span className="text-[10px] text-muted-foreground border rounded px-1">optional</span>}
        <span className="ml-auto mono text-[11px] text-muted-foreground">{t.file}{t.fn ? ` · ${t.fn}` : ""}</span>
      </div>
      {t.status !== "passed" && (
        <div className="ml-6 mt-1 text-[12px] space-y-0.5">
          {t.message && <div className="text-muted-foreground">{t.message}</div>}
          {!masked && (t.expected !== undefined || t.actual !== undefined) && (
            <div className="mono grid grid-cols-[70px_1fr] gap-x-2">
              <span className="text-muted-foreground">expected</span><span className="st-passed">{String(t.expected ?? "–")}</span>
              <span className="text-muted-foreground">actual</span><span className="st-failed">{String(t.actual ?? "–")}</span>
            </div>
          )}
          {t.hint && !masked && <div className="text-muted-foreground italic">Hint: {t.hint}</div>}
        </div>
      )}
    </div>
  );
}

function TestsTab({ results, requirements, currentHash, onCheck }) {
  const s = results.summary;
  const stale = results.hash && results.hash !== currentHash;
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-3 px-2 h-8 border-b text-[12px] overflow-x-auto whitespace-nowrap">
        <button className="tbtn h-6 text-primary" onClick={onCheck} disabled={results.running} data-testid="check-solution-btn">
          {results.running ? <Loader2 size={13} className="animate-spin" /> : <CheckCheck size={13} />}Check solution
        </button>
        {s && <Mascot mood={s.failed ? (s.passed ? "idle" : "sad") : "party"} size={22} bounce={!s.failed} />}
        {s && <span data-testid="tests-summary" className="mono"><span className="st-passed">{s.passed}</span>/{s.total} passed · <span className="st-failed">{s.failed}</span> failing</span>}
        {stale && !results.running && <span className="st-warn text-[11px]" data-testid="tests-stale">results are for an older code version – re-running…</span>}
        {results.at && <span className="ml-auto text-[11px] text-muted-foreground mono">v{results.hash?.slice(0, 7)} · {new Date(results.at).toLocaleTimeString()}</span>}
      </div>
      <div className="flex-1 overflow-auto text-[12.5px]" data-testid="tests-list">
        {!results.tests && <div className="p-3 text-muted-foreground">Tests run automatically shortly after you stop typing.</div>}
        {results.tests && requirements.map((r) => (
          <div key={r.id}>
            <div className="flex items-center gap-2 px-3 py-1 text-[11px] uppercase tracking-wider text-muted-foreground" style={{ background: "hsl(var(--panel-2))" }}>
              <StatusIcon status={s.reqStatus[r.id]} size={12} />{r.text}
            </div>
            {results.tests.filter((t) => t.req === r.id).map((t) => <TestRow key={t.id} t={t} i={results.tests.indexOf(t)} />)}
          </div>
        ))}
      </div>
    </div>
  );
}

const ACTIONS = [["review", "Review my solution"], ["why_failed", "Why did this test fail?"], ["explain_error", "Explain this error"], ["explain_code", "Explain my code"], ["another_approach", "Show another approach"]];

function AITab({ ai, onAI, currentHash, aiAuto, setAiAuto }) {
  const [q, setQ] = useState("");
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-1 px-2 py-1 border-b overflow-x-auto whitespace-nowrap">
        {ACTIONS.map(([m, l]) => <button key={m} className="tbtn h-6" disabled={ai.loading} onClick={() => onAI(m)} data-testid={`ai-${m}-btn`}>{l}</button>)}
        <label className="ml-auto flex items-center gap-1 text-[11px] text-muted-foreground"><input type="checkbox" checked={aiAuto} onChange={(e) => setAiAuto(e.target.checked)} data-testid="ai-auto-toggle" />auto-review after test changes</label>
      </div>
      <div className="flex-1 overflow-auto p-3 space-y-3 text-[12.5px]" data-testid="ai-feedback-list">
        {ai.loading && <div className="flex items-center gap-2 text-muted-foreground" data-testid="ai-loading"><Mascot mood="thinking" size={28} bounce /><Loader2 size={13} className="animate-spin" />Analysing code version {currentHash.slice(0, 7)}…</div>}
        {ai.error && <div className="st-failed border border-red-500/30 rounded p-2" data-testid="ai-error">AI unavailable: {ai.error}. Your IDE, preview and automated tests keep working.</div>}
        {ai.items.map((f, i) => (
          <div key={i} className={`border rounded p-3 fade-in ${f.code_hash !== currentHash ? "opacity-60" : ""}`} data-testid={`ai-feedback-${i}`}>
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground mb-2">
              <Bot size={13} className="text-primary" /><span className="uppercase tracking-wider">{f.mode === "hint" ? `Hint ${f.hint_level}` : f.mode.replace("_", " ")}</span>
              <span className="mono">v{f.code_hash.slice(0, 7)}</span>{f.cached && <span>· cached</span>}
              {f.code_hash !== currentHash && <span className="st-warn" data-testid="ai-outdated">outdated – code changed since</span>}
              <span className="ml-auto">{new Date(f.created_at).toLocaleTimeString()}</span>
            </div>
            <Markdown text={f.text} />
          </div>
        ))}
        {!ai.items.length && !ai.loading && <div className="text-muted-foreground">AI feedback is based on your actual files and the real test results. Verified test results always come from the Tests tab; AI suggestions are marked as such.</div>}
      </div>
      <form className="flex gap-1 p-1.5 border-t" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { onAI("ask", q.trim()); setQ(""); } }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your code…" className="flex-1 h-7 px-2 rounded border bg-transparent text-[12px]" data-testid="ai-question-input" />
        <button className="tbtn" disabled={ai.loading} data-testid="ai-ask-btn"><Send size={13} /></button>
      </form>
    </div>
  );
}

export default function BottomPanel({ tab, setTab, logs, clearLogs, problems, onJump, results, requirements, currentHash, onCheck, ai, onAI, aiAuto, setAiAuto }) {
  const s = results.summary;
  const tabs = [
    ["console", Terminal, "Console", logs.length || ""],
    ["problems", AlertOctagon, "Problems", problems.length || ""],
    ["tests", FlaskConical, "Tests", s ? `${s.passed}/${s.total}` : ""],
    ["ai", Bot, "AI Feedback", ai.loading ? "…" : ""],
  ];
  return (
    <div className="h-full flex flex-col" data-testid="bottom-panel">
      <div className="panel-head normal-case tracking-normal text-[12px]">
        {tabs.map(([k, I, l, b]) => (
          <button key={k} className={`tbtn h-6 ${tab === k ? "on" : ""}`} onClick={() => setTab(k)} data-testid={`bottom-tab-${k}`}>
            <I size={13} />{l}{b !== "" && <span className={`mono text-[10px] ${k === "problems" ? "st-failed" : k === "tests" && s ? (s.failed ? "st-failed" : "st-passed") : ""}`}>{b}</span>}
          </button>
        ))}
      </div>
      <div className="flex-1 min-h-0">
        {tab === "console" && <ConsoleTab logs={logs} clear={clearLogs} />}
        {tab === "problems" && <ProblemsTab problems={problems} onJump={onJump} />}
        {tab === "tests" && <TestsTab results={results} requirements={requirements} currentHash={currentHash} onCheck={onCheck} />}
        {tab === "ai" && <AITab ai={ai} onAI={onAI} currentHash={currentHash} aiAuto={aiAuto} setAiAuto={setAiAuto} />}
      </div>
    </div>
  );
}
