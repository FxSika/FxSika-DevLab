import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { SettingsProvider } from "@/lib/settings";
import Shell from "@/components/Shell";
import Challenges from "@/pages/Challenges";
import Workspace from "@/pages/Workspace";
import Generate from "@/pages/Generate";
import Attempts from "@/pages/Attempts";
import Settings from "@/pages/Settings";
import Progress from "@/pages/Progress";

function Home() {
  const last = localStorage.getItem("fx:lastAttempt");
  return <Navigate to={last ? `/workspace/${last}` : "/challenges"} replace />;
}

export default function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Shell />}>
            <Route path="/" element={<Home />} />
            <Route path="/challenges" element={<Challenges />} />
            <Route path="/workspace" element={<Home />} />
            <Route path="/workspace/:attemptId" element={<Workspace />} />
            <Route path="/generate" element={<Generate />} />
            <Route path="/attempts" element={<Attempts />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster position="bottom-right" />
    </SettingsProvider>
  );
}
