import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, Lock, Play, RotateCcw, Sparkles, SlidersHorizontal, Clock, Flame, CheckCircle2, Eye, Brain, Layers, Loader2, XCircle, DownloadCloud, CloudCheck } from "lucide-react";
import { toast } from "sonner";
import { api, errMsg } from "@/lib/api";
import { useSettings } from "@/lib/settings";
import { TECH, LEVELS } from "@/components/common";
import { Bubble, say, PackCertificate } from "@/components/Mascot";
import StartDialog from "@/components/StartDialog";
import { usePractise, usePacks, conceptOfSeries } from "@/components/Practise";
import { offlinePacks, savePackOffline } from "@/components/Offline";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";

const SEL = "h-8 rounded-lg border bg-card px-2 text-[12px] text-foreground";
const PROG = { not_started: "Not started", in_progress: "In progress", completed: "Completed" };
const LEVEL_DESC = ["", "Lots of starter code, TODO comments and step-by-step instructions.", "Partially built projects – you add the missing parts.", "Minimal starter code, visual target and acceptance criteria.", "Empty files – you decide structure, styling and logic.", "Client briefs with user stories, accessibility and edge cases."];

function ConceptFilter({ catalog, value, onChange }) {
  const [q, setQ] = useState("");
  const list = catalog.filter((c) => c.name.toLowerCase().includes(q.toLowerCase())).slice(0, 80);
  return (
    <Popover>
      <PopoverTrigger asChild><button className={SEL} data-testid="filter-concepts">{value.length ? `${value.length} concepts` : "Concepts"}</button></PopoverTrigger>
      <PopoverContent className="w-72 p-2" align="start">
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter concepts…" className={`${SEL} w-full mb-2`} data-testid="concept-filter-search" />
        <div className="max-h-72 overflow-auto space-y-0.5">
          {list.map((c) => (
            <label key={c.id} className="flex items-center gap-2 px-1 py-1 rounded hover:bg-accent cursor-pointer text-[12px]">
              <Checkbox checked={value.includes(c.id)} onCheckedChange={(v) => onChange(v ? [...value, c.id] : value.filter((x) => x !== c.id))} />
              <span className="flex-1">{c.name}</span><span className="text-muted-foreground text-[10px] uppercase">{c.tech}</span>
            </label>
          ))}
        </div>
        {value.length > 0 && <button className="tbtn mt-1" onClick={() => onChange([])}>Clear</button>}
      </PopoverContent>
    </Popover>
  );
}

function Card({ a, locked, missing, last, onStart, onContinue }) {
  return (
    <article className={`tech-${a.technology} relative rounded-xl border bg-card overflow-hidden card-hover flex flex-col cursor-pointer`} onClick={onStart} title="Click to see the example and start" data-testid={`challenge-row-${a.id}`}>
      <div className="tech-bar h-1" />
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
          <span className="tech-chip border rounded-full px-2 h-5 inline-flex items-center font-medium">{TECH[a.technology]}</span>
          <span className="inline-flex items-center gap-1 text-muted-foreground">{a.visual ? <Eye size={12} /> : <Brain size={12} />}{a.visual ? "visual" : "logic"}</span>
          <span className="inline-flex items-center gap-1 text-muted-foreground"><Clock size={12} />{a.duration}m</span>
          {a.source === "generated" && <span className="text-primary inline-flex items-center gap-1"><Sparkles size={11} />generated</span>}
          {a.progress === "completed" && <span className="ml-auto st-passed inline-flex items-center gap-1"><CheckCircle2 size={13} />done</span>}
          {a.progress === "in_progress" && <span className="ml-auto st-warn">in progress</span>}
        </div>
        <h3 className="font-display text-[15.5px] font-semibold mt-2 leading-snug">{a.title}</h3>
        <p className="text-muted-foreground text-[12.5px] mt-1 line-clamp-2">{a.description}</p>
        <p className="text-[11px] text-muted-foreground mt-2 truncate">{a.module} → {a.topic}</p>
        {locked && <p className="st-warn text-[11px] mt-1 flex items-center gap-1" title={missing}><Lock size={11} />stretch: needs {missing}</p>}
        <div className="flex-1" />
        <div className="flex gap-1.5 mt-3" onClick={(e) => e.stopPropagation()}>
          <button className="flex-1 h-8 rounded-lg bg-primary text-primary-foreground font-semibold text-[12.5px] inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity" onClick={onStart} data-testid={`start-${a.id}`}><Play size={13} />{last ? "New attempt" : "Start"}</button>
          {last && <button className="h-8 px-3 rounded-lg border text-[12.5px] inline-flex items-center gap-1.5 hover:bg-accent" onClick={onContinue} data-testid={`continue-${a.id}`}><RotateCcw size={13} />Continue</button>}
        </div>
      </div>
    </article>
  );
}

