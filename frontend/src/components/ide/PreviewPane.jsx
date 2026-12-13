import { useEffect, useMemo, useRef, useState } from "react";
import { Play, RefreshCw, RotateCcw, Monitor, Tablet, Smartphone, Columns2, Maximize, Eye, Image as ImageIcon } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { bundle, newToken, resolvePath } from "@/lib/bundler";

const BACKEND = process.env.REACT_APP_BACKEND_URL;
const VP = { desktop: null, tablet: 768, mobile: 375 };

function Frame({ width, zoom = 1, children }) {
  return (
    <div className={`h-full w-full overflow-auto flex ${width ? "justify-center" : ""}`} style={{ background: "hsl(var(--muted))" }}>
      <div className={width ? "shadow-lg" : ""} style={{ width: width || `${100 / zoom}%`, height: `${100 / zoom}%`, transform: `scale(${zoom})`, transformOrigin: width ? "top center" : "0 0", flexShrink: 0 }}>{children}</div>
    </div>
  );
}

export function LivePreview({ files, assets, page, setPage, nonce, storage, onConsole, onError, onStorage, testid = "live-preview" }) {
  const ref = useRef(null);
  const token = useMemo(() => newToken(), [nonce, page]); // eslint-disable-line react-hooks/exhaustive-deps
  const srcDoc = useMemo(() => bundle(files, assets, { entry: page, mode: "preview", token, storage }), [token]); // eslint-disable-line react-hooks/exhaustive-deps
  const cb = useRef({});
  cb.current = { onConsole, onError, onStorage, setPage, page, files };
  useEffect(() => {
    const h = (e) => {
      if (!ref.current || e.source !== ref.current.contentWindow || e.data?.__fx !== token) return;
      const d = e.data;
      const c = cb.current;
      if (d.type === "console") c.onConsole?.({ level: d.level, text: d.text, page: c.page });
      if (d.type === "error") c.onError?.({ message: d.message, file: d.file, line: d.line, col: d.col, kind: d.kind });
      if (d.type === "storage") c.onStorage?.(d.data);
      if (d.type === "navigate") {
        const p = resolvePath(c.page, d.href);
        if (p && typeof c.files[p] === "string") c.setPage(p);
        else c.onConsole?.({ level: "warn", text: `Link target not found in project: ${d.href}` });
      }
    };
    window.addEventListener("message", h);
    return () => window.removeEventListener("message", h);
  }, [token]);
  return <iframe ref={ref} title="Live preview" data-testid={testid} srcDoc={srcDoc} sandbox="allow-scripts allow-forms allow-modals allow-downloads" className="w-full h-full border-0 bg-white" />;
}

