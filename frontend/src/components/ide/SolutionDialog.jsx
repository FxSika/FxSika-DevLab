import { useState } from "react";
import { DiffEditor } from "@monaco-editor/react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export default function SolutionDialog({ open, onOpenChange, solution, files, onApply, theme }) {
  const paths = Object.keys(solution || {});
  const [sel, setSel] = useState(null);
  const cur = sel && paths.includes(sel) ? sel : paths[0];
  if (!solution) return null;
  const lang = (p) => ({ html: "html", css: "css", js: "javascript" }[p.split(".").pop()] || "plaintext");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[94vw] w-[94vw] h-[88vh] p-0 flex flex-col gap-0" data-testid="solution-dialog">
        <DialogTitle className="px-4 py-2 text-[13px] border-b">Verified reference solution — left: your file, right: solution. Nothing changes unless you apply it.</DialogTitle>
        <div className="flex items-center gap-1 px-2 h-9 border-b">
          {paths.map((p) => <button key={p} className={`tbtn mono ${p === cur ? "on" : ""}`} onClick={() => setSel(p)} data-testid={`solution-file-${p}`}>{p}{files[p] === solution[p] ? " ✓" : ""}</button>)}
          <button className="tbtn border ml-auto text-primary" onClick={() => onApply(cur, solution[cur])} data-testid="apply-solution-file-btn">Apply {cur} to my project</button>
        </div>
        <div className="flex-1 min-h-0">
          <DiffEditor original={files[cur] ?? ""} modified={solution[cur]} language={lang(cur)} theme={theme === "light" ? "vs" : "vs-dark"} options={{ readOnly: true, renderSideBySide: true, automaticLayout: true, fontSize: 13 }} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