function OfflineButton({ pack, saved, onSaved }) {
  const [step, setStep] = useState(null);
  const ready = pack.slots.every((s) => s.a);
  const all = ready && pack.slots.every((s) => saved?.[s.level]);
  const go = async () => {
    setStep(0);
    try { onSaved(await savePackOffline(pack.series, pack.slots, setStep)); toast.success("Pack saved – you can practise all levels offline"); }
    catch (e) { toast.error(errMsg(e)); }
    finally { setStep(null); }
  };
  if (all && step === null) return <span className="text-[11px] st-passed inline-flex items-center gap-1" title="All 5 levels are available offline" data-testid={`pack-offline-saved-${pack.series}`}><CloudCheck size={13} />Offline ready</span>;
  return (
    <button className="tbtn border h-7 text-[11.5px]" disabled={!ready || step !== null || !navigator.onLine} onClick={go} title={ready ? "Download all 5 levels to practise without internet" : "Available once all 5 levels are built"} data-testid={`pack-offline-btn-${pack.series}`}>
      {step !== null ? <Loader2 size={12} className="animate-spin" /> : <DownloadCloud size={12} />}{step !== null ? `Saving ${step}/5…` : "Save offline"}
    </button>
  );
}

function PackRow({ pack, onSlot, onOpen, saved, onSaved }) {
  const done = pack.slots.filter((s) => s.a?.progress === "completed").length;
  return (
    <article className={`rounded-xl border bg-card p-3 sm:p-4 ${done === 5 ? "border-amber-400/50" : ""}`} data-testid={`pack-row-${pack.series}`}>
      <div className="flex items-center gap-2 flex-wrap">
        <Layers size={15} className="text-primary" />
        <button className="font-display font-semibold hover:text-primary text-left" onClick={onOpen} data-testid={`pack-title-${pack.series}`}>{pack.name}</button>
        {pack.building && <span className="text-[11px] text-primary inline-flex items-center gap-1"><Loader2 size={11} className="animate-spin" />building</span>}
        <span className="text-[11px] text-muted-foreground">{pack.date}</span>
        <span className="ml-auto" />
        <OfflineButton pack={pack} saved={saved} onSaved={onSaved} />
        <span className="text-[12px] text-muted-foreground" data-testid={`pack-progress-${pack.series}`}>{done}/5 completed</span>
      </div>
      {done === 5 && <div className="mt-2"><PackCertificate name={pack.name.replace("Topic pack · ", "")} testid={`pack-certificate-${pack.series}`} /></div>}
      <div className="h-1.5 rounded-full bg-muted mt-2 overflow-hidden"><div className="h-full bg-primary transition-[width] duration-500" style={{ width: `${done * 20}%` }} /></div>
      <div className="grid grid-cols-5 gap-1.5 mt-3">
        {pack.slots.map(({ level, a, status }) => {
          const icon = a?.progress === "completed" ? <CheckCircle2 size={13} className="st-passed" /> : a?.progress === "in_progress" ? <RotateCcw size={12} className="st-warn" /> : status === "running" ? <Loader2 size={12} className="animate-spin text-primary" /> : status === "failed" ? <XCircle size={12} className="st-failed" /> : a ? <Play size={12} /> : null;
          return (
            <button key={level} disabled={!a} onClick={() => onSlot(a, saved?.[level])} title={a?.title || (status === "running" ? "Building…" : status === "failed" ? "Could not be validated" : "Not built yet")} className={`lvl-${level} rounded-lg border px-2 py-1.5 text-left min-w-0 hover:bg-accent disabled:opacity-50 disabled:hover:bg-transparent transition-colors`} data-testid={`pack-slot-${pack.series}-${level}`}>
              <span className="flex items-center gap-1"><span className="lvl-chip rounded-full px-1.5 text-[10px] font-bold">L{level}</span>{icon}</span>
              <span className="hidden sm:block text-[11.5px] truncate mt-1">{a?.title || (status === "running" ? "Building…" : status === "failed" ? "Failed" : "—")}</span>
            </button>
          );
        })}
      </div>
    </article>
  );
}

