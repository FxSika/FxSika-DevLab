import axios from "axios";
import JSZip from "jszip";
import { isText } from "./bundler";

const BACKEND = process.env.REACT_APP_BACKEND_URL;
export const api = axios.create({ baseURL: `${BACKEND}/api` });
const raw = axios.create({ baseURL: `${BACKEND}/api`, timeout: 20000 });
export const errMsg = (e) => e?.response?.data?.detail || (!navigator.onLine ? "You are offline – this needs an internet connection." : e?.message) || "Request failed";

// Offline outbox: queued saves are replayed in order when the connection returns.
const OUT = "fx:outbox";
const QUEUE = [/^\/attempts\/[^/]+$/, /^\/attempts\/[^/]+\/complete$/, /^\/settings$/];
const readOut = () => { try { return JSON.parse(localStorage.getItem(OUT) || "[]"); } catch { return []; } };
const writeOut = (q) => { localStorage.setItem(OUT, JSON.stringify(q)); window.dispatchEvent(new Event("fx:outbox")); };
export const pendingCount = () => readOut().length;
const queueable = (c) => ["put", "post"].includes(c.method) && QUEUE.some((r) => r.test(c.url));
const bodyOf = (c) => (typeof c.data === "string" ? JSON.parse(c.data) : c.data || {});
function enqueue(c) {
  const q = readOut();
  const data = bodyOf(c);
  const same = c.method === "put" && q.find((o) => o.method === "put" && o.url === c.url);
  if (same) { Object.assign(same.data, data); same.v += 1; } else q.push({ id: Math.random().toString(36).slice(2), v: 1, method: c.method, url: c.url, data });
  writeOut(q);
  return { data: { __offline: true }, status: 202, statusText: "Queued", headers: {}, config: c };
}
api.interceptors.request.use((c) => {
  if (queueable(c) && (readOut().length || !navigator.onLine)) { c.adapter = async () => enqueue(c); if (navigator.onLine) setTimeout(flushOutbox, 0); }
  return c;
});
api.interceptors.response.use((res) => {
  if (res.config.method === "get" && res.data && typeof res.data === "object") for (const o of readOut()) if (o.method === "put" && o.url === res.config.url) Object.assign(res.data, o.data);
  return res;
}, (err) => (!err.response && err.config && queueable(err.config) ? enqueue(err.config) : Promise.reject(err)));

let flushing = null;
export function flushOutbox() {
  if (flushing) return flushing;
  flushing = (async () => {
    let n = 0;
    for (let q = readOut(), guard = 0; q.length && navigator.onLine && guard < 200; q = readOut(), guard++) {
      const o = q[0];
      try { await raw.request({ method: o.method, url: o.url, data: o.data }); }
      catch (e) { console.warn("[outbox] flush failed", e?.message, e?.response?.status); if (!e.response || e.response.status >= 500) break; }
      const now = readOut();
      const i = now.findIndex((x) => x.id === o.id);
      if (i >= 0 && now[i].v === o.v) now.splice(i, 1);
      writeOut(now);
      n += 1;
    }
    return n;
  })().finally(() => { flushing = null; });
  return flushing;
}

export function download(name, blob) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export async function exportZip(name, files, assets) {
  const zip = new JSZip();
  const root = zip.folder(name);
  for (const [p, c] of Object.entries(files)) if (!p.endsWith(".keep")) root.file(p, c);
  else root.folder(p.replace(/\/?\.keep$/, ""));
  for (const [p, a] of Object.entries(assets || {})) {
    const res = await fetch(BACKEND + a.url);
    root.file(p, await res.blob());
  }
  download(`${name}.zip`, await zip.generateAsync({ type: "blob" }));
}

export async function importZip(file, uploadAsset) {
  const zip = await JSZip.loadAsync(file);
  const entries = Object.values(zip.files).filter((f) => !f.dir && !f.name.startsWith("__MACOSX") && !f.name.split("/").pop().startsWith("."));
  const prefix = (() => {
    const first = entries.map((e) => e.name.split("/"));
    if (first.length && first.every((p) => p.length > 1 && p[0] === first[0][0])) return first[0][0] + "/";
    return "";
  })();
  const files = {};
  const assets = {};
  for (const e of entries) {
    const path = e.name.slice(prefix.length);
    if (isText(path)) files[path] = await e.async("string");
    else {
      const blob = await e.async("blob");
      assets[path] = await uploadAsset(new File([blob], path.split("/").pop()));
    }
  }
  return { files, assets };
}

export async function uploadAsset(file) {
  const fd = new FormData();
  fd.append("file", file);
  const { data } = await api.post("/assets", fd);
  return { url: data.url, type: data.content_type, size: data.size };
}

export async function runJob(path, body, { timeoutMs = 300000 } = {}) {
  const { data } = await api.post(path, body);
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    await new Promise((r) => setTimeout(r, 2500));
    const { data: j } = await api.get(`/jobs/${data.job_id}`);
    if (j.status === "done") return j.result;
    if (j.status === "error") throw new Error(j.error);
  }
  throw new Error("AI job timed out");
}

