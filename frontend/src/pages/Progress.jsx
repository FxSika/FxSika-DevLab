import { useEffect, useState } from "react";
import { Flame, CalendarDays, Trophy, FolderGit2, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { useSettings } from "@/lib/settings";
import { Bubble, say, PackCertificate } from "@/components/Mascot";
import { usePractise, conceptOfSeries } from "@/components/Practise";

function Stat({ icon: Icon, label, value, tone, testid }) {
  return (
    <div className="rounded-xl border bg-card p-4 card-hover" data-testid={testid}>
      <div className="flex items-center gap-2 text-muted-foreground text-[12px]"><Icon size={15} className={tone} />{label}</div>
      <div className="font-display text-3xl font-extrabold mt-1">{value}</div>
    </div>
  );
}

function Heat({ heat }) {
  const max = Math.max(1, ...heat.map((d) => d.saves + d.completed * 5));
  return (
    <div className="grid grid-cols-7 gap-1.5 w-fit" data-testid="activity-heatmap">
      {heat.map((d) => {
        const v = (d.saves + d.completed * 5) / max;
        return <div key={d.day} title={`${d.day}: ${d.saves} saves, ${d.completed} completed`} className="w-7 h-7 sm:w-8 sm:h-8 rounded-md border"
          style={{ background: v ? `hsl(var(--primary) / ${0.2 + v * 0.8})` : "hsl(var(--muted))" }} />;
      })}
    </div>
  );
}

export default function Progress() {
  const { settings, nameOf } = useSettings();
  const practise = usePractise();
  const [p, setP] = useState(null);
  const [certs, setCerts] = useState([]);
  useEffect(() => {
    api.get("/progress").then((r) => setP(r.data));
    api.get("/assignments").then((r) => {
      const m = {};
      for (const a of r.data) if (a.series?.startsWith("pack-")) (m[a.series] ||= []).push(a);
      setCerts(Object.entries(m).filter(([, l]) => [1, 2, 3, 4, 5].every((d) => l.some((a) => a.difficulty === d && a.progress === "completed"))).map(([s]) => s));
    });
  }, []);
  const L = say(settings.language);
  if (!p) return <div className="p-8 text-muted-foreground">Loading…</div>;
  const name = (id) => p.names[id] || id;
  return (
    <div className="h-full overflow-auto" data-testid="progress-page">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4 justify-between">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl">Practice streak</h1>
            <p className="text-muted-foreground mt-1">What you practised, and what deserves another round.</p>
          </div>
          <Bubble mood={p.streak ? "party" : "idle"} size={52}>{L.streak(p.streak)}</Bubble>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 stagger">
          <Stat icon={Flame} label="Current streak" value={`${p.streak} d`} tone="text-orange-400" testid="stat-streak" />
          <Stat icon={CalendarDays} label="Active days" value={p.active_days} tone="text-sky-400" testid="stat-active-days" />
          <Stat icon={FolderGit2} label="Attempts" value={p.total_attempts} tone="text-primary" testid="stat-attempts" />
          <Stat icon={Trophy} label="Completed" value={p.completed} tone="st-passed" testid="stat-completed" />
        </div>
        <section className="rounded-xl border bg-card p-4" data-testid="pack-certificates">
          <h2 className="font-display text-base mb-1">Pack certificates</h2>
          {certs.length ? <div className="flex flex-wrap gap-4 mt-3">{certs.map((s) => <PackCertificate key={s} name={nameOf(conceptOfSeries(s))} testid={`certificate-${s}`} />)}</div>
            : <p className="text-muted-foreground text-[12.5px]">Finish all five levels of a topic pack to earn a certificate with Sika.</p>}
        </section>
        <div className="grid lg:grid-cols-[auto_1fr] gap-6">
          <section className="rounded-xl border bg-card p-4">
            <h2 className="font-display text-base mb-3">Last 4 weeks</h2>
            <Heat heat={p.heat} />
          </section>
          <section className="rounded-xl border bg-card p-4" data-testid="repeat-list">
            <h2 className="font-display text-base mb-1">Needs repetition</h2>
            <p className="text-muted-foreground text-[12px] mb-3">Concepts you never completed, needed lots of help with, or haven't touched for a week.</p>
            {!p.repeat.length && <p className="text-muted-foreground">Nothing to repeat right now. Nice!</p>}
            <div className="space-y-1.5">
              {p.repeat.slice(0, 12).map((c) => (
                <div key={c.id} className="flex flex-wrap items-center gap-2 py-1.5 border-b border-border/50" data-testid={`repeat-${c.id}`}>
                  <span className="font-medium">{name(c.id)}</span>
                  {c.reasons.map((r) => <span key={r} className="text-[11px] px-1.5 rounded st-warn bg-amber-500/10">{r}</span>)}
                  <span className="ml-auto flex gap-1">
                    <button className="tbtn text-primary border" onClick={() => practise(c.id)} data-testid={`practise-${c.id}`}><Sparkles size={13} />Practise</button>
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
        <section className="rounded-xl border bg-card p-4" data-testid="practised-list">
          <h2 className="font-display text-base mb-3">Practised concepts</h2>
          {!p.practised.length && <p className="text-muted-foreground">Start an assignment and your concepts appear here.</p>}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {p.practised.map((c) => (
              <div key={c.id} className="rounded-lg border px-3 py-2 cursor-pointer card-hover" onClick={() => practise(c.id)} title="Practise this concept">
                <div className="font-medium truncate">{name(c.id)}</div>
                <div className="text-[11px] text-muted-foreground mono">{c.completed}/{c.attempts} completed · last {c.last.slice(0, 10)}</div>
                <div className="h-1.5 rounded bg-muted mt-1.5 overflow-hidden"><div className="h-full rounded bg-emerald-500" style={{ width: `${(c.completed / c.attempts) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </section>
        {p.untouched.length > 0 && (
          <section className="rounded-xl border bg-card p-4" data-testid="untouched-list">
            <h2 className="font-display text-base mb-2">Enabled but not practised yet</h2>
            <div className="flex flex-wrap gap-1.5">{p.untouched.map((c) => <button key={c} onClick={() => practise(c)} data-testid={`untouched-${c}`} className="h-6 px-2 rounded-full border text-[11.5px] text-muted-foreground hover:text-foreground hover:border-primary">{name(c)}</button>)}</div>
          </section>
        )}
      </div>
    </div>
  );
}