export default function Challenges() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { catalog, enabled, nameOf, settings } = useSettings();
  const [items, setItems] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [prog, setProg] = useState(null);
  const [picking, setPicking] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [f, setF] = useState({ q: "", tech: "", module: "", diff: "", guide: "", vis: "", kind: "", prog: "", avail: false, concepts: params.get("concept") ? [params.get("concept")] : [] });
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e?.target ? (e.target.type === "checkbox" ? e.target.checked : e.target.value) : e }));
  const L = say(settings.language);
  const practise = usePractise();
  const [savedPacks, setSavedPacks] = useState(offlinePacks);
  const { packs: live } = usePacks();
  const packRows = useMemo(() => {
    const m = {};
    for (const a of items) if (a.series?.startsWith("pack-")) (m[a.series] ||= []).push(a);
    for (const p of live) m[p.series] ||= [];
    return Object.entries(m).map(([series, list]) => {
      const lp = live.find((p) => p.series === series);
      const concept = lp?.concept || conceptOfSeries(series);
      return { series, concept, name: `Topic pack · ${lp?.name || nameOf(concept)}`, date: new Date(parseInt(series.split("-").pop(), 36)).toLocaleDateString(undefined, { day: "numeric", month: "short" }), building: lp?.levels.some((l) => l.status === "pending" || l.status === "running"),
        slots: [1, 2, 3, 4, 5].map((level) => { const lv = lp?.levels.find((l) => l.level === level); return { level, status: lv?.status, a: list.find((a) => a.difficulty === level) || (lv?.id && list.find((a) => a.id === lv.id)) }; }) };
    }).filter((p) => !f.q || p.name.toLowerCase().includes(f.q.toLowerCase())).sort((x, y) => y.series.localeCompare(x.series));
  }, [items, live, f.q, nameOf]);
  const liveDone = live.map((p) => p.levels.filter((l) => l.status === "done").length).join();
  useEffect(() => { if (liveDone) api.get("/assignments").then((a) => setItems(a.data)).catch(() => {}); }, [liveDone]);

  useEffect(() => {
    Promise.all([api.get("/assignments"), api.get("/attempts"), api.get("/progress")]).then(([a, b, p]) => { setItems(a.data); setAttempts(b.data); setProg(p.data); }).catch((e) => toast.error(errMsg(e)));
  }, []);

  const modules = useMemo(() => [...new Set(items.map((a) => a.module))].sort(), [items]);
  const missingOf = (a) => a.required_concepts.filter((c) => !enabled.includes(c));
  const rows = items.filter((a) =>
    (!f.q || (a.title + a.description + a.topic).toLowerCase().includes(f.q.toLowerCase())) &&
    (!f.tech || a.technology === f.tech) && (!f.module || a.module === f.module) && (!f.diff || a.difficulty === +f.diff) &&
    (!f.guide || (f.guide === "guided" ? a.difficulty <= 2 : a.difficulty >= 3)) &&
    (!f.vis || (f.vis === "visual" ? a.visual : !a.visual)) && (!f.kind || a.kind === f.kind) && (!f.prog || a.progress === f.prog) &&
    (!f.avail || !missingOf(a).length) && f.concepts.every((c) => a.required_concepts.includes(c) || a.allowed_concepts.includes(c))
  ).sort((x, y) => x.title.localeCompare(y.title));
  const latest = (a) => attempts.find((t) => t.assignment_id === a.id);
  const last = attempts[0];

  const start = async (a, support) => {
    try {
      const { data } = await api.post("/attempts", { assignment_id: a.id, support });
      nav(`/workspace/${data.id}`);
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="h-full overflow-auto" data-testid="challenges-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        <section className="rounded-2xl border bg-card p-4 sm:p-5 flex flex-col lg:flex-row gap-4 lg:items-center glow">
          <div className="flex-1">
            <h1 className="font-display text-2xl sm:text-3xl">Challenges</h1>
            <p className="text-muted-foreground mt-1" data-testid="challenge-count">{rows.length} of {items.length} assignments · {enabled.length} concepts unlocked</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {last && <button className="h-8 px-3 rounded-lg bg-primary text-primary-foreground font-semibold text-[12.5px] inline-flex items-center gap-1.5" onClick={() => nav(`/workspace/${last.id}`)} data-testid="continue-last-btn"><Play size={13} />Continue “{last.title}”</button>}
              <button className="h-8 px-3 rounded-lg border text-[12.5px] inline-flex items-center gap-1.5 hover:bg-accent" onClick={() => nav("/generate")} data-testid="goto-generate"><Sparkles size={13} />Generate new</button>
              <button className="h-8 px-3 rounded-lg border text-[12.5px] inline-flex items-center gap-1.5 hover:bg-accent" onClick={() => nav("/progress")} data-testid="goto-progress"><Flame size={13} className="text-orange-400" />{prog?.streak || 0}-day streak</button>
            </div>
          </div>
          <Bubble mood={prog?.streak ? "happy" : "idle"} size={56}>
            {L.streak(prog?.streak || 0)}
            {prog?.repeat?.length > 0 && <span className="block text-muted-foreground mt-1">Repeat soon: {prog.repeat.slice(0, 3).map((c) => prog.names[c.id] || c.id).join(", ")}</span>}
          </Bubble>
        </section>

        <div className="sticky top-0 z-10 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 mt-3 bg-background/90 backdrop-blur-md border-b">
          <div className="flex gap-2">
            <div className="relative flex-1 max-w-md">
              <Search size={14} className="absolute left-2.5 top-2.5 text-muted-foreground" />
              <input value={f.q} onChange={set("q")} placeholder="Search assignments…" className={`${SEL} pl-8 w-full`} data-testid="filter-search" />
            </div>
            <button className={`${SEL} md:hidden inline-flex items-center gap-1`} onClick={() => setShowFilters(!showFilters)} data-testid="toggle-filters-btn"><SlidersHorizontal size={13} />Filters</button>
          </div>
          <div className={`${showFilters ? "flex" : "hidden"} md:flex flex-wrap items-center gap-2 mt-2`}>
            <select className={SEL} value={f.tech} onChange={set("tech")} data-testid="filter-tech"><option value="">Technology</option>{Object.entries(TECH).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <select className={SEL} value={f.module} onChange={set("module")} data-testid="filter-module"><option value="">Module</option>{modules.map((m) => <option key={m}>{m}</option>)}</select>
            <ConceptFilter catalog={catalog} value={f.concepts} onChange={set("concepts")} />
            <select className={SEL} value={f.diff} onChange={set("diff")} data-testid="filter-difficulty"><option value="">Level</option>{[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>Level {d}</option>)}</select>
            <select className={SEL} value={f.guide} onChange={set("guide")} data-testid="filter-guidance"><option value="">Guided / independent</option><option value="guided">Guided (L1–2)</option><option value="independent">Independent (L3–5)</option></select>
            <select className={SEL} value={f.vis} onChange={set("vis")} data-testid="filter-visual"><option value="">Visual / logic</option><option value="visual">Visual</option><option value="logic">Logic</option></select>
            <select className={SEL} value={f.kind} onChange={set("kind")} data-testid="filter-kind"><option value="">Size</option><option value="micro">Micro exercise</option><option value="project">Project</option></select>
            <select className={SEL} value={f.prog} onChange={set("prog")} data-testid="filter-progress"><option value="">Status</option>{Object.entries(PROG).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <label className="flex items-center gap-1.5 text-[12px] text-muted-foreground"><input type="checkbox" checked={f.avail} onChange={set("avail")} data-testid="filter-available" />Only my concepts</label>
            {f.concepts.length > 0 && <span className="text-[12px] text-primary">concept: {f.concepts.map(nameOf).join(", ")}</span>}
            {f.concepts.length === 1 && <button className="h-8 px-3 rounded-lg bg-primary text-primary-foreground text-[12px] font-semibold inline-flex items-center gap-1.5" onClick={() => practise(f.concepts[0])} data-testid="practise-topic-btn"><Sparkles size={13} />Practise this topic</button>}
          </div>
        </div>

        {packRows.length > 0 && (
          <section className="mt-6" data-testid="packs-section">
            <div className="flex items-baseline gap-3 flex-wrap mb-3">
              <span className="rounded-full px-2.5 h-6 inline-flex items-center text-[12px] font-bold bg-primary/15 text-primary">Packs</span>
              <h2 className="font-display text-lg">Topic packs</h2>
              <span className="text-muted-foreground text-[12px]">One topic, five steps: from Guided level 1 to an instructions-only professional brief.</span>
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
              {packRows.map((p) => <PackRow key={p.series} pack={p} saved={savedPacks[p.series]} onSaved={() => setSavedPacks(offlinePacks())} onSlot={(a, atId) => (atId ? nav(`/workspace/${atId}`) : setPicking(a))} onOpen={() => practise(p.concept)} />)}
            </div>
          </section>
        )}
        {[1, 2, 3, 4, 5].map((lvl) => {
          const list = rows.filter((a) => a.difficulty === lvl);
          if (!list.length) return null;
          return (
            <section key={lvl} className={`lvl-${lvl} mt-6`} data-testid={`level-section-${lvl}`}>
              <div className="flex items-baseline gap-3 flex-wrap mb-3">
                <span className="lvl-chip rounded-full px-2.5 h-6 inline-flex items-center text-[12px] font-bold">Level {lvl}</span>
                <h2 className="font-display text-lg">{LEVELS[lvl]}</h2>
                <span className="text-muted-foreground text-[12px]">{LEVEL_DESC[lvl]}</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 stagger">
                {list.map((a) => {
                  const miss = missingOf(a);
                  return <Card key={a.id} a={a} locked={miss.length > 0} missing={miss.map(nameOf).join(", ")} last={latest(a)} onStart={() => setPicking(a)} onContinue={() => nav(`/workspace/${latest(a).id}`)} />;
                })}
              </div>
            </section>
          );
        })}
        {!rows.length && <div className="py-16 flex justify-center" data-testid="challenges-empty"><div className="flex flex-col items-center gap-3"><Bubble mood="thinking">No assignments match these filters. Clear some, or let me build one!</Bubble>{f.concepts.length === 1 && <button className="h-9 px-4 rounded-lg bg-primary text-primary-foreground font-semibold inline-flex items-center gap-2" onClick={() => practise(f.concepts[0])} data-testid="practise-empty-btn"><Sparkles size={14} />Make one for “{nameOf(f.concepts[0])}”</button>}</div></div>}
      </div>
      <StartDialog assignment={picking} onClose={() => setPicking(null)} onPick={(s) => { const a = picking; setPicking(null); start(a, s); }} />
    </div>
  );
}
