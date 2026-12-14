import { createBrowserRouter, Navigate } from "react-router";

import AdminLoginPage from "./pages/admin/AdminLoginPage";
import DashboardPage from "./pages/admin/DashboardPage";
import TableViewPage from "./pages/admin/TableViewPage";
import IGTAdminPage from "./pages/admin/IGTAdminPage";
import ContactsAdminPage from "./pages/admin/ContactsAdminPage";

// Wrappers for typed TableViewPage
const ParticipantsPage = () => <TableViewPage dataset="participants" />;
const SociodemographicAdminPage = () => <TableViewPage dataset="sociodemografico" />;
const CSS33AdminPage = () => <TableViewPage dataset="css33" />;
const GSEAdminPage = () => <TableViewPage dataset="gse" />;
const GAD7AdminPage = () => <TableViewPage dataset="gad7" />;
const IGTSummaryPage = () => <TableViewPage dataset="igt-summary" />;
const IGTTrialsPage = () => <TableViewPage dataset="igt-trials" />;

// test1 = SOMENTE painel do pesquisador (a partir de 13/12/2026).
// O fluxo do participante mora no repo principal (CybercondriaNovo);
// os dois falam com o mesmo backend (Supabase + função make-server-ba772e44).
// As páginas de estudo continuam nos arquivos, mas fora das rotas.
export const router = createBrowserRouter([
  { path: "/", Component: () => <Navigate to="/admin" replace /> },

  // ─── Admin pages ──────────────────────────────────────────────────────────────
  { path: "/admin", Component: AdminLoginPage },
  { path: "/admin/dashboard", Component: DashboardPage },
  { path: "/admin/participants", Component: ParticipantsPage },
  { path: "/admin/sociodemografico", Component: SociodemographicAdminPage },
  { path: "/admin/contacts", Component: ContactsAdminPage },
  { path: "/admin/css33", Component: CSS33AdminPage },
  { path: "/admin/gse", Component: GSEAdminPage },
  { path: "/admin/gad7", Component: GAD7AdminPage },
  { path: "/admin/igt-summary", Component: IGTSummaryPage },
  { path: "/admin/igt-trials", Component: IGTTrialsPage },
  { path: "/admin/igt", Component: IGTAdminPage },

  // Qualquer outro caminho volta ao login do painel
  { path: "*", Component: () => <Navigate to="/admin" replace /> },
]);
