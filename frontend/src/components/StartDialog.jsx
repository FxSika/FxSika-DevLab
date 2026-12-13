import { BookOpenCheck, Code, ScrollText } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export const SUPPORT = {
  guided: { icon: BookOpenCheck, label: "Guided", desc: "Starter code with TODO comments, suggested names and all hints." },
  starter: { icon: Code, label: "Starter code", desc: "Same starter files, but without the TODO comments. Hints on request." },
  instructions: { icon: ScrollText, label: "Instructions only", desc: "Empty linked files – you build everything. Required IDs are listed, hints off." },
};
export const recommendedSupport = (d) => (d <= 2 ? "guided" : d === 3 ? "starter" : "instructions");

export default function StartDialog({ assignment, onClose, onPick }) {
  if (!assignment) return null;
  const rec = recommendedSupport(assignment.difficulty);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg" data-testid="start-dialog">
        <DialogTitle className="font-display text-lg">{assignment.title}</DialogTitle>
        <DialogDescription>How much support do you want this time?</DialogDescription>
        <div className="space-y-2 mt-2">
          {Object.entries(SUPPORT).map(([k, s]) => (
            <button key={k} onClick={() => onPick(k)} data-testid={`support-${k}`}
              className={`w-full text-left flex gap-3 items-start p-3 rounded-xl border card-hover ${k === rec ? "border-primary/60 bg-primary/5" : ""}`}>
              <s.icon size={20} className="text-primary mt-0.5 shrink-0" />
              <span><span className="font-semibold">{s.label}</span>{k === rec && <span className="ml-2 text-[10px] uppercase tracking-wider text-primary">recommended for L{assignment.difficulty}</span>}
                <span className="block text-muted-foreground text-[12.5px] mt-0.5">{s.desc}</span></span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
