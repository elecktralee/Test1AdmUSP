import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { storage, STORAGE_KEYS } from "../../utils/storage";
import { adminApi } from "../../utils/api";
import {
  Compass,
  Users,
  BookOpen,
  MonitorSmartphone,
  BookMarked,
  FileSpreadsheet,
  LineChart,
  ShieldCheck,
  PackageCheck,
  ClipboardList,
  Globe,
  Activity,
  Sparkles,
  Mail,
  Gamepad2,
  Layers,
  ListChecks,
  Sigma,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  WifiOff,
  Loader2,
} from "lucide-react";

interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
  group: "coleta" | "entender" | "conferir" | "analisar";
}

const NAV_ITEMS: NavItem[] = [
  { path: "/admin/dashboard", label: "Visão da Coleta", icon: Compass, group: "coleta" },
  { path: "/admin/participants", label: "Participantes & Prontuários", icon: Users, group: "coleta" },

  { path: "/admin/guia", label: "Guia do Estudo", icon: BookOpen, group: "entender" },
  { path: "/admin/telas", label: "Tour das Telas", icon: MonitorSmartphone, group: "entender" },
  { path: "/admin/manuais", label: "Manuais das Escalas", icon: BookMarked, group: "entender" },
  { path: "/admin/dicionario", label: "Dicionário de Variáveis", icon: FileSpreadsheet, group: "entender" },
  { path: "/admin/analises", label: "Como Usar nas Análises", icon: LineChart, group: "entender" },

  { path: "/admin/conferir", label: "Qualidade & Conferência", icon: ShieldCheck, group: "conferir" },
  { path: "/admin/exportar", label: "Exportar & Serviços", icon: PackageCheck, group: "conferir" },
  { path: "/admin/sociodemografico", label: "Dados · Perfil", icon: ClipboardList, group: "conferir" },
  { path: "/admin/css33", label: "Dados · CSS-33", icon: Globe, group: "conferir" },
  { path: "/admin/gad7", label: "Dados · GAD-7", icon: Activity, group: "conferir" },
  { path: "/admin/gse", label: "Dados · GSE", icon: Sparkles, group: "conferir" },
  { path: "/admin/contacts", label: "Contatos (opt-in)", icon: Mail, group: "conferir" },

  { path: "/admin/igt", label: "IGT · Desempenho & Curva", icon: Gamepad2, group: "analisar" },
  { path: "/admin/igt-summary", label: "IGT · Blocos", icon: Layers, group: "analisar" },
  { path: "/admin/igt-trials", label: "IGT · Tentativas", icon: ListChecks, group: "analisar" },
  { path: "/admin/igt-dcca", label: "IGT · ρDCCA & DPCCA", icon: Sigma, group: "analisar" },
];

const GROUP_LABELS: Record<NavItem["group"], string> = {
  coleta: "1. Coleta",
  entender: "2. Entender",
  conferir: "3. Conferir",
  analisar: "4. Analisar",
};

interface BackendStatus {
  state: "checking" | "online" | "offline";
  total?: number;
  completed?: number;
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [backend, setBackend] = useState<BackendStatus>({ state: "checking" });

  // Auth guard
  useEffect(() => {
    const token = storage.get<string>(STORAGE_KEYS.ADMIN_TOKEN);
    if (!token) navigate("/admin");
  }, [navigate]);

  // Live backend heartbeat check
  useEffect(() => {
    let active = true;
    adminApi
      .metrics()
      .then((m) => {
        if (!active) return;
        setBackend({
          state: "online",
          total: Number(m?.total ?? 0),
          completed: Number(m?.completed ?? 0),
        });
      })
      .catch(() => {
        if (!active) return;
        setBackend({ state: "offline" });
      });
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const handleLogout = () => {
    storage.remove(STORAGE_KEYS.ADMIN_TOKEN);
    navigate("/admin");
  };

  const groups: NavItem["group"][] = ["coleta", "entender", "conferir", "analisar"];

  const currentPageTitle = location.pathname.startsWith("/admin/participante/")
    ? "Prontuário do Participante"
    : NAV_ITEMS.find((i) => i.path === location.pathname)?.label || "Painel de Pesquisa";

  const Sidebar = () => (
    <aside className="w-68 bg-slate-900 text-white flex flex-col h-full min-h-screen max-h-screen border-r border-slate-800">
      {/* Brand + Top Logout */}
      <div className="p-5 border-b border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleLogout}
            title="Sair do painel"
            aria-label="Sair do painel"
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-rose-600 border border-slate-700 hover:border-rose-500 flex items-center justify-center text-slate-200 hover:text-white transition-colors shadow-sm flex-shrink-0"
          >
            <LogOut size={17} />
          </button>
          <div className="min-w-0">
            <p className="font-semibold text-sm leading-tight tracking-tight truncate">CyberStudy USP</p>
            <p className="text-slate-400 text-[11px] truncate">Leitura & Coleta de Dados</p>
          </div>
        </div>
        <button
          type="button"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          onClick={() => setSidebarOpen(false)}
          aria-label="Fechar menu"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 overflow-y-auto space-y-5">
        {groups.map((group) => {
          const items = NAV_ITEMS.filter((i) => i.group === group);
          return (
            <div key={group}>
              <p className="text-slate-500 text-[10px] uppercase font-bold tracking-wider px-3 mb-1.5">
                {GROUP_LABELS[group]}
              </p>
              <div className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    location.pathname === item.path ||
                    (item.path === "/admin/participants" && location.pathname.startsWith("/admin/participante/"));
                  return (
                    <button
                      key={item.path}
                      onClick={() => {
                        navigate(item.path);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all text-left ${
                        isActive
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                      }`}
                    >
                      <Icon size={16} className={isActive ? "text-white" : "text-slate-400"} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer / Logout */}
      <div className="p-4 border-t border-slate-800 space-y-2">
        <div className="px-3 py-2 rounded-lg bg-slate-800/70 text-[11px] text-slate-400 leading-relaxed">
          Protocolo FFCLRP-USP · v6 leitura não destrutiva
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 text-sm transition-all"
        >
          <LogOut size={16} />
          <span>Sair do painel</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-slate-50/80 text-slate-800">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - desktop */}
      <div className="hidden lg:flex flex-shrink-0">
        <Sidebar />
      </div>

      {/* Sidebar - mobile */}
      {sidebarOpen && (
        <div className="fixed inset-y-0 left-0 z-50 flex lg:hidden">
          <Sidebar />
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky top bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menu"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-slate-800 truncate">
              {currentPageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0">
            {backend.state === "checking" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                <Loader2 size={13} className="animate-spin" />
                Conectando...
              </span>
            )}
            {backend.state === "online" && (
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"
                title="Conexão verificada com o backend Supabase"
              >
                <CheckCircle2 size={13} />
                <span className="hidden sm:inline">Backend conectado · </span>
                <span>
                  {backend.total} registro{backend.total === 1 ? "" : "s"} ({backend.completed} concl.)
                </span>
              </span>
            )}
            {backend.state === "offline" && (
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200"
                title="Falha ao consultar o endpoint /admin/metrics"
              >
                <WifiOff size={13} />
                Backend indisponível
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              title="Sair do painel"
              aria-label="Sair do painel"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 transition-colors"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 overflow-auto">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}