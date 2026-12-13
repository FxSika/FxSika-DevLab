import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Lock, Play, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { api, errMsg } from "@/lib/api";
import { useSettings } from "@/lib/settings";
import { Level, TECH, Tag } from "@/components/common";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";

const SEL = "h-7 rounded border bg-transparent px-2 text-[12px] text-foreground";
const PROG = { not_started: "Not started", in_progress: "In progress", completed: "Completed" };

function ConceptFilter({ catalog, value, onChange }) {
  const [q, setQ] = useState("");
  const list = catalog.filter((c) => c.name.toLowerCase().includes(q.toLowerCase())).slice(0, 80);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className={SEL} data-testid="filter-concepts">{value.length ? `${value.length} concepts` : "Concepts"}</button>
      </PopoverTrigger>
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

export default function Challenges() {
  const nav = useNavigate();
  const { catalog, enabled, nameOf } = useSettings();
  const [items, setItems] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [f, setF] = useState({ q: "", tech: "", module: "", diff: "", guide: "", vis: "", kind: "", prog: "", avail: false, concepts: [] });
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e?.target ? (e.target.type === "checkbox" ? e.target.checked : e.target.value) : e }));

  useEffect(() => {
    Promise.all([api.get("/assignments"), api.get("/attempts")]).then(([a, b]) => { setItems(a.data); setAttempts(b.data); }).catch((e) => toast.error(errMsg(e)));
  }, []);

  const modules = useMemo(() => [...new Set(items.map((a) => a.module))].sort(), [items]);
  const isLocked = (a) => a.required_concepts.some((c) => !enabled.includes(c));
  const rows = items.filter((a) =>
    (!f.q || (a.title + a.description + a.topic).toLowerCase().includes(f.q.toLowerCase())) &&
    (!f.tech || a.technology === f.tech) && (!f.module || a.module === f.module) && (!f.diff || a.difficulty === +f.diff) &&
    (!f.guide || (f.guide === "guided" ? a.difficulty <= 2 : a.difficulty >= 3)) &&
    (!f.vis || (f.vis === "visual" ? a.visual : !a.visual)) && (!f.kind || a.kind === f.kind) && (!f.prog || a.progress === f.prog) &&
    (!f.avail || !isLocked(a)) && f.concepts.every((c) => a.required_concepts.includes(c) || a.allowed_concepts.includes(c))
  ).sort((x, y) => x.difficulty - y.difficulty || x.title.localeCompare(y.title));

  const start = async (a) => {
    try {
      const { data } = await api.post("/attempts", { assignment_id: a.id });
      nav(`/workspace/${data.id}`);
    } catch (e) { toast.error(errMsg(e)); }
  };
  const latest = (a) => attempts.find((t) => t.assignment_id === a.id);

  return (
    <div className="h-full flex flex-col" data-testid="challenges-page">
      <header className="px-6 pt-5 pb-3 border-b">
        <div className="flex items-baseline gap-3">
          <h1 className="text-lg font-semibold">Challenges</h1>
          <span className="text-muted-foreground text-[12px]" data-testid="challenge-count">{rows.length} of {items.length} assignments</span>
          <div className="flex-1" />
          <button className="tbtn" onClick={() => nav("/generate")} data-testid="goto-generate"><Sparkles size={14} /> Generate new</button>
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <div className="relative">
            <Search size={13} className="absolute left-2 top-2 text-muted-foreground" />
            <input value={f.q} onChange={set("q")} placeholder="Search…" className={`${SEL} pl-7 w-56`} data-testid="filter-search" />
          </div>
          <select className={SEL} value={f.tech} onChange={set("tech")} data-testid="filter-tech"><option value="">Technology</option>{Object.entries(TECH).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <select className={SEL} value={f.module} onChange={set("module")} data-testid="filter-module"><option value="">Module</option>{modules.map((m) => <option key={m}>{m}</option>)}</select>
          <ConceptFilter catalog={catalog} value={f.concepts} onChange={set("concepts")} />
          <select className={SEL} value={f.diff} onChange={set("diff")} data-testid="filter-difficulty"><option value="">Difficulty</option>{[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>Level {d}</option>)}</select>
          <select className={SEL} value={f.guide} onChange={set("guide")} data-testid="filter-guidance"><option value="">Guided / independent</option><option value="guided">Guided (L1–2)</option><option value="independent">Independent (L3–5)</option></select>
          <select className={SEL} value={f.vis} onChange={set("vis")} data-testid="filter-visual"><option value="">Visual / logic</option><option value="visual">Visual</option><option value="logic">Logic</option></select>
          <select className={SEL} value={f.kind} onChange={set("kind")} data-testid="filter-kind"><option value="">Size</option><option value="micro">Micro exercise</option><option value="project">Project</option></select>
          <select className={SEL} value={f.prog} onChange={set("prog")} data-testid="filter-progress"><option value="">Status</option>{Object.entries(PROG).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <label className="flex items-center gap-1.5 text-[12px] text-muted-foreground"><input type="checkbox" checked={f.avail} onChange={set("avail")} data-testid="filter-available" /> Only my available concepts</label>
        </div>
      </header>
      <div className="flex-1 overflow-auto">
        <table className="w-full text-[12.5px]">
          <thead className="sticky top-0 z-10 text-left text-[11px] uppercase tracking-wider text-muted-foreground" style={{ background: "hsl(var(--panel-2))" }}>
            <tr><th className="px-6 py-2 font-medium">Assignment</th><th className="font-medium">Tech</th><th className="font-medium">Module → Topic</th><th className="font-medium">Level</th><th className="font-medium">Time</th><th className="font-medium">Status</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((a) => {
              const locked = isLocked(a);
              const last = latest(a);
              return (
                <tr key={a.id} className="border-b hover:bg-accent/40 transition-colors fade-in" data-testid={`challenge-row-${a.id}`}>
                  <td className="px-6 py-2.5 max-w-[520px]">
                    <div className="flex items-center gap-2 font-medium">
                      {a.title}
                      {a.source === "generated" && <Tag tone="text-primary border-primary/40">generated</Tag>}
                      {a.visual ? <Tag>visual</Tag> : <Tag>logic</Tag>}
                      {locked && <span title={"Needs: " + a.required_concepts.filter((c) => !enabled.includes(c)).map(nameOf).join(", ")} className="st-warn inline-flex items-center gap-1 text-[11px]"><Lock size={11} /> stretch</span>}
                    </div>
                    <div className="text-muted-foreground truncate mt-0.5">{a.description}</div>
                  </td>
                  <td>{TECH[a.technology]}</td>
                  <td className="text-muted-foreground">{a.module} → {a.topic}</td>
                  <td><Level d={a.difficulty} /></td>
                  <td className="mono text-muted-foreground">{a.duration}m</td>
                  <td className={a.progress === "completed" ? "st-passed" : a.progress === "in_progress" ? "st-warn" : "text-muted-foreground"}>{PROG[a.progress]}</td>
                  <td className="pr-6 text-right whitespace-nowrap">
                    {last && <button className="tbtn" onClick={() => nav(`/workspace/${last.id}`)} data-testid={`continue-${a.id}`}><RotateCcw size={13} /> Continue</button>}
                    <button className="tbtn text-primary" onClick={() => start(a)} data-testid={`start-${a.id}`}><Play size={13} /> {last ? "New attempt" : "Start"}</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && <div className="p-10 text-center text-muted-foreground" data-testid="challenges-empty">No assignments match these filters. Try clearing some, or generate a new one.</div>}
      </div>
    </div>
  );
}
