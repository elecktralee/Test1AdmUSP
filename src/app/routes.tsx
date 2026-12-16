import { createBrowserRouter, Navigate } from "react-router";

import AdminLoginPage from "./pages/admin/AdminLoginPage";
import DashboardPage from "./pages/admin/DashboardPage";
import TableViewPage from "./pages/admin/TableViewPage";
import IGTAdminPage from "./pages/admin/IGTAdminPage";
import IGTDCCAPage from "./pages/admin/IGTDCCAPage";
import IGTHeatmapPage from "./pages/admin/IGTHeatmapPage";
import IGTHeatmapPageB from "./pages/admin/IGTHeatmapPageB";
import ContactsAdminPage from "./pages/admin/ContactsAdminPage";
import StudyGuidePage from "./pages/admin/StudyGuidePage";
import ScaleManualsPage from "./pages/admin/ScaleManualsPage";
import DictionaryPage from "./pages/admin/DictionaryPage";
import AnalysisGuidePage from "./pages/admin/AnalysisGuidePage";
import QualityExportPage from "./pages/admin/QualityExportPage";
import ExportCenterPage from "./pages/admin/ExportCenterPage";
import ParticipantDossierPage from "./pages/admin/ParticipantDossierPage";
import ParticipantScreensTourPage from "./pages/admin/ParticipantScreensTourPage";
import MobileSectionHubPage from "./pages/admin/MobileSectionHubPage";

// Wrappers for typed TableViewPage
const ParticipantsPage = () => <TableViewPage dataset="participants" />;
const SociodemographicAdminPage = () => <TableViewPage dataset="sociodemografico" />;
const CSS33AdminPage = () => <TableViewPage dataset="css33" />;
const GSEAdminPage = () => <TableViewPage dataset="gse" />;
const GAD7AdminPage = () => <TableViewPage dataset="gad7" />;
const IGTSummaryPage = () => <TableViewPage dataset="igt-summary" />;
const IGTTrialsPage = () => <TableViewPage dataset="igt-trials" />;

// test1 = SOMENTE painel do pesquisador (a partir de 13/12/2026).
// O fluxo do participante mora no repo principal (CyberStudyUSP);
// os dois falam com o mesmo backend (Supabase + funcao make-server-ba772e44).
export const router = createBrowserRouter([
  { path: "/", Component: () => <Navigate to="/admin" replace /> },

  // --- Admin pages ------------------------------------------------------------
  { path: "/admin", Component: AdminLoginPage },
  { path: "/admin/tab/:group", Component: MobileSectionHubPage },
  { path: "/admin/guia", Component: StudyGuidePage },
  { path: "/admin/telas", Component: ParticipantScreensTourPage },
  { path: "/admin/manuais", Component: ScaleManualsPage },
  { path: "/admin/dicionario", Component: DictionaryPage },
  { path: "/admin/analises", Component: AnalysisGuidePage },
  { path: "/admin/conferir", Component: QualityExportPage },
  { path: "/admin/exportar", Component: ExportCenterPage },
  { path: "/admin/participante/:id", Component: ParticipantDossierPage },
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
  { path: "/admin/igt-dcca", Component: IGTDCCAPage },
  { path: "/admin/igt-mapa", Component: IGTHeatmapPage },
  { path: "/admin/igt-mapa-b", Component: IGTHeatmapPageB },

  // Qualquer outro caminho volta ao login do painel
  { path: "*", Component: () => <Navigate to="/admin" replace /> },
]);
