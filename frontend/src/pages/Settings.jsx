import { InstallButton } from "@/components/Offline";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Download, Plus, Sparkles } from "lucide-react";
import { api, download, errMsg } from "@/lib/api";
import { useSettings } from "@/lib/settings";
import { TECH } from "@/components/common";
import { usePractise } from "@/components/Practise";

const STATES = [["not_studied", "Not studied"], ["studying", "Studying"], ["available", "Available"]];
const SRC = { "scrimba-public": ["Scrimba (public syllabus)", "text-primary"], "your-list": ["your curriculum list", "text-muted-foreground"], beyond: ["beyond Scrimba", "st-warn"], custom: ["custom", "text-sky-400"] };
const INP = "h-7 rounded border bg-transparent px-2 text-[12px]";

function Seg({ value, onChange, testid }) {
  return (
    <div className="inline-flex rounded border overflow-hidden" data-testid={testid}>
      {STATES.map(([k, l]) => (
        <button key={k} onClick={() => onChange(k)} className={`px-2 h-6 text-[11px] transition-colors ${value === k ? (k === "available" ? "bg-emerald-600/80 text-white" : k === "studying" ? "bg-amber-500/80 text-black" : "bg-accent text-foreground") : "text-muted-foreground hover:bg-accent/60"}`}>{l}</button>
      ))}
    </div>
  );
}

