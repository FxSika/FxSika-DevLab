import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Play, Sparkles, Loader2, CheckCircle2, Layers, XCircle, Circle } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { api, errMsg } from "@/lib/api";
import { useSettings } from "@/lib/settings";
import { generateValidated } from "@/lib/generateFlow";
import { SUPPORT, recommendedSupport } from "@/components/StartDialog";
import { Bubble } from "@/components/Mascot";
import { LEVELS } from "@/components/common";

const Ctx = createContext({ practise: () => {}, packs: [], startPack: () => {} });
export const usePractise = () => useContext(Ctx).practise;
export const usePacks = () => useContext(Ctx);
export const packActive = (p) => p.levels.some((l) => l.status === "pending" || l.status === "running");
export const packDone = (p) => p.levels.filter((l) => l.status === "done" || l.status === "failed").length;
export const conceptOfSeries = (s) => s?.match(/^pack-(.+)-[a-z0-9]+$/)?.[1];

const SEL = "h-8 rounded-lg border bg-card px-2 text-[12.5px]";
const KEY = "fx:packs";
const STEP = ["", "Heavily guided: extensive starter code with TODO comments and suggested names, one small task at a time.", "Guided project: partially completed HTML and CSS, incomplete JavaScript, clear requirements.", "Semi-independent: minimal starter code, a visual target and acceptance criteria.", "Independent solo project: empty linked files, visual target and functional requirements only.", "Professional client brief with user stories, edge cases, responsive and accessibility requirements; empty files."];

const params = ({ concept, tech, visual, stretch }, lvl, extra = {}) => ({
  technology: tech === "custom" ? "js" : tech, concepts: [concept], difficulty: lvl, assignment_type: lvl >= 4 ? "build-from-scratch" : "complete-missing-code",
  category: "", duration: [0, 20, 30, 45, 90, 150][lvl], starter_amount: "auto", guidance: "auto", visual, design_mode: lvl === 5 ? "creative" : "exact", max_concepts: 6,
  base_assignment_id: null, allow_stretch: stretch, ...extra,
});

const ICON = {
  pending: <Circle size={14} className="text-muted-foreground" />,
  running: <Loader2 size={14} className="animate-spin text-primary" />,
  done: <CheckCircle2 size={14} className="st-passed" />,
  failed: <XCircle size={14} className="st-failed" />,
};

function PackProgress({ pack, onOpen }) {
  return (
    <div className="space-y-1.5" data-testid="practise-pack-list">
      {pack.levels.map((x) => (
        <div key={x.level} className="flex items-center gap-2 rounded-lg border px-3 py-2" data-testid={`pack-level-${x.level}`}>
          <span className={`lvl-${x.level} lvl-chip rounded-full px-1.5 text-[10.5px] font-bold`}>L{x.level}</span>
          {ICON[x.status]}
          <span className="flex-1 truncate">{x.title || (x.status === "running" ? "Building…" : x.status === "failed" ? "Could not be validated" : "Waiting")}</span>
          <span className="text-[10.5px] text-muted-foreground">{SUPPORT[recommendedSupport(x.level)].label}</span>
          {x.status === "done" && <button className="tbtn border" onClick={() => onOpen(x.id, recommendedSupport(x.level))} data-testid={`pack-open-${x.level}`}><Play size={12} />Start</button>}
        </div>
      ))}
    </div>
  );
}

function PractiseDialog({ concept, onClose }) {
  const nav = useNavigate();
  const { nameOf, enabled } = useSettings();
  const { packs, startPack } = usePacks();
  const [list, setList] = useState(null);
  const [level, setLevel] = useState(1);
  const [support, setSupport] = useState("guided");
  const [visual, setVisual] = useState(true);
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);
  const tech = concept.split(":")[0];
  const pack = packs.find((p) => p.concept === concept);
  const building = pack && packActive(pack);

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
  const say = (text, tone = "") => setLog((l) => [...l, { text, tone }]);
  const create = async () => {
    setBusy(true); setLog([]);
    try {
      const res = await generateValidated(params({ concept, tech, visual, stretch: !enabled.includes(concept) }, level, { free_text: `Focus on practising "${nameOf(concept)}" thoroughly with a fresh, realistic scenario.` }), say);
      if (res.published) { say("Opening it in your workspace…", "st-passed"); await open(res.draft.id, support); }
    } catch (e) { say(errMsg(e), "st-failed"); toast.error(errMsg(e)); }
    finally { setBusy(false); }
  };
  const shownLog = busy || !pack ? log : pack.log;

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
        {shownLog.length > 0 && <div className="mono text-[11.5px] space-y-1 mt-2 max-h-48 overflow-auto" data-testid="practise-log">{shownLog.map((l, i) => <div key={i} className={l.tone}>{l.text}</div>)}</div>}
        <button className="mt-3 h-9 rounded-lg bg-primary text-primary-foreground font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60" onClick={create} disabled={busy} data-testid="practise-generate-btn">
          {busy ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}{busy ? "Building, testing and publishing…" : `Make a new Level ${level} assignment for me`}
        </button>
        <button className="h-9 rounded-lg border border-primary/50 text-primary font-semibold inline-flex items-center justify-center gap-2 hover:bg-primary/10 disabled:opacity-60" onClick={() => startPack({ concept, name: nameOf(concept), tech, visual, stretch: !enabled.includes(concept) })} disabled={busy || building} data-testid="practise-pack-btn">
          {building ? <Loader2 size={15} className="animate-spin" /> : <Layers size={15} />}{building ? `Building topic pack… ${packDone(pack)}/5` : pack ? "Build another topic pack (Level 1 → 5)" : "Build a full topic pack (Level 1 → 5)"}
        </button>
        <p className="text-[11px] text-muted-foreground -mt-1">5 validated assignments from Guided to a professional brief, about 5–15 minutes. You can close this window – it keeps building in the background while the app stays open, and resumes after a reload.</p>
        {pack && <PackProgress pack={pack} onOpen={open} />}
        {!enabled.includes(concept) && <p className="text-[11px] st-warn">This topic is not enabled in your knowledge yet – it will be a stretch challenge.</p>}
      </DialogContent>
    </Dialog>
  );
}

