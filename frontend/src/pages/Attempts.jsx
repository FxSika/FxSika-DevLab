import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { FolderOpen, RotateCcw, EyeOff, FileArchive, Archive, ArchiveRestore, Trash2 } from "lucide-react";
import { api, errMsg, exportZip } from "@/lib/api";
import { Bubble } from "@/components/Mascot";

const ST = { in_progress: ["In progress", "st-warn"], completed: ["Completed", "st-passed"] };

export default function Attempts() {
  const nav = useNavigate();
  const [rows, setRows] = useState([]);
  const [archived, setArchived] = useState(false);
  const load = () => api.get(`/attempts?archived=${archived}`).then((r) => setRows(r.data)).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { load(); }, [archived]); // eslint-disable-line react-hooks/exhaustive-deps

  const fresh = async (r, noHints) => {
    try { const { data } = await api.post("/attempts", { assignment_id: r.assignment_id, no_hints: noHints, support: r.support || "guided" }); nav(`/workspace/${data.id}`); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const zip = async (r) => { const { data } = await api.get(`/attempts/${r.id}`); await exportZip(r.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"), data.files, data.assets); };
  const arch = async (r) => { await api.post(`/attempts/${r.id}/archive?archived=${!archived}`); load(); };
  const del = async (r) => {
    if (!window.confirm(`Permanently delete "${r.title} – ${r.name}"?`)) return;
    await api.delete(`/attempts/${r.id}`);
    if (localStorage.getItem("fx:lastAttempt") === r.id) localStorage.removeItem("fx:lastAttempt");
    load();
  };

  return (
    <div className="h-full flex flex-col" data-testid="attempts-page">
      <header className="px-4 sm:px-6 pt-5 pb-3 border-b flex flex-wrap items-baseline gap-3">
        <h1 className="font-display text-2xl">My Attempts</h1>
        <span className="text-muted-foreground text-[12px]">{rows.length} {archived ? "archived" : "saved"}</span>
        <div className="flex-1" />
        <button className={`tbtn ${archived ? "on" : ""}`} onClick={() => setArchived(!archived)} data-testid="toggle-archived-btn"><Archive size={13} />{archived ? "Showing archived" : "Show archived"}</button>
      </header>
      <div className="flex-1 overflow-auto">
        <table className="w-full min-w-[820px] text-[12.5px]">
          <thead className="sticky top-0 text-left text-[11px] uppercase tracking-wider text-muted-foreground" style={{ background: "hsl(var(--panel-2))" }}>
            <tr><th className="px-6 py-2 font-medium">Assignment</th><th className="font-medium">Attempt</th><th className="font-medium">Status</th><th className="font-medium">Tests</th><th className="font-medium">Hints</th><th className="font-medium">Last saved</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const t = r.results?.tests;
              const [l, c] = ST[r.status] || ST.in_progress;
              return (
                <tr key={r.id} className="border-b hover:bg-accent/40" data-testid={`attempt-row-${r.id}`}>
                  <td className="px-6 py-2 font-medium">{r.title}</td>
                  <td className="text-muted-foreground">{r.name}{r.support && r.support !== "guided" ? ` · ${r.support === "starter" ? "starter code" : "instructions only"}` : ""}{r.no_hints ? " · no hints" : ""}{r.solution_revealed ? " · solution seen" : ""}</td>
                  <td className={c}>{l}</td>
                  <td className="mono">{t ? `${t.filter((x) => x.status === "passed").length}/${t.length}` : "–"}</td>
                  <td className="mono">{r.hints_used || 0}</td>
                  <td className="text-muted-foreground">{new Date(r.updated_at).toLocaleString()}</td>
                  <td className="pr-6 text-right whitespace-nowrap">
                    <button className="tbtn" onClick={() => nav(`/workspace/${r.id}`)} data-testid={`open-attempt-${r.id}`}><FolderOpen size={13} />{r.status === "completed" ? "Reopen" : "Continue"}</button>
                    <button className="tbtn" title="Restart with the same support mode" onClick={() => fresh(r, !!r.no_hints)} data-testid={`restart-attempt-${r.id}`}><RotateCcw size={13} /></button>
                    <button className="tbtn" title="Repeat without hints" onClick={() => fresh(r, true)} data-testid={`repeat-nohints-${r.id}`}><EyeOff size={13} /></button>
                    <button className="tbtn" title="Export ZIP" onClick={() => zip(r)} data-testid={`zip-attempt-${r.id}`}><FileArchive size={13} /></button>
                    <button className="tbtn" title={archived ? "Unarchive" : "Archive"} onClick={() => arch(r)} data-testid={`archive-attempt-${r.id}`}>{archived ? <ArchiveRestore size={13} /> : <Archive size={13} />}</button>
                    <button className="tbtn hover:text-destructive" title="Delete" onClick={() => del(r)} data-testid={`delete-attempt-${r.id}`}><Trash2 size={13} /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && <div className="p-10 flex justify-center" data-testid="attempts-empty"><Bubble mood="idle">No attempts yet. Pick a challenge and start building!</Bubble></div>}
      </div>
    </div>
  );
}