function Knowledge() {
  const { settings, catalog, update } = useSettings();
  const practise = usePractise();
  const [tech, setTech] = useState("js");
  const [nc, setNc] = useState({ module: "", name: "" });
  const statuses = settings.concepts;
  const groups = useMemo(() => {
    const g = {};
    catalog.filter((c) => c.tech === tech).forEach((c) => (g[c.module] ||= []).push(c));
    return g;
  }, [catalog, tech]);
  const setMany = (ids, v) => update({ concepts: { ...statuses, ...Object.fromEntries(ids.map((i) => [i, v])) } });
  const addCustom = () => {
    if (!nc.module.trim() || !nc.name.trim()) return toast.error("Module and topic name are required");
    const id = `${tech}:custom-${nc.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    if (catalog.some((c) => c.id === id)) return toast.error("Topic already exists");
    const custom = [...(settings.custom_concepts || []), { id, tech, module: nc.module.trim(), name: nc.name.trim(), source: "custom" }];
    update({ custom_concepts: custom, concepts: { ...statuses, [id]: "available" } }).then(() => window.location.reload());
  };
  const counts = Object.values(statuses).reduce((a, v) => ({ ...a, [v]: (a[v] || 0) + 1 }), {});
  return (
    <section data-testid="knowledge-settings">
      <div className="flex items-center gap-2 mb-3">
        {["html", "css", "js"].map((t) => <button key={t} className={`tbtn border ${tech === t ? "on" : ""}`} onClick={() => setTech(t)} data-testid={`knowledge-tech-${t}`}>{TECH[t]}</button>)}
        <span className="text-[12px] text-muted-foreground ml-2" data-testid="knowledge-counts">{counts.available || 0} available · {counts.studying || 0} studying · {counts.not_studied || 0} not studied</span>
      </div>
      <p className="text-[12px] text-muted-foreground mb-4 max-w-3xl">Generated assignments, hints and AI reviews only use concepts marked <b>Available</b> or <b>Studying</b>. Source labels: “Scrimba (public syllabus)” = topic seen on Scrimba’s public Learn JavaScript page; “your curriculum list” = from your own list, not verified against Scrimba; “beyond Scrimba” = professional extension.</p>
      {Object.entries(groups).map(([mod, list]) => (
        <div key={mod} className="mb-4 border rounded" data-testid={`module-${mod}`}>
          <div className="flex flex-wrap items-center gap-2 px-3 min-h-9 py-1 border-b" style={{ background: "hsl(var(--panel-2))" }}>
            <span className="font-semibold text-[12.5px]">{mod}</span>
            <span className={`text-[11px] ${SRC[list[0].source]?.[1]}`}>{SRC[list[0].source]?.[0]}</span>
            <div className="ml-auto flex gap-1">{STATES.map(([k, l]) => <button key={k} className="tbtn h-6" onClick={() => setMany(list.map((c) => c.id), k)} data-testid={`module-set-${k}-${mod}`}>all {l.toLowerCase()}</button>)}</div>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-2">
            {list.map((c) => (
              <div key={c.id} className="flex items-center gap-2 px-3 py-1 border-b border-border/40 text-[12.5px]">
                <span className="flex-1">{c.name}</span>
                <button className="tbtn h-6 px-1.5 text-primary" title="Practise this concept" onClick={() => practise(c.id)} data-testid={`practise-btn-${c.id}`}><Sparkles size={12} /><span className="hidden sm:inline">Practise</span></button>
                <Seg value={statuses[c.id] || "not_studied"} onChange={(v) => setMany([c.id], v)} testid={`concept-${c.id}`} />
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-2 mt-2" data-testid="custom-concept-form">
        <span className="text-[12px] text-muted-foreground">Add missing topic to {TECH[tech]}:</span>
        <input className={INP} placeholder="Module" value={nc.module} onChange={(e) => setNc({ ...nc, module: e.target.value })} data-testid="custom-module-input" />
        <input className={INP} placeholder="Topic name" value={nc.name} onChange={(e) => setNc({ ...nc, name: e.target.value })} data-testid="custom-name-input" />
        <button className="tbtn border" onClick={addCustom} data-testid="custom-add-btn"><Plus size={13} />Add</button>
      </div>
    </section>
  );
}

function Row({ label, children, help }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 py-2 border-b border-border/50">
      <div className="sm:w-64"><div className="text-[12.5px]">{label}</div>{help && <div className="text-[11px] text-muted-foreground">{help}</div>}</div>
      <div>{children}</div>
    </div>
  );
}

function Preferences() {
  const { settings: s, update } = useSettings();
  const num = (k) => (e) => update({ [k]: +e.target.value });
  const chk = (k) => (e) => update({ [k]: e.target.checked });
  const backup = async () => {
    try { const { data } = await api.get("/backup"); download(`fxsika-devlab-backup-${new Date().toISOString().slice(0, 10)}.json`, new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })); }
    catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <section className="max-w-3xl" data-testid="preferences-settings">
      <h3 className="text-[11px] uppercase tracking-wider text-muted-foreground mt-2 mb-1">Editor</h3>
      <Row label="Theme"><select className={INP} value={s.theme} onChange={(e) => update({ theme: e.target.value })} data-testid="setting-theme"><option value="dark">Dark</option><option value="light">Light</option></select></Row>
      <Row label="Font size"><input type="number" min={10} max={28} className={`${INP} w-20`} value={s.font_size} onChange={num("font_size")} data-testid="setting-font-size" /></Row>
      <Row label="Word wrap"><input type="checkbox" checked={s.word_wrap} onChange={chk("word_wrap")} data-testid="setting-word-wrap" /></Row>
      <Row label="Minimap"><input type="checkbox" checked={s.minimap} onChange={chk("minimap")} data-testid="setting-minimap" /></Row>
      <Row label="AI code completion" help="Disabled by design – you write the code. Standard editor autocomplete stays on."><input type="checkbox" checked={false} disabled data-testid="setting-ai-completion" /></Row>
      <Row label="Auto-test delay (ms)" help="Tests run this long after you stop typing"><input type="number" min={300} max={10000} step={100} className={`${INP} w-24`} value={s.auto_test_delay} onChange={num("auto_test_delay")} data-testid="setting-test-delay" /></Row>
      <h3 className="text-[11px] uppercase tracking-wider text-muted-foreground mt-5 mb-1">AI reviewer</h3>
      <Row label="Feedback language"><select className={INP} value={s.language} onChange={(e) => update({ language: e.target.value })} data-testid="setting-language"><option value="en">English</option><option value="nl">Nederlands</option></select></Row>
      <Row label="Automatic AI review" help="After test results change meaningfully"><input type="checkbox" checked={s.ai_auto} onChange={chk("ai_auto")} data-testid="setting-ai-auto" /></Row>
      <Row label="AI review delay (ms)" help="Waits for you to pause; results are cached per code version"><input type="number" min={2000} max={60000} step={500} className={`${INP} w-24`} value={s.ai_delay} onChange={num("ai_delay")} data-testid="setting-ai-delay" /></Row>
      <Row label="Disable all hints" help="For independent and professional practice"><input type="checkbox" checked={s.hints_disabled} onChange={chk("hints_disabled")} data-testid="setting-hints-disabled" /></Row>
      <h3 className="text-[11px] uppercase tracking-wider text-muted-foreground mt-5 mb-1">Data</h3>
      <Row label="Personal data backup" help="Settings, all attempts with source files, generated assignments"><button className="tbtn border" onClick={backup} data-testid="backup-btn"><Download size={13} />Download backup (JSON)</button></Row>
    </section>
  );
}

export default function Settings() {
  const [tab, setTab] = useState("knowledge");
  return (
    <div className="h-full flex flex-col" data-testid="settings-page">
      <header className="px-4 sm:px-6 pt-5 pb-0 border-b">
        <div className="flex items-center gap-3 mb-3"><h1 className="font-display text-2xl">Settings</h1><InstallButton className="ml-auto h-8 px-3 rounded-lg border border-primary/50 text-primary text-[12.5px] font-semibold inline-flex items-center gap-1.5 hover:bg-primary/10">Install app</InstallButton></div>
        <div className="flex gap-1">
          {[["knowledge", "Knowledge"], ["prefs", "Editor, language & AI"]].map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`px-3 h-8 text-[12.5px] border-b-2 ${tab === k ? "border-primary text-foreground" : "border-transparent text-muted-foreground"}`} data-testid={`settings-tab-${k}`}>{l}</button>
          ))}
        </div>
      </header>
      <div className="flex-1 overflow-auto px-4 sm:px-6 py-4">{tab === "knowledge" ? <Knowledge /> : <Preferences />}</div>
    </div>
  );
}
