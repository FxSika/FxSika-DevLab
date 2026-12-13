import { NavLink, Outlet } from "react-router-dom";
import { LibraryBig, Code2, Sparkles, History, Settings2, Moon, Sun, Flame } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useSettings } from "@/lib/settings";
import Mascot from "@/components/Mascot";
import { PractiseProvider, PackBadge } from "@/components/Practise";
import { OfflineBadge, InstallButton } from "@/components/Offline";

const NAV = [
  { to: "/challenges", icon: LibraryBig, label: "Challenges", id: "nav-challenges" },
  { to: "/workspace", icon: Code2, label: "Workspace", id: "nav-workspace" },
  { to: "/generate", icon: Sparkles, label: "Generate", id: "nav-generate" },
  { to: "/progress", icon: Flame, label: "Progress", id: "nav-progress" },
  { to: "/attempts", icon: History, label: "My Attempts", id: "nav-attempts" },
  { to: "/settings", icon: Settings2, label: "Settings", id: "nav-settings" },
];

const itemCls = ({ isActive }) => `relative grid place-items-center rounded-lg transition-colors ${isActive ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground hover:bg-accent"}`;

export default function Shell() {
  const { settings, update } = useSettings();
  if (!settings) return <div className="h-full grid place-items-center" data-testid="app-loading"><Mascot mood="thinking" size={64} bounce /></div>;
  const dark = settings.theme !== "light";
  return (
    <TooltipProvider delayDuration={300}><PractiseProvider>
      <div className="h-full flex flex-col md:flex-row">
        <nav className="hidden md:flex w-14 shrink-0 flex-col items-center py-2 gap-1 border-r" style={{ background: "hsl(var(--panel-2))" }} data-testid="activity-bar">
          <div className="mb-3 mt-0.5" title="FxSika DevLab"><Mascot mood="happy" size={34} /></div>
          {NAV.map(({ to, icon: Icon, label, id }) => (
            <Tooltip key={to}>
              <TooltipTrigger asChild>
                <NavLink to={to} data-testid={id} className={(s) => `${itemCls(s)} w-10 h-10`}><Icon size={19} strokeWidth={1.7} /></NavLink>
              </TooltipTrigger>
              <TooltipContent side="right">{label}</TooltipContent>
            </Tooltip>
          ))}
          <PackBadge />
          <div className="flex-1" />
          <OfflineBadge />
          <InstallButton className="w-10 h-10 grid place-items-center text-muted-foreground hover:text-primary" />
          <button data-testid="theme-toggle" className="w-10 h-10 grid place-items-center text-muted-foreground hover:text-foreground" onClick={() => update({ theme: dark ? "light" : "dark" })} title="Toggle theme">
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </nav>
        <main className="flex-1 min-w-0 min-h-0 overflow-hidden"><Outlet /></main>
        <PackBadge mobile />
        <OfflineBadge mobile />
        <nav className="md:hidden flex items-center justify-around h-14 border-t shrink-0 px-1" style={{ background: "hsl(var(--panel-2))", paddingBottom: "env(safe-area-inset-bottom)" }} data-testid="mobile-nav">
          {NAV.map(({ to, icon: Icon, label, id }) => (
            <NavLink key={to} to={to} data-testid={`m-${id}`} className={(s) => `${itemCls(s)} flex-1 h-11 mx-0.5`}>
              <span className="flex flex-col items-center gap-0.5"><Icon size={18} strokeWidth={1.8} /><span className="text-[9.5px]">{label.replace("My ", "")}</span></span>
            </NavLink>
          ))}
        </nav>
      </div>
    </PractiseProvider></TooltipProvider>
  );
}
