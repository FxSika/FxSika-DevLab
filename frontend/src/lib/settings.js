import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, errMsg } from "./api";
import { toast } from "sonner";

const Ctx = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [catalog, setCatalog] = useState([]);

  const load = useCallback(async () => {
    const [s, c] = await Promise.all([api.get("/settings"), api.get("/concepts")]);
    setSettings(s.data);
    setCatalog(c.data.catalog);
  }, []);

  useEffect(() => { load().catch((e) => toast.error(errMsg(e))); }, [load]);

  useEffect(() => {
    if (settings) document.documentElement.classList.toggle("dark", settings.theme !== "light");
  }, [settings]);

  const update = useCallback(async (patch) => {
    setSettings((s) => ({ ...s, ...patch }));
    try { await api.put("/settings", patch); } catch (e) { toast.error(errMsg(e)); }
  }, []);

  const enabled = settings ? Object.entries(settings.concepts).filter(([, v]) => v !== "not_studied").map(([k]) => k) : [];
  const nameOf = (id) => catalog.find((c) => c.id === id)?.name || id;

  return <Ctx.Provider value={{ settings, catalog, update, enabled, nameOf, reload: load }}>{children}</Ctx.Provider>;
}

export const useSettings = () => useContext(Ctx);
