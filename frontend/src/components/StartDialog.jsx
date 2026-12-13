import { useEffect, useRef, useState } from "react";
import { BookOpenCheck, Code, ScrollText, Terminal, Eye, Maximize2, Minimize2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export const SUPPORT = {
  guided: { icon: BookOpenCheck, label: "Guided", desc: "Starter code with TODO comments, suggested names and all hints." },
  starter: { icon: Code, label: "Starter code", desc: "Same starter files, but without the TODO comments. Hints on request." },
  instructions: { icon: ScrollText, label: "Instructions only", desc: "Empty linked files – you build everything. Required IDs are listed, hints off." },
};
export const recommendedSupport = (d) => (d <= 2 ? "guided" : d === 3 ? "starter" : "instructions");

function ExamplePreview({ a, big, setBig }) {
  const box = useRef(null);
  const [w, setW] = useState(600);
  const W = w < 520 ? 420 : 1100, H = w < 520 ? 620 : 760, scale = w / W;
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [big]);
  if (!a.visual || a.design_mode === "none") {
    return (
      <div className="rounded-xl border bg-[#0d0c16] p-3 mono text-[12px] leading-relaxed" data-testid="example-console">
        <div className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-wider text-muted-foreground mb-2"><Terminal size={12} />Example behaviour · console exercise</div>
        {(a.requirements || []).map((r) => <div key={r.id} className="text-emerald-300"><span className="text-muted-foreground">› </span>{r.text}</div>)}
      </div>
    );
  }
  return (
    <div data-testid="example-preview">
      <div className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-wider text-muted-foreground mb-1.5">
        <Eye size={12} />Visual example – try it, it works
        <button className="ml-auto tbtn h-6 px-1.5 normal-case tracking-normal hidden md:inline-flex" onClick={() => setBig((b) => !b)} data-testid="example-enlarge-btn">{big ? <Minimize2 size={12} /> : <Maximize2 size={12} />}{big ? "Smaller" : "Larger"}</button>
      </div>
      <div ref={box} className="relative w-full overflow-hidden rounded-xl border bg-white" style={{ height: H * scale }}>
        <iframe title={`Example of ${a.title}`} src={`${process.env.REACT_APP_BACKEND_URL}/api/assignments/${a.id}/reference?page=index.html`} sandbox="allow-scripts allow-forms" loading="lazy"
          className="absolute left-0 top-0 border-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${scale})` }} data-testid="example-frame" />
      </div>
    </div>
  );
}

export default function StartDialog({ assignment, onClose, onPick }) {
  const [big, setBig] = useState(false);
  if (!assignment) return null;
  const rec = recommendedSupport(assignment.difficulty);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-4xl max-h-[92vh] overflow-auto" data-testid="start-dialog">
        <DialogTitle className="font-display text-lg">{assignment.title}</DialogTitle>
        <DialogDescription>{assignment.description}</DialogDescription>
        <div className={`grid gap-4 mt-1 ${big ? "" : "md:grid-cols-[1.5fr_1fr]"}`}>
        <ExamplePreview a={assignment} big={big} setBig={setBig} />
        <div className="space-y-2">
          <p className="text-[12px] font-semibold">How much support do you want this time?</p>
          {Object.entries(SUPPORT).map(([k, s]) => (
            <button key={k} onClick={() => onPick(k)} data-testid={`support-${k}`}
              className={`w-full text-left flex gap-3 items-start p-3 rounded-xl border card-hover ${k === rec ? "border-primary/60 bg-primary/5" : ""}`}>
              <s.icon size={20} className="text-primary mt-0.5 shrink-0" />
              <span><span className="font-semibold">{s.label}</span>{k === rec && <span className="ml-2 text-[10px] uppercase tracking-wider text-primary">recommended for L{assignment.difficulty}</span>}
                <span className="block text-muted-foreground text-[12.5px] mt-0.5">{s.desc}</span></span>
            </button>
          ))}
        </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
