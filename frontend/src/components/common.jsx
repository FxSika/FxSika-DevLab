import { CheckCircle2, XCircle, CircleDashed, AlertTriangle, HelpCircle } from "lucide-react";

export const STATUS = {
  passed: { icon: CheckCircle2, label: "Passed" },
  failed: { icon: XCircle, label: "Failed" },
  partial: { icon: AlertTriangle, label: "Partially completed" },
  not_implemented: { icon: CircleDashed, label: "Not implemented" },
  unable: { icon: HelpCircle, label: "Unable to evaluate" },
};

export function StatusIcon({ status, size = 14 }) {
  const S = STATUS[status] || STATUS.not_implemented;
  const Icon = S.icon;
  return <Icon size={size} className={`st-${status || "not_implemented"} shrink-0`} aria-label={S.label} />;
}

export const LEVELS = ["", "Beginner Guided", "Guided Project", "Semi-Independent", "Independent Solo", "Professional"];

export function Level({ d }) {
  return (
    <span className="inline-flex items-center gap-1 mono text-[11px] text-muted-foreground" title={LEVELS[d]}>
      {[1, 2, 3, 4, 5].map((i) => <span key={i} className={`w-1.5 h-3 rounded-[1px] ${i <= d ? "bg-primary" : "bg-border"}`} />)}
      <span className="ml-1">L{d}</span>
    </span>
  );
}

export const TECH = { html: "HTML", css: "CSS", js: "JavaScript", combined: "Combined" };

export function Tag({ children, tone = "", ...p }) {
  return <span {...p} className={`inline-flex items-center h-5 px-1.5 rounded border text-[11px] whitespace-nowrap ${tone}`}>{children}</span>;
}
