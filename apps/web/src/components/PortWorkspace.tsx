import { useEffect, useState } from "react";
import { getCurrentManager, type Manager, type PortCode } from "../services/authApi";
import ManagerWorkspace from "./ManagerWorkspace";

import { EditAccess } from "./portEditAccess";

export default function PortWorkspace({ port, children }: { port: PortCode; children: React.ReactNode }) {
  const [manager, setManager] = useState<Manager | null>(null);
  useEffect(() => {
    let active = true;
    void getCurrentManager().then(value => { if (active) setManager(value); }).catch(() => { if (active) setManager(null); });
    return () => { active = false; };
  }, []);
  const canEdit = manager?.port === port;
  return <EditAccess.Provider value={canEdit}>
    <ManagerWorkspace port={port} manager={manager} onLogout={() => setManager(null)}>
      {!canEdit && <p>Public view · Manager login is required to edit or save records.</p>}
      {children}
    </ManagerWorkspace>
  </EditAccess.Provider>;
}
