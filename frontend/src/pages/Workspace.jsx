import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ChevronLeft, CheckCheck, Play, FileArchive, RotateCcw, PanelLeft, PanelRight, PanelBottom, Maximize2, Minimize2, Expand, Loader2, Check, Circle, AlertTriangle, CloudOff, LayoutTemplate, BookOpen, FolderTree, Code2, Eye, FlaskConical } from "lucide-react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { api, errMsg, download, exportZip, importZip, uploadAsset, runJob, pendingCount } from "@/lib/api";
import { isText } from "@/lib/bundler";
import { hashFiles, syntaxCheck } from "@/lib/analysis";
import { runTests, summarize } from "@/lib/runner";
import { useSettings } from "@/lib/settings";
import FileExplorer from "@/components/ide/FileExplorer";
import EditorArea from "@/components/ide/EditorArea";
import PreviewPane from "@/components/ide/PreviewPane";
import BottomPanel from "@/components/ide/BottomPanel";
import BriefPanel from "@/components/ide/BriefPanel";
import SolutionDialog from "@/components/ide/SolutionDialog";
import Mascot, { Celebration } from "@/components/Mascot";
import { conceptOfSeries } from "@/components/Practise";
import { SUPPORT } from "@/components/StartDialog";
import { useIsMobile } from "@/lib/useIsMobile";

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const SAVE = { saved: [Check, "Saved", "st-passed"], dirty: [Circle, "Unsaved", "st-warn"], saving: [Loader2, "Saving…", "text-muted-foreground"], error: [AlertTriangle, "Save failed – retrying", "st-failed"], offline: [CloudOff, "Saved offline", "st-warn"] };

function useLatest(v) { const r = useRef(v); r.current = v; return r; }

