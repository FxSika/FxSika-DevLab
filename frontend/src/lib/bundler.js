import { HARNESS } from "./harness";
import { loopProtect } from "./analysis";

const BACKEND = process.env.REACT_APP_BACKEND_URL;
const CSP = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com data: " + BACKEND + "; img-src data: blob: https:; media-src data: blob: https:; connect-src 'none'; form-action 'none'";

export function resolvePath(fromFile, ref) {
  if (/^(https?:|data:|blob:|mailto:|tel:|#|\/\/)/i.test(ref)) return null;
  const clean = ref.split(/[?#]/)[0];
  const parts = clean.startsWith("/") ? [] : fromFile.split("/").slice(0, -1);
  for (const p of clean.split("/")) {
    if (!p || p === ".") continue;
    if (p === "..") parts.pop();
    else parts.push(p);
  }
  return parts.join("/");
}

export const isText = (p) => /\.(html?|css|js|json|md|txt|svg)$/i.test(p);

function assetUrl(path, files, assets) {
  if (assets[path]) return BACKEND + assets[path].url;
  if (path.endsWith(".svg") && typeof files[path] === "string") return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(files[path]);
  return null;
}

function rewriteCss(css, cssPath, files, assets) {
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, ref) => {
    const p = resolvePath(cssPath, ref);
    const u = p && assetUrl(p, files, assets);
    return u ? `url("${u}")` : m;
  });
}

const esc = (s) => s.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--");

export function bundle(files, assets, { entry = "index.html", mode = "preview", token, storage = {} }) {
  let html = files[entry];
  if (typeof html !== "string") return `<!DOCTYPE html><body style="font-family:sans-serif;color:#888;padding:20px">No ${entry} in this project.</body>`;
  const js = {};
  const pages = {};
  for (const [p, c] of Object.entries(files)) {
    if (p.endsWith(".js")) js[p] = loopProtect(c);
    if (/\.html?$/.test(p)) pages[p] = c;
  }
  html = html.replace(/<script\b(?![^>]*\bsrc\s*=)([^>]*)>([\s\S]*?)<\/script>/gi, (m, attrs, code) => `<script${attrs}>${loopProtect(code)}</script>`);
  html = html.replace(/<link\b[^>]*>/gi, (tag) => {
    const href = (tag.match(/href\s*=\s*["']([^"']+)["']/i) || [])[1];
    if (!href || !/stylesheet/i.test(tag)) return tag;
    const p = resolvePath(entry, href);
    if (p === null) return tag;
    if (typeof files[p] !== "string") return `<script>console.error("CSS file not found: ${href.replace(/"/g, "")} (linked from ${entry})")</script>`;
    return `<style data-fx-file="${p}">${rewriteCss(files[p], p, files, assets).replace(/<\/style/gi, "<\\/style")}</style>`;
  });
  html = html.replace(/<script\b([^>]*)\bsrc\s*=\s*["']([^"']+)["']([^>]*)>\s*<\/script>/gi, (tag, a, src, b) => {
    const p = resolvePath(entry, src);
    if (p === null) return `<script>console.warn("External script blocked in sandbox: ${src.replace(/"/g, "")}")</script>`;
    const call = `__fxRun(${JSON.stringify(p)})`;
    return /\bdefer\b|type\s*=\s*["']module/i.test(a + b) ? `<script>document.addEventListener("DOMContentLoaded",function(){${call}})</script>` : `<script>${call}</script>`;
  });
  html = html.replace(/\b(src|poster)\s*=\s*(["'])([^"']+)\2/gi, (m, attr, q, ref) => {
    const p = resolvePath(entry, ref);
    const u = p && assetUrl(p, files, assets);
    return u ? `${attr}="${u}" data-fx-${attr.toLowerCase()}="${ref}"` : m;
  });
  html = html.replace(/<link\b[^>]*rel=["'](icon|shortcut icon)["'][^>]*>/gi, "");
  const cfg = { token, mode, js, pages, storage };
  const head = `<meta http-equiv="Content-Security-Policy" content="${CSP}"><script>window.__FX_CFG=${esc(JSON.stringify(cfg))};${HARNESS}</script>`;
  if (/<head[^>]*>/i.test(html)) return html.replace(/<head[^>]*>/i, (h) => h + head);
  if (/<html[^>]*>/i.test(html)) return html.replace(/<html[^>]*>/i, (h) => h + "<head>" + head + "</head>");
  return head + html;
}

export const newToken = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