export default function PreviewPane({ assignment, files, assets, nonce, page, setPage, storage, autoRun, setAutoRun, onRun, onReset, onConsole, onError, onStorage }) {
  const hasRef = assignment && assignment.design_mode !== "none";
  const [view, setView] = useState("preview");
  const [vp, setVp] = useState("desktop");
  const [zoom, setZoom] = useState(1);
  const [big, setBig] = useState(false);
  const pages = Object.keys(files).filter((p) => /\.html?$/.test(p));
  const refUrl = assignment ? `${BACKEND}/api/assignments/${assignment.id}/reference?page=${encodeURIComponent(pages.includes(page) ? page : "index.html")}` : "";
  const reference = <iframe title="Reference design" data-testid="reference-frame" src={refUrl} sandbox="allow-scripts allow-forms" className="w-full h-full border-0 bg-white" />;
  const live = <LivePreview files={files} assets={assets} page={page} setPage={setPage} nonce={nonce} storage={storage} onConsole={onConsole} onError={onError} onStorage={onStorage} />;

  return (
    <div className="h-full flex flex-col" data-testid="preview-pane">
      <div className="panel-head normal-case tracking-normal text-[12px]">
        {[["preview", "Preview", Eye], ...(hasRef ? [["reference", "Reference", ImageIcon], ["compare", "Compare", Columns2]] : [])].map(([k, l, I]) => (
          <button key={k} className={`tbtn h-6 ${view === k ? "on" : ""}`} onClick={() => setView(k)} data-testid={`preview-tab-${k}`}><I size={13} />{l}</button>
        ))}
        <div className="w-px h-4 bg-border mx-1" />
        {[["desktop", Monitor], ["tablet", Tablet], ["mobile", Smartphone]].map(([k, I]) => (
          <button key={k} className={`tbtn h-6 px-1.5 ${vp === k ? "on" : ""}`} title={`${k}${VP[k] ? ` ${VP[k]}px` : ""}`} onClick={() => setVp(k)} data-testid={`viewport-${k}`}><I size={13} /></button>
        ))}
        <select value={zoom} onChange={(e) => setZoom(+e.target.value)} className="h-6 bg-transparent border rounded px-1 text-[11px]" data-testid="preview-zoom">
          {[0.5, 0.75, 1, 1.25, 1.5].map((z) => <option key={z} value={z}>{z * 100}%</option>)}
        </select>
        <div className="ml-auto flex items-center gap-0.5">
          {pages.length > 1 && <select value={page} onChange={(e) => setPage(e.target.value)} className="h-6 bg-transparent border rounded px-1 text-[11px] mono" data-testid="preview-page-select">{pages.map((p) => <option key={p}>{p}</option>)}</select>}
          <label className="flex items-center gap-1 text-[11px] text-muted-foreground px-1"><input type="checkbox" checked={autoRun} onChange={(e) => setAutoRun(e.target.checked)} data-testid="auto-run-toggle" />auto</label>
          <button className="tbtn h-6 px-1.5" title="Run" onClick={onRun} data-testid="preview-run-btn"><Play size={13} /></button>
          <button className="tbtn h-6 px-1.5" title="Refresh" onClick={onRun} data-testid="preview-refresh-btn"><RefreshCw size={13} /></button>
          <button className="tbtn h-6 px-1.5" title="Reset preview (clears its storage)" onClick={onReset} data-testid="preview-reset-btn"><RotateCcw size={13} /></button>
          {hasRef && <button className="tbtn h-6 px-1.5" title="Enlarge reference" onClick={() => setBig(true)} data-testid="reference-enlarge-btn"><Maximize size={13} /></button>}
        </div>
      </div>
      <div className="flex-1 min-h-0">
        {view === "preview" && <Frame width={VP[vp]} zoom={zoom}>{live}</Frame>}
        {view === "reference" && <Frame width={VP[vp]} zoom={zoom}>{reference}</Frame>}
        {view === "compare" && (
          <div className="h-full grid grid-cols-2 divide-x">
            <div className="flex flex-col min-w-0"><div className="text-[11px] px-2 py-1 text-muted-foreground border-b">Your code</div><div className="flex-1 min-h-0"><Frame width={VP[vp]} zoom={zoom}>{live}</Frame></div></div>
            <div className="flex flex-col min-w-0"><div className="text-[11px] px-2 py-1 text-muted-foreground border-b">Reference ({assignment.design_mode === "exact" ? "exact recreation" : "inspiration – creative freedom"})</div><div className="flex-1 min-h-0"><Frame width={VP[vp]} zoom={zoom}>{reference}</Frame></div></div>
          </div>
        )}
      </div>
      <Dialog open={big} onOpenChange={setBig}>
        <DialogContent className="max-w-[95vw] w-[95vw] h-[90vh] p-0 flex flex-col gap-0" data-testid="reference-dialog">
          <DialogTitle className="px-4 py-2 text-[13px] border-b">Reference design – interactive demo ({vp})</DialogTitle>
          <div className="flex-1 min-h-0"><Frame width={VP[vp]} zoom={1}>{reference}</Frame></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
