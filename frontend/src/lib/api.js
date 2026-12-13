import axios from "axios";
import JSZip from "jszip";
import { isText } from "./bundler";

const BACKEND = process.env.REACT_APP_BACKEND_URL;
export const api = axios.create({ baseURL: `${BACKEND}/api` });
export const errMsg = (e) => e?.response?.data?.detail || e?.message || "Request failed";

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
