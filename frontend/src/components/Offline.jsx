import { useEffect, useState } from "react";
import { CloudOff, RefreshCw, Download } from "lucide-react";
import { toast } from "sonner";
import { loader } from "@monaco-editor/react";
import { api, flushOutbox, pendingCount } from "@/lib/api";
import { recommendedSupport } from "@/components/StartDialog";

let deferred = null;
const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const get = (p) => fetch(API + p).then((r) => (r.ok ? r.json() : null)).catch(() => null);
// Fill the offline cache with the library and your most recent attempts.
export async function warmCache() {
  if (!navigator.serviceWorker?.controller || !navigator.onLine) return;
  const [, attempts] = await Promise.all([get("/assignments"), get("/attempts"), get("/attempts?archived=false"), get("/settings"), get("/concepts"), get("/progress")]);
  const urls = performance.getEntriesByType("resource").map((e) => e.name).filter((u) => /\/static\/|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u) && !u.includes("hot-update"));
  await Promise.all([fetch("/"), ...urls.map((u) => fetch(u, { mode: u.startsWith(location.origin) ? "same-origin" : "cors" }).catch(() => fetch(u, { mode: "no-cors" })).catch(() => null))]);
  const recent = (attempts || []).slice(0, 12);
  await Promise.all(recent.flatMap((a) => [get(`/attempts/${a.id}`), get(`/assignments/${a.assignment_id}`)]));
}
const PKEY = "fx:offlinePacks";
export const offlinePacks = () => { try { return JSON.parse(localStorage.getItem(PKEY) || "{}"); } catch { return {}; } };

// Mount a hidden editor once so Monaco and its language workers are fetched (and cached) while online.
const warmEditor = () => loader.init().then((m) => new Promise((done) => {
  const el = Object.assign(document.createElement("div"), { style: "position:fixed;left:-9999px;width:400px;height:200px" });
  document.body.appendChild(el);
  const models = [["<p>hi</p>", "html"], ["p{color:red}", "css"], ["let a = 1", "javascript"]].map(([v, l]) => m.editor.createModel(v, l));
  const ed = m.editor.create(el, { model: models[0] });
  models.forEach((md, i) => setTimeout(() => ed.setModel(md), i * 1200));
  setTimeout(() => { ed.dispose(); models.forEach((md) => md.dispose()); el.remove(); done(); }, 5000);
})).catch(() => {});

// Prepare every level of a pack: one attempt per level, plus its files, brief and reference cached.
export async function savePackOffline(series, slots, onStep) {
  if (!navigator.serviceWorker?.controller) throw new Error("Offline support is still starting – reload the app once and try again.");
  const { data: attempts } = await api.get("/attempts?archived=false");
  const map = { ...(offlinePacks()[series] || {}) };
  for (const { level, a } of slots) {
    if (!a) continue;
    let at = attempts.find((t) => t.assignment_id === a.id);
    if (!at) at = (await api.post("/attempts", { assignment_id: a.id, support: recommendedSupport(level) })).data;
    map[level] = at.id;
    const urls = [`/attempts/${at.id}`, `/assignments/${a.id}`, `/assignments/${a.id}/reference?page=index.html`];
    const res = await Promise.all(urls.map((u) => fetch(API + u).then((r) => r.ok).catch(() => false)));
    if (res.includes(false)) throw new Error(`Level ${level} could not be downloaded – check your connection.`);
    onStep?.(level);
  }
  await Promise.all([get("/attempts"), get("/attempts?archived=false"), get("/assignments"), get("/progress"), get("/settings"), get("/concepts"), warmEditor()]);
  localStorage.setItem(PKEY, JSON.stringify({ ...offlinePacks(), [series]: map }));
  return map;
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("controllerchange", () => warmCache());
  setTimeout(warmCache, 8000);
}
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; window.dispatchEvent(new Event("fx:installable")); });

function useOnline() {
  const [online, setOnline] = useState(navigator.onLine);
  const [pending, setPending] = useState(pendingCount());
  useEffect(() => {
    const sync = async () => { const n = await flushOutbox(); if (n) { toast.success(`Back online – synced ${n} offline change${n > 1 ? "s" : ""}`); warmCache(); } };
    const on = () => { setOnline(true); sync(); };
    const off = () => setOnline(false);
    const q = () => setPending(pendingCount());
    window.addEventListener("online", on); window.addEventListener("offline", off); window.addEventListener("fx:outbox", q);
    sync();
    const t = setInterval(() => pendingCount() && sync(), 20000);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); window.removeEventListener("fx:outbox", q); clearInterval(t); };
  }, []);
  return { online, pending };
}

export function OfflineBadge({ mobile }) {
  const { online, pending } = useOnline();
  if (online && !pending) return null;
  const label = online ? `Syncing ${pending}…` : pending ? `Offline · ${pending} to sync` : "Offline";
  const Icon = online ? RefreshCw : CloudOff;
  const tip = online ? "Sending your offline changes" : "No internet – you can keep working on opened assignments; changes sync automatically.";
  if (mobile) return <div className="md:hidden fixed left-3 bottom-[4.25rem] z-40 h-8 px-3 rounded-full border bg-card shadow-lg inline-flex items-center gap-1.5 text-[11.5px] font-semibold st-warn" title={tip} data-testid="offline-badge-mobile"><Icon size={13} className={online ? "animate-spin" : ""} />{label}</div>;
  return (
    <div className="relative w-10 h-10 grid place-items-center rounded-lg st-warn bg-amber-400/10" title={`${label}. ${tip}`} data-testid="offline-badge">
      <Icon size={18} className={online ? "animate-spin" : ""} />
      {pending > 0 && <span className="absolute -bottom-0.5 -right-0.5 rounded-full bg-amber-400 text-black text-[9px] font-bold px-1 leading-[14px]">{pending}</span>}
    </div>
  );
}

export function InstallButton({ className = "", children }) {
  const [can, setCan] = useState(!!deferred);
  useEffect(() => { const h = () => setCan(true); window.addEventListener("fx:installable", h); return () => window.removeEventListener("fx:installable", h); }, []);
  if (!can) return null;
  const install = async () => { deferred.prompt(); const { outcome } = await deferred.userChoice; if (outcome === "accepted") { deferred = null; setCan(false); } };
  return <button className={className} onClick={install} title="Install FxSika DevLab as an app" data-testid="install-app-btn"><Download size={16} />{children}</button>;
}
