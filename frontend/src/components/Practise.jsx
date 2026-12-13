import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Play, Sparkles, Loader2, CheckCircle2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { api, errMsg } from "@/lib/api";
import { useSettings } from "@/lib/settings";
import { generateValidated } from "@/lib/generateFlow";
import { SUPPORT, recommendedSupport } from "@/components/StartDialog";
import { Bubble } from "@/components/Mascot";
import { LEVELS } from "@/components/common";

const Ctx = createContext(() => {});
export const usePractise = () => useContext(Ctx);
const SEL = "h-8 rounded-lg border bg-card px-2 text-[12.5px]";

function PractiseDialog({ concept, onClose }) {
  const nav = useNavigate();
  const { nameOf, enabled } = useSettings();
  const [list, setList] = useState(null);
  const [level, setLevel] = useState(1);
  const [support, setSupport] = useState("guided");
  const [visual, setVisual] = useState(true);
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);
  const tech = concept.split(":")[0];

  useEffect(() => {
    api.get("/assignments").then((r) => {
      const hits = r.data.filter((a) => a.required_concepts.includes(concept)).sort((a, b) => (a.progress === "completed") - (b.progress === "completed") || a.difficulty - b.difficulty);
      setList(hits);
    }).catch(() => setList([]));
  }, [concept]);

  const open = async (id, sup) => {
    const { data } = await api.post("/attempts", { assignment_id: id, support: sup });
    onClose();
    nav(`/workspace/${data.id}`);
  };
  const create = async () => {
    setBusy(true); setLog([]);
    const say = (text, tone = "") => setLog((l) => [...l, { text, tone }]);
    try {
      const res = await generateValidated({
        technology: tech === "custom" ? "js" : tech, concepts: [concept], difficulty: level, assignment_type: level >= 4 ? "build-from-scratch" : "complete-missing-code",
        category: "", duration: [0, 20, 30, 45, 90, 150][level], starter_amount: "auto", guidance: "auto", visual, design_mode: "exact", max_concepts: 6,
        free_text: `Focus on practising "${nameOf(concept)}" thoroughly with a fresh, realistic scenario.`, base_assignment_id: null, allow_stretch: !enabled.includes(concept),
      }, say);
      if (res.published) { say("Opening it in your workspace…", "st-passed"); await open(res.draft.id, support); }
    } catch (e) { say(errMsg(e), "st-failed"); toast.error(errMsg(e)); }
    finally { setBusy(false); }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-auto" data-testid="practise-dialog">
        <DialogTitle className="font-display text-lg">Practise: {nameOf(concept)}</DialogTitle>
        <DialogDescription>Pick an existing assignment, or let me build a brand-new one from A to Z.</DialogDescription>
        <div className="flex flex-wrap gap-2 mt-1">
          <select className={SEL} value={level} onChange={(e) => { setLevel(+e.target.value); setSupport(recommendedSupport(+e.target.value)); }} disabled={busy} data-testid="practise-level">
            {[1, 2, 3, 4, 5].map((l) => <option key={l} value={l}>Level {l} · {LEVELS[l]}</option>)}
          </select>
          <select className={SEL} value={support} onChange={(e) => setSupport(e.target.value)} disabled={busy} data-testid="practise-support">
            {Object.entries(SUPPORT).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
          <label className="flex items-center gap-1.5 text-[12px] text-muted-foreground"><input type="checkbox" checked={visual} onChange={(e) => setVisual(e.target.checked)} disabled={busy} />visual</label>
        </div>
        {!busy && (
          <div className="mt-2 space-y-1.5" data-testid="practise-existing">
            {list === null && <p className="text-muted-foreground text-[12px]">Looking in your library…</p>}
            {list?.length === 0 && <Bubble mood="thinking" size={36}>No assignment for this topic yet – I can make one for you!</Bubble>}
            {list?.map((a) => (
              <div key={a.id} className="flex items-center gap-2 rounded-lg border px-3 py-2">
                <span className={`lvl-${a.difficulty} lvl-chip rounded-full px-1.5 text-[10.5px] font-bold`}>L{a.difficulty}</span>
                <span className="flex-1 truncate">{a.title}</span>
                {a.progress === "completed" && <CheckCircle2 size={14} className="st-passed" />}
                <button className="tbtn border" onClick={() => open(a.id, support)} data-testid={`practise-open-${a.id}`}><Play size={12} />Start</button>
              </div>
            ))}
          </div>
        )}
        {log.length > 0 && <div className="mono text-[11.5px] space-y-1 mt-2" data-testid="practise-log">{log.map((l, i) => <div key={i} className={l.tone}>{l.text}</div>)}</div>}
        <button className="mt-3 h-9 rounded-lg bg-primary text-primary-foreground font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60" onClick={create} disabled={busy} data-testid="practise-generate-btn">
          {busy ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}{busy ? "Building, testing and publishing…" : `Make a new Level ${level} assignment for me`}
        </button>
        {!enabled.includes(concept) && <p className="text-[11px] st-warn">This topic is not enabled in your knowledge yet – it will be a stretch challenge.</p>}
      </DialogContent>
    </Dialog>
  );
}

export function PractiseProvider({ children }) {
  const [concept, setConcept] = useState(null);
  const practise = useCallback((c) => setConcept(c), []);
  return (
    <Ctx.Provider value={practise}>
      {children}
      {concept && <PractiseDialog key={concept} concept={concept} onClose={() => setConcept(null)} />}
    </Ctx.Provider>
  );
}
