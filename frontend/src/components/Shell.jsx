import { NavLink, Outlet } from "react-router-dom";
import { LibraryBig, Code2, Sparkles, History, Settings2, Moon, Sun } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useSettings } from "@/lib/settings";

const NAV = [
  { to: "/challenges", icon: LibraryBig, label: "Challenges", id: "nav-challenges" },
  { to: "/workspace", icon: Code2, label: "Workspace", id: "nav-workspace" },
  { to: "/generate", icon: Sparkles, label: "Generate", id: "nav-generate" },
  { to: "/attempts", icon: History, label: "My Attempts", id: "nav-attempts" },
  { to: "/settings", icon: Settings2, label: "Settings", id: "nav-settings" },
];

export default function Shell() {
  const { settings, update } = useSettings();
  if (!settings) return <div className="h-full grid place-items-center text-muted-foreground mono" data-testid="app-loading">loading devlab…</div>;
  const dark = settings.theme !== "light";
  return (
    <TooltipProvider delayDuration={300}>
      <div className="h-full flex">
        <nav className="w-12 shrink-0 flex flex-col items-center py-2 gap-1 border-r" style={{ background: "hsl(var(--panel-2))" }} data-testid="activity-bar">
          <div className="mono text-[11px] font-bold text-primary mb-3 mt-1" title="FxSika DevLab">Fx</div>
          {NAV.map(({ to, icon: Icon, label, id }) => (
            <Tooltip key={to}>
              <TooltipTrigger asChild>
                <NavLink to={to} data-testid={id}
                  className={({ isActive }) => `relative w-10 h-10 grid place-items-center rounded text-muted-foreground hover:text-foreground transition-colors ${isActive ? "text-foreground before:absolute before:left-[-4px] before:top-2 before:bottom-2 before:w-[2px] before:bg-primary" : ""}`}>
                  <Icon size={19} strokeWidth={1.6} />
                </NavLink>
              </TooltipTrigger>
              <TooltipContent side="right">{label}</TooltipContent>
            </Tooltip>
          ))}
          <div className="flex-1" />
          <button data-testid="theme-toggle" className="w-10 h-10 grid place-items-center text-muted-foreground hover:text-foreground" onClick={() => update({ theme: dark ? "light" : "dark" })} title="Toggle theme">
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </nav>
        <main className="flex-1 min-w-0 h-full overflow-hidden"><Outlet /></main>
      </div>
    </TooltipProvider>
  );
}