const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]").map((p) => ({ ...p, levels: p.levels.map((l) => (l.status === "running" ? { ...l, status: "pending" } : l)) })); }
  catch { return []; }
};

export function PractiseProvider({ children }) {
  const [concept, setConcept] = useState(null);
  const [packs, setPacks] = useState(load);
  const running = useRef(false);
  const practise = useCallback((c) => setConcept(c), []);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(packs.slice(0, 12))); }, [packs]);

  const patch = (series, fn) => setPacks((ps) => ps.map((p) => (p.series === series ? fn(p) : p)));
  const setLevel = (series, lvl, v) => patch(series, (p) => ({ ...p, levels: p.levels.map((l) => (l.level === lvl ? { ...l, ...v } : l)) }));

  useEffect(() => {
    if (running.current) return;
    const pack = [...packs].reverse().find(packActive);
    if (!pack) return;
    const lvl = pack.levels.find((l) => l.status === "pending").level;
    running.current = true;
    setLevel(pack.series, lvl, { status: "running" });
    const say = (text, tone = "") => patch(pack.series, (p) => ({ ...p, log: [...p.log, { text, tone }].slice(-40) }));
    say(`— Level ${lvl}/5 · ${LEVELS[lvl]} —`, "text-primary");
    const titles = pack.levels.filter((l) => l.title).map((l) => l.title);
    generateValidated(params(pack, lvl, { series: pack.series, free_text: `Topic pack step ${lvl} of 5 for "${pack.name}". ${STEP[lvl]} Use a new theme that differs from earlier steps: ${titles.join("; ") || "none yet"}.` }), say)
      .then((res) => setLevel(pack.series, lvl, res.published ? { status: "done", id: res.draft.id, title: res.draft.title } : { status: "failed" }))
      .catch((e) => { say(`Level ${lvl}: ${errMsg(e)}`, "st-failed"); setLevel(pack.series, lvl, { status: "failed" }); })
      .finally(() => {
        running.current = false;
        setPacks((ps) => {
          const p = ps.find((x) => x.series === pack.series);
          if (p && !packActive(p)) toast.success(`Topic pack “${p.name}” ready: ${p.levels.filter((l) => l.status === "done").length}/5 published`);
          return [...ps];
        });
      });
  }, [packs]); // eslint-disable-line react-hooks/exhaustive-deps

  const startPack = useCallback(({ concept: c, name, tech, visual, stretch }) => {
    const series = `pack-${c}-${Date.now().toString(36)}`;
    setPacks((ps) => [{ series, concept: c, name, tech, visual, stretch, created: Date.now(), log: [], levels: [1, 2, 3, 4, 5].map((level) => ({ level, status: "pending" })) }, ...ps.filter((p) => p.concept !== c || packActive(p))]);
  }, []);

  return (
    <Ctx.Provider value={{ practise, packs, startPack }}>
      {children}
      {concept && <PractiseDialog key={concept} concept={concept} onClose={() => setConcept(null)} />}
    </Ctx.Provider>
  );
}

export function PackBadge({ mobile }) {
  const { packs, practise } = usePacks();
  const p = packs.find(packActive);
  if (!p) return null;
  const n = packDone(p);
  const cls = mobile
    ? "md:hidden fixed right-3 bottom-[4.25rem] z-40 h-8 px-3 rounded-full border bg-card shadow-lg inline-flex items-center gap-1.5 text-[11.5px] font-semibold"
    : "relative w-10 h-10 grid place-items-center rounded-lg text-primary bg-primary/10 hover:bg-primary/20";
  return (
    <button className={cls} onClick={() => practise(p.concept)} title={`Building topic pack “${p.name}” – ${n}/5`} data-testid={mobile ? "pack-badge-mobile" : "pack-badge"}>
      <Loader2 size={mobile ? 13 : 18} className="animate-spin text-primary" />
      {mobile ? <span>Pack {n}/5</span> : <span className="absolute -bottom-0.5 -right-0.5 rounded-full bg-primary text-primary-foreground text-[9px] font-bold px-1 leading-[14px]">{n}/5</span>}
    </button>
  );
}
