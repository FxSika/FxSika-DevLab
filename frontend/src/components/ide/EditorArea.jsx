import { useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import { emmetHTML, emmetCSS } from "emmet-monaco-es";
import { X, WandSparkles, Search, Replace, Undo2, Redo2, Minus, Plus, Maximize2, Download, Save } from "lucide-react";

const LANG = { html: "html", htm: "html", css: "css", js: "javascript", json: "json", md: "markdown", svg: "xml", txt: "plaintext" };
const langOf = (p) => LANG[p.split(".").pop().toLowerCase()] || "plaintext";
let emmetReady = false;

function beforeMount(monaco) {
  if (!emmetReady) { emmetHTML(monaco); emmetCSS(monaco); emmetReady = true; }
  monaco.editor.defineTheme("devlab-dark", { base: "vs-dark", inherit: true, rules: [], colors: { "editor.background": "#11141c", "editorGutter.background": "#11141c", "editor.lineHighlightBackground": "#1a1f2b", "editorLineNumber.foreground": "#3b4356" } });
  monaco.languages.typescript?.javascriptDefaults.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: false });
}

export default function EditorArea({ files, assets, tabs, active, setActive, closeTab, onChange, settings, onFontSize, onSave, onDownload, runtimeErrors, monacoRef, onFullscreen }) {
  const edRef = useRef(null);
  const saveRef = useRef(onSave);
  saveRef.current = onSave;
  const isAsset = active && assets[active];

  useEffect(() => {
    const monaco = monacoRef.current;
    if (!monaco) return;
    for (const model of monaco.editor.getModels()) {
      const path = model.uri.path.replace(/^\//, "");
      const marks = runtimeErrors.filter((e) => e.file === path && e.line).map((e) => ({
        startLineNumber: e.line, endLineNumber: e.line, startColumn: 1, endColumn: model.getLineMaxColumn(Math.min(e.line, model.getLineCount())),
        message: e.message, severity: e.kind === "syntax" ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning,
      }));
      monaco.editor.setModelMarkers(model, "devlab-runtime", marks);
    }
  }, [runtimeErrors, active, monacoRef]);

  const run = (id) => edRef.current?.getAction(id)?.run();
  const tb = [
    [WandSparkles, "Format document (Shift+Alt+F)", () => run("editor.action.formatDocument"), "fmt"],
    [Search, "Find (Ctrl+F)", () => run("actions.find"), "find"],
    [Replace, "Replace (Ctrl+H)", () => run("editor.action.startFindReplaceAction"), "replace"],
    [Undo2, "Undo", () => edRef.current?.trigger("tb", "undo"), "undo"],
    [Redo2, "Redo", () => edRef.current?.trigger("tb", "redo"), "redo"],
    [Minus, "Smaller font", () => onFontSize(-1), "font-down"],
    [Plus, "Larger font", () => onFontSize(1), "font-up"],
    [Save, "Save (Ctrl+S)", () => onSave(), "save"],
    [Download, "Download file", () => active && onDownload(active), "download"],
    [Maximize2, "Fullscreen", onFullscreen, "fullscreen"],
  ];

  return (
    <div className="h-full flex flex-col" data-testid="editor-area">
      <div className="flex items-stretch h-8 border-b overflow-x-auto" style={{ background: "hsl(var(--panel-2))" }}>
        {tabs.map((p) => (
          <div key={p} onClick={() => setActive(p)} data-testid={`tab-${p}`}
            className={`group flex items-center gap-2 pl-3 pr-1.5 border-r cursor-pointer mono text-[12px] whitespace-nowrap ${p === active ? "bg-background text-foreground border-t-2 border-t-primary" : "text-muted-foreground hover:text-foreground"}`}>
            {p.split("/").pop()}
            <button className="opacity-50 hover:opacity-100 p-0.5" onClick={(e) => { e.stopPropagation(); closeTab(p); }} data-testid={`close-tab-${p}`}><X size={12} /></button>
          </div>
        ))}
        <div className="ml-auto flex items-center px-1 gap-0.5">
          {tb.map(([I, t, fn, id]) => <button key={id} className="tbtn h-6 px-1.5" title={t} onClick={fn} data-testid={`editor-${id}-btn`}><I size={13} /></button>)}
          <span className="mono text-[11px] text-muted-foreground px-1" data-testid="editor-font-size">{settings.font_size}px</span>
        </div>
      </div>
      <div className="flex-1 min-h-0">
        {!active && <div className="h-full grid place-items-center text-muted-foreground" data-testid="editor-empty">Open a file from the explorer.</div>}
        {isAsset && <div className="h-full grid place-items-center p-6"><img src={process.env.REACT_APP_BACKEND_URL + assets[active].url} alt={active} className="max-w-full max-h-full border" /></div>}
        {active && !isAsset && (
          <Editor
            path={active}
            language={langOf(active)}
            value={files[active] ?? ""}
            onChange={(v) => onChange(active, v ?? "")}
            beforeMount={beforeMount}
            onMount={(ed, monaco) => {
              edRef.current = ed;
              monacoRef.current = monaco;
              ed.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => saveRef.current());
            }}
            theme={settings.theme === "light" ? "vs" : "devlab-dark"}
            options={{
              fontSize: settings.font_size, fontFamily: "'JetBrains Mono', monospace", fontLigatures: true, minimap: { enabled: !!settings.minimap },
              wordWrap: settings.word_wrap ? "on" : "off", tabSize: 4, automaticLayout: true, autoClosingBrackets: "always", autoClosingQuotes: "always",
              autoIndent: "full", bracketPairColorization: { enabled: true }, matchBrackets: "always", folding: true, scrollBeyondLastLine: false,
              inlineSuggest: { enabled: false }, quickSuggestions: true, formatOnPaste: false, renderWhitespace: "selection", smoothScrolling: true,
              padding: { top: 8 }, linkedEditing: true,
            }}
          />
        )}
      </div>
    </div>
  );
}
