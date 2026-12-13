import { useState } from "react";
import { Lightbulb, Bot, KeyRound, Clock, CheckCircle2, Palette } from "lucide-react";
import { Level, StatusIcon, TECH, Tag, LEVELS } from "@/components/common";
import Markdown from "@/components/Markdown";
import { useSettings } from "@/lib/settings";
import { Bubble, say } from "@/components/Mascot";
import { SUPPORT } from "@/components/StartDialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

const Sec = ({ title, children, testid }) => (
  <section className="px-3 py-2.5 border-b" data-testid={testid}>
    <h3 className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">{title}</h3>
    {children}
  </section>
);

function Hints({ a, attempt, hintsOff, shown, setShown, onAIHint, onReveal }) {
  const [confirm, setConfirm] = useState(false);
  if (hintsOff) return <p className="text-muted-foreground text-[12px]" data-testid="hints-disabled">Hints are disabled for this attempt.</p>;
  const next = Math.min(shown + 1, 4);
  return (
    <div className="space-y-2" data-testid="hints-section">
      {a.hints.slice(0, shown).map((h, i) => (
        <div key={i} className="border-l-2 border-primary/60 pl-2 text-[12.5px] fade-in" data-testid={`hint-${i + 1}`}>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Hint {i + 1} · {["direction", "location", "concept", "pseudocode"][i]}</div>
          <Markdown text={h.includes("\n") ? "```\n" + h + "\n```" : h} />
        </div>
      ))}
      <div className="flex flex-wrap gap-1">
        {shown < Math.min(4, a.hints.length) && <button className="tbtn border" onClick={() => setShown(next)} data-testid="give-hint-btn"><Lightbulb size={13} />Give me a hint ({next}/4)</button>}
        <button className="tbtn border" onClick={() => onAIHint(Math.max(1, Math.min(shown || 1, 4)))} data-testid="ai-hint-btn"><Bot size={13} />Personal AI hint (level {Math.max(1, Math.min(shown || 1, 4))})</button>
        <button className="tbtn border st-warn" onClick={() => setConfirm(true)} data-testid="show-solution-btn"><KeyRound size={13} />Show complete solution</button>
      </div>
      {attempt.solution_revealed && <p className="text-[11px] st-warn">Solution was revealed for this attempt.</p>}
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent data-testid="solution-confirm-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Reveal the complete verified solution?</AlertDialogTitle>
            <AlertDialogDescription>This is hint level 5. You will see a side-by-side diff with your files and decide yourself whether to apply anything. It is recorded on this attempt.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="solution-cancel-btn">Keep trying</AlertDialogCancel>
            <AlertDialogAction onClick={onReveal} data-testid="solution-confirm-btn">Reveal solution</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function BriefPanel({ a, attempt, results, shownHints, setShownHints, onAIHint, onReveal, onComplete, designOk, setDesignOk }) {
  const { enabled, nameOf, settings } = useSettings();
  const s = results.summary;
  const hintsOff = settings.hints_disabled || attempt.no_hints;
  const L = say(settings.language);
  const hooks = [...new Set(a.tests.flatMap((t) => t.steps.flatMap((st) => [st.sel, st.a, st.b].filter(Boolean).join(" ").match(/[#.][a-zA-Z][\w-]*/g) || [])))];
  return (
    <div className="h-full overflow-auto text-[12.5px]" data-testid="brief-panel">
      <div className="px-3 pt-3 pb-2 border-b">
        <h2 className="text-[15px] font-semibold leading-tight" data-testid="assignment-title">{a.title}</h2>
        <div className="flex flex-wrap items-center gap-2 mt-1.5 text-muted-foreground">
          <Level d={a.difficulty} /><span>{LEVELS[a.difficulty]}</span><span className="flex items-center gap-1"><Clock size={11} />{a.duration}m</span>
          <Tag>{TECH[a.technology]}</Tag><Tag>{a.type}</Tag>{a.design_mode !== "none" && <Tag>{a.design_mode === "exact" ? "exact recreation" : "creative freedom"}</Tag>}
        </div>
        <p className="mt-2 text-muted-foreground leading-relaxed">{a.description}</p>
        {a.objective && <p className="mt-1"><span className="text-muted-foreground">Goal: </span>{a.objective}</p>}
      </div>
      {attempt.support && <div className="px-3 py-2 border-b text-[12px] flex items-center gap-2" data-testid="support-mode"><span className="text-muted-foreground">Support:</span><span className="font-medium text-primary">{SUPPORT[attempt.support]?.label}</span><span className="text-muted-foreground truncate">{SUPPORT[attempt.support]?.desc}</span></div>}
      <Sec title="Instructions" testid="instructions"><Markdown text={a.instructions} /></Sec>
      {attempt.support === "instructions" && hooks.length > 0 && (
        <Sec title="Required IDs & classes (used by the tests)" testid="required-hooks">
          <div className="flex flex-wrap gap-1">{hooks.map((h) => <code key={h} className="mono text-[11.5px] px-1.5 py-0.5 rounded bg-accent">{h}</code>)}</div>
        </Sec>
      )}
      <Sec title={`Requirements ${s ? `· ${Object.values(s.reqStatus).filter((x) => x === "passed").length}/${a.requirements.length}` : ""}`} testid="requirements-checklist">
        <ul className="space-y-1">
          {a.requirements.map((r) => (
            <li key={r.id} className="flex gap-2 items-start" data-testid={`requirement-${r.id}`}>
              <span className="mt-0.5"><StatusIcon status={s ? s.reqStatus[r.id] : "not_implemented"} /></span><span>{r.text}</span>
            </li>
          ))}
        </ul>
      </Sec>
      <Sec title="Concepts" testid="concepts-section">
        <div className="flex flex-wrap gap-1">
          {a.required_concepts.map((c) => <Tag key={c} tone={enabled.includes(c) ? "" : "st-warn border-amber-500/40"} title={enabled.includes(c) ? "In your knowledge" : "Not yet enabled – stretch"}>{nameOf(c)}</Tag>)}
        </div>
        <p className="text-[11px] text-muted-foreground mt-1.5">Allowed: {a.allowed_concepts.length} concepts from your enabled knowledge.</p>
      </Sec>
      {a.design && Object.keys(a.design).length > 0 && (
        <Sec title="Design spec" testid="design-spec">
          {a.design.palette && <div className="flex gap-1 mb-1.5"><Palette size={13} className="text-muted-foreground" />{a.design.palette.map((c) => <span key={c} title={c} className="w-5 h-5 rounded border cursor-copy" style={{ background: c }} onClick={() => navigator.clipboard?.writeText(c)} />)}</div>}
          {["fonts", "spacing", "components", "interactions"].map((k) => a.design[k] && <p key={k} className="text-muted-foreground"><span className="text-foreground capitalize">{k}:</span> {a.design[k]}</p>)}
        </Sec>
      )}
      <Sec title="Assistance" testid="assistance-section">
        <Hints a={a} attempt={attempt} hintsOff={hintsOff} shown={shownHints} setShown={setShownHints} onAIHint={onAIHint} onReveal={onReveal} />
      </Sec>
      <Sec title="Completion" testid="completion-section">
        {attempt.status === "completed" ? <Bubble mood="party" testid="completed-badge"><span className="st-passed font-semibold flex items-center gap-1.5"><CheckCircle2 size={14} />Completed!</span>{L.pass}</Bubble> : (
          <>
            {s && <div className="mb-2"><Bubble mood={s.failed ? (s.passed ? "idle" : "sad") : "party"} size={38}>{s.failed ? (s.passed ? L.some(s.passed, s.total) : L.none) : L.pass}</Bubble></div>}
            <ul className="text-muted-foreground mb-2 space-y-0.5">{(a.acceptance || []).map((x, i) => <li key={i}>· {x}</li>)}</ul>
            {a.design_mode === "exact" && <label className="flex items-center gap-2 mb-2"><input type="checkbox" checked={designOk} onChange={(e) => setDesignOk(e.target.checked)} data-testid="design-confirm-checkbox" />I compared my result with the reference (Compare view) and it matches reasonably.</label>}
            <button className="tbtn border text-primary" disabled={!s?.mandatoryOk || results.stale || (a.design_mode === "exact" && !designOk)} onClick={onComplete} data-testid="complete-assignment-btn"><CheckCircle2 size={13} />Mark as completed</button>
            {!s?.mandatoryOk && <p className="text-[11px] text-muted-foreground mt-1">Available when all mandatory tests pass.</p>}
          </>
        )}
      </Sec>
    </div>
  );
}