export default function Workspace() {
  const { attemptId } = useParams();
  const nav = useNavigate();
  const { settings, update, nameOf } = useSettings();
  const [celebrate, setCelebrate] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [asg, setAsg] = useState(null);
  const [files, setFiles] = useState({});
  const [assets, setAssets] = useState({});
  const [tabs, setTabs] = useState([]);
  const [active, setActive] = useState(null);
  const [save, setSave] = useState("saved");
  const [logs, setLogs] = useState([]);
  const [runtime, setRuntime] = useState([]);
  const [results, setResults] = useState({});
  const [ai, setAi] = useState({ items: [], loading: false, error: null });
  const [nonce, setNonce] = useState(0);
  const [page, setPage] = useState("index.html");
  const [storage, setStorage] = useState({});
  const [autoRun, setAutoRun] = useState(true);
  const [bottomTab, setBottomTab] = useState("tests");
  const [shownHints, setShownHints] = useState(0);
  const [designOk, setDesignOk] = useState(false);
  const [solution, setSolution] = useState(null);
  const [maxed, setMaxed] = useState(null);
  const mobile = useIsMobile();
  const [mTab, setMTab] = useState("brief");
  const monacoRef = useRef(null);
  const hRef = useRef(); const vRef = useRef(); const leftRef = useRef(); const rightRef = useRef(); const bottomRef = useRef();
  const prevLayout = useRef(null);
  const loaded = useRef(false);
  const edited = useRef(false);
  const lastSig = useRef(null);

  const hash = useMemo(() => hashFiles({ ...files, "\u0000assets": Object.keys(assets).sort().join("|") }), [files, assets]);
  const hashRef = useLatest(hash);
  const filesRef = useLatest(files);
  const assetsRef = useLatest(assets);
  const resultsRef = useLatest(results);

  useEffect(() => {
    loaded.current = false;
    (async () => {
      try {
        const { data: at } = await api.get(`/attempts/${attemptId}`);
        const { data: a } = await api.get(`/assignments/${at.assignment_id}`);
        setAttempt(at); setAsg(a); setFiles(at.files); setAssets(at.assets || {});
        const open = ["index.html", "index.css", "index.js"].filter((p) => p in at.files);
        setTabs(open); setActive(open.includes("index.js") ? "index.js" : open[0] || Object.keys(at.files)[0]);
        setAi({ items: [...(at.ai_feedback || [])].reverse(), loading: false, error: null });
        setShownHints(Math.min(at.hints_used || 0, 4));
        setStorage(JSON.parse(sessionStorage.getItem(`fx:store:${attemptId}`) || "{}"));
        if (at.results) setResults({ ...at.results, summary: summarize(at.results.tests, a.requirements) });
        localStorage.setItem("fx:lastAttempt", attemptId);
        setTimeout(() => { loaded.current = true; }, 0);
      } catch (e) {
        toast.error(errMsg(e));
        if (e?.response?.status === 404) { localStorage.removeItem("fx:lastAttempt"); nav("/challenges"); }
      }
    })();
  }, [attemptId, nav]);

  const saveChain = useRef(Promise.resolve());
  const editVer = useRef(0);
  const savedVer = useRef(0);
  const doSave = useCallback(() => {
    const id = attemptId;
    const ver = editVer.current;
    const snapshot = { files: filesRef.current, assets: assetsRef.current };
    saveChain.current = saveChain.current.then(async () => {
      if (ver === savedVer.current) return;
      setSave("saving");
      try {
        const { data } = await api.put(`/attempts/${id}`, snapshot);
        savedVer.current = ver;
        setSave(ver !== editVer.current ? "dirty" : data?.__offline ? "offline" : "saved");
      } catch (e) { setSave("error"); toast.error("Save failed: " + errMsg(e)); }
    });
    return saveChain.current;
  }, [attemptId, filesRef, assetsRef]);

  useEffect(() => {
    if (!loaded.current) return;
    editVer.current += 1;
    setSave("dirty");
    const t = setTimeout(doSave, 1000);
    return () => clearTimeout(t);
  }, [files, assets, doSave]);

  useEffect(() => () => { if (editVer.current !== savedVer.current) doSave(); }, [doSave]);

  useEffect(() => {
    const synced = () => { if (save === "offline" && !pendingCount()) setSave("saved"); };
    window.addEventListener("fx:outbox", synced);
    const h = (e) => { if (save !== "saved" && save !== "offline") { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", h);
    return () => { window.removeEventListener("beforeunload", h); window.removeEventListener("fx:outbox", synced); };
  }, [save]);

  const runPreview = useCallback(() => { setLogs([]); setRuntime([]); setNonce((n) => n + 1); }, []);
  useEffect(() => {
    if (!asg || !autoRun) return;
    const t = setTimeout(runPreview, 600);
    return () => clearTimeout(t);
  }, [hash, asg, autoRun, runPreview]);

  const runChecks = useCallback(async () => {
    if (!asg) return;
    const h = hashRef.current;
    setResults((r) => ({ ...r, running: true }));
    const tests = await runTests(filesRef.current, assetsRef.current, asg.tests);
    if (h !== hashRef.current) { setResults((r) => ({ ...r, running: false })); return; }
    const res = { hash: h, tests, at: Date.now() };
    setResults({ ...res, summary: summarize(tests, asg.requirements) });
    api.put(`/attempts/${attemptId}`, { results: res }).catch(() => {});
  }, [asg, attemptId, hashRef, filesRef, assetsRef]);

  useEffect(() => {
    if (!asg) return;
    const t = setTimeout(runChecks, settings.auto_test_delay || 800);
    return () => clearTimeout(t);
  }, [hash, asg, runChecks, settings.auto_test_delay]);

  const problems = useMemo(() => {
    const seen = new Set();
    return [...syntaxCheck(files), ...runtime].filter((p) => { const k = p.message + p.file + p.line; if (seen.has(k)) return false; seen.add(k); return true; });
  }, [files, runtime]);

  const offlineHelp = useCallback((h, r) => {
    const hintsOff = settings.hints_disabled || attempt?.no_hints;
    const failing = (r.hash === h && r.tests ? r.tests : []).filter((t) => t.status !== "passed");
    const lines = ["**You're offline, so Sika is using the built-in step-by-step guidance.** AI feedback returns when you're back online.", ""];
    if (problems.length) lines.push(`**Fix this first:** ${problems[0].message}${problems[0].file ? ` (${problems[0].file}${problems[0].line ? ` line ${problems[0].line}` : ""})` : ""}`, "");
    if (!r.tests || r.hash !== h) lines.push("Run the tests (Tests tab) to see which requirement to work on next.");
    else if (!failing.length) lines.push("All tests pass – review the requirements checklist and mark the assignment complete.");
    else {
      lines.push("**Next steps, in order:**");
      failing.slice(0, 4).forEach((t, i) => {
        const masked = t.hidden;
        lines.push(`${i + 1}. ${masked ? "A hidden test checks an extra scenario – try unusual inputs." : t.name}${!masked && t.message ? ` – ${t.message}` : ""}${!masked && t.hint && !hintsOff ? `\n   *Hint:* ${t.hint}` : ""}`);
      });
    }
    const hints = asg?.hints || [];
    if (!hintsOff && shownHints < Math.min(4, hints.length)) {
      const n = shownHints + 1;
      lines.push("", `**Built-in hint ${n}/4** (also added to the Brief):`, hints[n - 1].includes("\n") ? "```\n" + hints[n - 1] + "\n```" : hints[n - 1]);
      setShownHints(n);
      api.put(`/attempts/${attemptId}`, { hints_used: Math.max(n, attempt?.hints_used || 0) }).catch(() => {});
    } else if (hintsOff) lines.push("", "Hints are disabled for this attempt.");
    return { mode: "offline_guide", code_hash: h, created_at: new Date().toISOString(), offline: true, text: lines.join("\n") };
  }, [settings.hints_disabled, attempt, problems, asg, shownHints, attemptId]);

  const requestAI = useCallback(async (mode, { question, hintLevel, auto } = {}) => {
    const h = hashRef.current;
    const r = resultsRef.current;
    if (!navigator.onLine) {
      if (!auto) { setBottomTab("ai"); setAi((s) => ({ items: [offlineHelp(h, r), ...s.items], loading: false, error: null })); }
      return;
    }
    setAi((s) => ({ ...s, loading: true, error: null }));
    if (!auto) setBottomTab("ai");
    try {
      const data = await runJob("/ai/review", {
        attempt_id: attemptId, mode, hint_level: hintLevel || 1, code_hash: h, files: filesRef.current, question,
        results: r.hash === h && r.tests ? { tests: r.tests } : null, errors: problems.slice(0, 10),
      }, { timeoutMs: 180000 });
      if (auto && h !== hashRef.current) { setAi((s) => ({ ...s, loading: false })); return; }
      setAi((s) => ({ items: [data, ...s.items], loading: false, error: null }));
    } catch (e) {
      if (!e.response && !auto) setAi((s) => ({ items: [offlineHelp(h, r), ...s.items], loading: false, error: null }));
      else setAi((s) => ({ ...s, loading: false, error: errMsg(e) }));
    }
  }, [attemptId, hashRef, resultsRef, filesRef, problems, offlineHelp]);

  useEffect(() => {
    if (!settings.ai_auto || !results.tests || !edited.current || results.hash !== hash) return;
    const sig = results.tests.map((t) => t.status[0]).join("") + problems.length;
    if (sig === lastSig.current) return;
    const t = setTimeout(() => { lastSig.current = sig; requestAI("review", { auto: true }); }, settings.ai_delay || 5000);
    return () => clearTimeout(t);
  }, [results, hash, problems.length, settings.ai_auto, settings.ai_delay, requestAI]);

  const open = (p) => { setTabs((t) => (t.includes(p) ? t : [...t, p])); setActive(p); };
  const closeTab = (p) => { setTabs((t) => { const n = t.filter((x) => x !== p); if (active === p) setActive(n[n.length - 1] || null); return n; }); };
  const disposeModel = (p) => { const m = monacoRef.current?.editor.getModels().find((x) => x.uri.path.replace(/^\//, "") === p); m?.dispose(); };
  const onChange = (p, v) => { edited.current = true; setFiles((f) => ({ ...f, [p]: v })); };

  const create = (path, folder) => {
    if (!path || path.includes("..")) return toast.error("Invalid name");
    if (folder) return setFiles((f) => ({ ...f, [`${path}/.keep`]: "" }));
    if (path in files || path in assets) return toast.error(`${path} already exists`);
    const tpl = /\.html?$/.test(path) ? `<!DOCTYPE html>\n<html lang="en">\n<head>\n    <meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n    <title>${path}</title>\n    <link rel="stylesheet" href="index.css">\n</head>\n<body>\n\n</body>\n</html>\n` : "";
    setFiles((f) => ({ ...f, [path]: tpl }));
    open(path);
  };
  const moveKeys = (obj, from, to, isDir) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [isDir ? (k.startsWith(from + "/") ? to + k.slice(from.length) : k) : k === from ? to : k, v]));
  const rename = (from, to, isDir) => {
    if (from === to) return;
    if (!isDir && (to in files || to in assets)) return toast.error(`${to} already exists`);
    Object.keys(files).filter((k) => k === from || k.startsWith(from + "/")).forEach(disposeModel);
    setFiles((f) => moveKeys(f, from, to, isDir));
    setAssets((a) => moveKeys(a, from, to, isDir));
    const map = (p) => (p === from ? to : isDir && p.startsWith(from + "/") ? to + p.slice(from.length) : p);
    setTabs((t) => t.map(map)); setActive((a) => a && map(a));
  };
  const remove = (path, isDir) => {
    const hit = (k) => k === path || (isDir && k.startsWith(path + "/"));
    Object.keys(files).filter(hit).forEach(disposeModel);
    setFiles((f) => Object.fromEntries(Object.entries(f).filter(([k]) => !hit(k))));
    setAssets((a) => Object.fromEntries(Object.entries(a).filter(([k]) => !hit(k))));
    setTabs((t) => t.filter((k) => !hit(k))); setActive((a) => (a && hit(a) ? null : a));
  };
  const downloadFile = async (p) => {
    if (p in files) return download(p.split("/").pop(), new Blob([files[p]], { type: "text/plain" }));
    const res = await fetch(process.env.REACT_APP_BACKEND_URL + assets[p].url);
    download(p.split("/").pop(), await res.blob());
  };
  const upload = async (list) => {
    for (const file of list) {
      const path = `assets/${file.name}`;
      try {
        if (isText(file.name)) { const txt = await file.text(); setFiles((f) => ({ ...f, [path]: txt })); }
        else { const a = await uploadAsset(file); setAssets((s) => ({ ...s, [path]: a })); }
        toast.success(`Uploaded ${path}`);
      } catch (e) { toast.error(`${file.name}: ${errMsg(e)}`); }
    }
  };
  const importProject = async (zip) => {
    if (!window.confirm("Import this ZIP into the current project? Files with the same path are replaced.")) return;
    try {
      const r = await importZip(zip, uploadAsset);
      Object.keys(r.files).forEach(disposeModel);
      setFiles((f) => ({ ...f, ...r.files })); setAssets((a) => ({ ...a, ...r.assets }));
      toast.success(`Imported ${Object.keys(r.files).length + Object.keys(r.assets).length} files`);
    } catch (e) { toast.error("Import failed: " + errMsg(e)); }
  };

  const complete = async () => {
    try {
      await api.post(`/attempts/${attemptId}/complete`, { results: { hash: results.hash, tests: results.tests, at: results.at }, design_confirmed: designOk });
      setAttempt((a) => ({ ...a, status: "completed" }));
      toast.success(navigator.onLine ? "Assignment completed" : "Assignment completed – it syncs when you are back online");
      if (asg.series?.startsWith("pack-")) {
        const { data: all } = await api.get("/assignments").catch(() => ({ data: [] }));
        const pack = all.filter((x) => x.series === asg.series);
        if ([1, 2, 3, 4, 5].every((d) => pack.some((x) => x.difficulty === d && (x.id === asg.id || x.progress === "completed")))) setCelebrate(nameOf(conceptOfSeries(asg.series)));
      }
    } catch (e) { toast.error(errMsg(e)); }
  };
  const reveal = async () => {
    try { const { data } = await api.post(`/attempts/${attemptId}/reveal`); setSolution(data.files); setAttempt((a) => ({ ...a, solution_revealed: true })); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const restart = async () => {
    if (!window.confirm(`Start a fresh attempt with the same support mode (${SUPPORT[attempt.support]?.label || "Guided"})? This attempt stays saved in My Attempts.`)) return;
    const { data } = await api.post("/attempts", { assignment_id: asg.id, support: attempt.support || "guided", no_hints: !!attempt.no_hints });
    nav(`/workspace/${data.id}`);
  };
  const toggle = (ref) => { const p = ref.current; if (!p) return; p.isCollapsed() ? p.expand() : p.collapse(); };
  const maximize = (which) => {
    if (maxed) {
      if (prevLayout.current) { hRef.current?.setLayout(prevLayout.current.h); vRef.current?.setLayout(prevLayout.current.v); }
      setMaxed(null);
      if (maxed === which) return;
    }
    if (!hRef.current || !vRef.current) return;
    prevLayout.current = { h: hRef.current.getLayout(), v: vRef.current.getLayout() };
    if (which === "editor") { hRef.current.setLayout([0, 100, 0]); vRef.current.setLayout([100, 0]); }
    if (which === "preview") hRef.current.setLayout([0, 0, 100]);
    if (which === "bottom") { hRef.current.setLayout([0, 100, 0]); vRef.current.setLayout([0, 100]); }
    setMaxed(which);
  };
  const resetLayout = () => { hRef.current?.setLayout([22, 46, 32]); vRef.current?.setLayout([64, 36]); setMaxed(null); };
  const jump = (p) => {
    if (!p.file || !(p.file in files)) return;
    open(p.file);
    setTimeout(() => { const ed = monacoRef.current?.editor.getEditors()[0]; if (ed && p.line) { ed.revealLineInCenter(p.line); ed.setPosition({ lineNumber: p.line, column: p.col || 1 }); ed.focus(); } }, 80);
  };

  if (!asg || !attempt) return <div className="h-full grid place-items-center" data-testid="workspace-loading"><Mascot mood="thinking" size={60} bounce /></div>;
  const [SI, SL, SC] = SAVE[save];
  const stale = results.hash && results.hash !== hash;

  const briefEl = <BriefPanel a={asg} attempt={attempt} results={{ ...results, stale }} shownHints={shownHints} setShownHints={(n) => { setShownHints(n); api.put(`/attempts/${attemptId}`, { hints_used: Math.max(n, attempt.hints_used || 0) }).catch(() => {}); }}
    onAIHint={(lvl) => requestAI("hint", { hintLevel: lvl })} onReveal={reveal} onComplete={complete} designOk={designOk} setDesignOk={setDesignOk} />;
  const explorerEl = <FileExplorer files={files} assets={assets} active={active} onOpen={(p) => { open(p); if (mobile) setMTab("code"); }} onCreate={create} onRename={rename} onDelete={remove} onDownload={downloadFile} onUpload={upload} onImport={importProject} />;
  const editorEl = <EditorArea files={files} assets={assets} tabs={tabs} active={active} setActive={setActive} closeTab={closeTab} onChange={onChange} settings={settings}
    onFontSize={(d) => update({ font_size: Math.max(10, Math.min(28, settings.font_size + d)) })} onSave={doSave} onDownload={downloadFile} runtimeErrors={problems} monacoRef={monacoRef}
    onFullscreen={() => (document.fullscreenElement ? document.exitFullscreen() : document.getElementById("ws-root").requestFullscreen())} />;
  const bottomEl = <BottomPanel tab={bottomTab} setTab={setBottomTab} logs={logs} clearLogs={() => setLogs([])} problems={problems} onJump={(p) => { jump(p); if (mobile) setMTab("code"); }} results={results} requirements={asg.requirements}
    currentHash={hash} onCheck={runChecks} ai={ai} onAI={(m, q) => requestAI(m, { question: q })} aiAuto={settings.ai_auto} setAiAuto={(v) => update({ ai_auto: v })} />;
  const previewEl = <PreviewPane assignment={asg} files={files} assets={assets} nonce={nonce} page={page} setPage={(p) => { setPage(p); runPreview(); }} storage={storage} autoRun={autoRun} setAutoRun={setAutoRun}
    onRun={runPreview} onReset={() => { setStorage({}); sessionStorage.removeItem(`fx:store:${attemptId}`); setPage("index.html"); runPreview(); }}
    onConsole={(l) => setLogs((s) => [...s.slice(-499), l])} onError={(e) => { setRuntime((s) => [...s.slice(-49), e]); setLogs((s) => [...s.slice(-499), { level: "error", text: `${e.message}${e.file ? `  (${e.file}${e.line ? ":" + e.line : ""})` : ""}` }]); }}
    onStorage={(d) => { setStorage(d); sessionStorage.setItem(`fx:store:${attemptId}`, JSON.stringify(d)); }} />;
  const sum = results.summary && !stale ? results.summary : null;
  const checkBtn = (
    <button className={`tbtn ${sum ? (sum.failed ? "" : "st-passed") : "text-primary"}`} onClick={() => { setBottomTab("tests"); if (mobile) setMTab("tests"); runChecks(); }} data-testid="toolbar-check-btn">
      {results.running ? <Loader2 size={13} className="animate-spin" /> : <CheckCheck size={13} />}<span className={mobile ? "hidden" : ""}>Check solution</span>{sum ? ` ${sum.passed}/${sum.total}` : ""}
    </button>
  );

  if (mobile) {
    const MT = [["brief", "Brief", BookOpen], ["files", "Files", FolderTree], ["code", "Code", Code2], ["preview", "Preview", Eye], ["tests", "Tests & AI", FlaskConical]];
    return (
      <div id="ws-root" className="h-full flex flex-col bg-background" data-testid="workspace">
        <div className="flex items-center gap-1 h-11 px-1.5 border-b" style={{ background: "hsl(var(--panel-2))" }}>
          <button className="tbtn" onClick={() => nav("/challenges")} data-testid="ws-back-btn"><ChevronLeft size={16} /></button>
          <Mascot mood={sum ? (sum.failed ? (sum.passed ? "idle" : "sad") : "party") : "idle"} size={26} />
          <span className="font-display font-semibold text-[13.5px] truncate flex-1">{asg.title}</span>
          <span className={SC} title={SL} data-testid="save-indicator"><SI size={13} className={save === "saving" ? "animate-spin" : ""} /></span>
          {checkBtn}
          <button className="tbtn px-1.5" onClick={() => exportZip(slugify(asg.title), files, assets)} data-testid="export-zip-btn"><FileArchive size={15} /></button>
        </div>
        <div className="flex border-b overflow-x-auto" data-testid="mobile-ws-tabs">
          {MT.map(([k, l, I]) => (
            <button key={k} onClick={() => setMTab(k)} data-testid={`mtab-${k}`} className={`flex-1 min-w-[64px] h-10 inline-flex flex-col items-center justify-center text-[10.5px] border-b-2 ${mTab === k ? "border-primary text-foreground" : "border-transparent text-muted-foreground"}`}>
              <I size={15} />{l}
            </button>
          ))}
        </div>
        <div className="flex-1 min-h-0">
          {mTab === "brief" && briefEl}
          {mTab === "files" && explorerEl}
          {mTab === "code" && editorEl}
          {mTab === "preview" && previewEl}
          {mTab === "tests" && bottomEl}
        </div>
        {celebrate && <Celebration name={celebrate} onClose={() => setCelebrate(null)} />}
        <SolutionDialog open={!!solution} onOpenChange={(o) => !o && setSolution(null)} solution={solution} files={files} theme={settings.theme}
          onApply={(p, c) => { if (window.confirm(`Replace your ${p} with the solution version?`)) { setFiles((f) => ({ ...f, [p]: c })); toast.success(`Applied ${p}`); } }} />
      </div>
    );
  }

  return (
    <div id="ws-root" className="h-full flex flex-col bg-background" data-testid="workspace">
      <div className="flex items-center gap-1 h-10 px-2 border-b" style={{ background: "hsl(var(--panel-2))" }}>
        <button className="tbtn" onClick={() => nav("/challenges")} data-testid="ws-back-btn"><ChevronLeft size={14} /></button>
        <Mascot mood={sum ? (sum.failed ? (sum.passed ? "idle" : "sad") : "party") : "idle"} size={26} bounce={!!sum && !sum.failed} />
        <span className="font-display font-semibold text-[14px] truncate max-w-[300px]">{asg.title}</span>
        <span className="text-muted-foreground text-[12px]">· {attempt.name}{attempt.support ? ` · ${SUPPORT[attempt.support]?.label}` : ""}</span>
        <span className={`flex items-center gap-1 text-[11px] ml-2 ${SC}`} data-testid="save-indicator"><SI size={12} className={save === "saving" ? "animate-spin" : ""} />{SL}</span>
        <div className="flex-1" />
        {checkBtn}
        <button className="tbtn" onClick={runPreview} data-testid="toolbar-run-btn"><Play size={13} />Run</button>
        <button className="tbtn" onClick={() => exportZip(slugify(asg.title), files, assets)} data-testid="export-zip-btn"><FileArchive size={13} />Export ZIP</button>
        <button className="tbtn" onClick={restart} data-testid="restart-btn"><RotateCcw size={13} />Restart</button>
        <div className="w-px h-4 bg-border mx-1" />
        <button className="tbtn px-1.5" title="Toggle left panel" onClick={() => toggle(leftRef)} data-testid="toggle-left-btn"><PanelLeft size={14} /></button>
        <button className="tbtn px-1.5" title="Toggle bottom panel" onClick={() => toggle(bottomRef)} data-testid="toggle-bottom-btn"><PanelBottom size={14} /></button>
        <button className="tbtn px-1.5" title="Toggle preview panel" onClick={() => toggle(rightRef)} data-testid="toggle-right-btn"><PanelRight size={14} /></button>
        <button className={`tbtn px-1.5 ${maxed === "editor" ? "on" : ""}`} title="Maximize editor" onClick={() => maximize("editor")} data-testid="max-editor-btn">{maxed === "editor" ? <Minimize2 size={14} /> : <Maximize2 size={14} />}</button>
        <button className={`tbtn px-1.5 ${maxed === "preview" ? "on" : ""}`} title="Maximize preview" onClick={() => maximize("preview")} data-testid="max-preview-btn"><Expand size={14} /></button>
        <button className={`tbtn px-1.5 ${maxed === "bottom" ? "on" : ""}`} title="Maximize bottom panel" onClick={() => maximize("bottom")} data-testid="max-bottom-btn"><PanelBottom size={14} /></button>
        <button className="tbtn px-1.5" title="Reset layout" onClick={resetLayout} data-testid="reset-layout-btn"><LayoutTemplate size={14} /></button>
      </div>
      <div className="flex-1 min-h-0">
        <ResizablePanelGroup direction="horizontal" autoSaveId="fx-ws-h" ref={hRef}>
          <ResizablePanel ref={leftRef} defaultSize={22} minSize={12} collapsible collapsedSize={0} order={1}>
            <ResizablePanelGroup direction="vertical" autoSaveId="fx-ws-left">
              <ResizablePanel defaultSize={64} minSize={15}>{briefEl}</ResizablePanel>
              <ResizableHandle />
              <ResizablePanel defaultSize={36} minSize={10}>{explorerEl}</ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel defaultSize={46} minSize={0} order={2}>
            <ResizablePanelGroup direction="vertical" autoSaveId="fx-ws-center" ref={vRef}>
              <ResizablePanel defaultSize={64} minSize={0}>{editorEl}</ResizablePanel>
              <ResizableHandle />
              <ResizablePanel ref={bottomRef} defaultSize={36} minSize={0} collapsible collapsedSize={0}>{bottomEl}</ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel ref={rightRef} defaultSize={32} minSize={0} collapsible collapsedSize={0} order={3}>{previewEl}</ResizablePanel>
        </ResizablePanelGroup>
      </div>
      {celebrate && <Celebration name={celebrate} onClose={() => setCelebrate(null)} />}
        <SolutionDialog open={!!solution} onOpenChange={(o) => !o && setSolution(null)} solution={solution} files={files} theme={settings.theme}
        onApply={(p, c) => { if (window.confirm(`Replace your ${p} with the solution version?`)) { setFiles((f) => ({ ...f, [p]: c })); toast.success(`Applied ${p}`); } }} />
    </div>
  );
}
