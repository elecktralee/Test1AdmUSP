import React, { useEffect, useState, useRef } from "react";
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
  Flame,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  WifiOff,
  Loader2,
  ChevronDown,
  Home,
} from "lucide-react";

export type AdminGroupKey = "coleta" | "entender" | "conferir" | "analisar";

export interface NavItem {
  path: string;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
  circleColor: string;
  group: AdminGroupKey;
}

export const NAV_ITEMS: NavItem[] = [
  { path: "/admin/dashboard", label: "Visão da Coleta", subtitle: "Acessos, origem (?src=), gráficos e correlações", icon: Compass, circleColor: "#2196F3", group: "coleta" },
  { path: "/admin/participants", label: "Participantes & Prontuários", subtitle: "Lista completa e linha do tempo individual", icon: Users, circleColor: "#7C5CFC", group: "coleta" },

  { path: "/admin/guia", label: "Guia do Estudo", subtitle: "Como funciona, etapas e regras do protocolo", icon: BookOpen, circleColor: "#2196F3", group: "entender" },
  { path: "/admin/telas", label: "Tour das Telas", subtitle: "Prévia fiel de todas as telas do participante", icon: MonitorSmartphone, circleColor: "#7C5CFC", group: "entender" },
  { path: "/admin/manuais", label: "Manuais das Escalas", subtitle: "Pontuação e literatura de CSS-33, GAD-7, GSE e IGT", icon: BookMarked, circleColor: "#00C4A7", group: "entender" },
  { path: "/admin/dicionario", label: "Dicionário de Variáveis", subtitle: "Codebook completo para banco e análises", icon: FileSpreadsheet, circleColor: "#22C55E", group: "entender" },
  { path: "/admin/analises", label: "Como Usar nas Análises", subtitle: "Testes previstos, moderação e cuidados no DCCA", icon: LineChart, circleColor: "#F59E0B", group: "entender" },

  { path: "/admin/conferir", label: "Qualidade, Origem & Funil", subtitle: "Funil por canal (?src=), paradas, tempos e flags", icon: ShieldCheck, circleColor: "#2196F3", group: "conferir" },
  { path: "/admin/exportar", label: "Exportar & Serviços", subtitle: "Pacotes CSV/ZIP prontos para JASP, jamovi e R", icon: PackageCheck, circleColor: "#7C5CFC", group: "conferir" },
  { path: "/admin/sociodemografico", label: "Dados · Perfil", subtitle: "Respostas brutas do questionário sociodemográfico", icon: ClipboardList, circleColor: "#00C4A7", group: "conferir" },
  { path: "/admin/css33", label: "Dados · CSS-33", subtitle: "Itens 1 a 33 e escores de cybercondria", icon: Globe, circleColor: "#22C55E", group: "conferir" },
  { path: "/admin/gad7", label: "Dados · GAD-7", subtitle: "Ansiedade generalizada e ponto de atenção", icon: Activity, circleColor: "#F59E0B", group: "conferir" },
  { path: "/admin/gse", label: "Dados · GSE", subtitle: "Autoeficácia geral (10 itens)", icon: Sparkles, circleColor: "#EC4899", group: "conferir" },
  { path: "/admin/contacts", label: "Contatos (opt-in)", subtitle: "E-mails opcionais isolados das respostas", icon: Mail, circleColor: "#06B6D4", group: "conferir" },

  { path: "/admin/igt", label: "IGT · Desempenho & Curva", subtitle: "Saldo, escolhas vantajosas e curva de blocos", icon: Gamepad2, circleColor: "#2196F3", group: "analisar" },
  { path: "/admin/igt-summary", label: "IGT · Blocos", subtitle: "NET1 a NET5 e saldo final por participante", icon: Layers, circleColor: "#7C5CFC", group: "analisar" },
  { path: "/admin/igt-trials", label: "IGT · Tentativas", subtitle: "100 escolhas, TR, hovers e mouse/toque", icon: ListChecks, circleColor: "#00C4A7", group: "analisar" },
  { path: "/admin/igt-dcca", label: "IGT · ρDCCA & DPCCA", subtitle: "Dinâmica intraindividual exploratória", icon: Sigma, circleColor: "#F59E0B", group: "analisar" },
  { path: "/admin/igt-mapa", label: "IGT · Mapa de calor", subtitle: "Toques e mouse por pessoa, bloco ou conjunto", icon: Flame, circleColor: "#3B5EEB", group: "analisar" },
  { path: "/admin/igt-mapa-b", label: "IGT · Mapa de calor (B)", subtitle: "Versão B: tabela de pessoas com rapidez e filtro de quem foi rápido demais", icon: Flame, circleColor: "#3B5EEB", group: "analisar" },
];

export const GROUP_META: Record<AdminGroupKey, { short: string; label: string; defaultPath: string; icon: React.ComponentType<{ className?: string; size?: number }> }> = {
  coleta: { short: "Coletar", label: "1. Coletar", defaultPath: "/admin/dashboard", icon: Compass },
  entender: { short: "Entender", label: "2. Entender", defaultPath: "/admin/guia", icon: BookOpen },
  conferir: { short: "Conferir", label: "3. Conferir", defaultPath: "/admin/conferir", icon: ShieldCheck },
  analisar: { short: "Analisar", label: "4. Analisar", defaultPath: "/admin/igt", icon: LineChart },
};

const GROUP_ORDER: AdminGroupKey[] = ["coleta", "entender", "conferir", "analisar"];

export interface BackendStatus {
  state: "checking" | "online" | "offline";
  total?: number;
  completed?: number;
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openDesktopMenu, setOpenDesktopMenu] = useState<AdminGroupKey | null>(null);
  const [backend, setBackend] = useState<BackendStatus>({ state: "checking" });
  const navRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const token = storage.get<string>(STORAGE_KEYS.ADMIN_TOKEN);
    if (!token) navigate("/admin");
  }, [navigate]);

  useEffect(() => {
    setOpenDesktopMenu(null);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDesktopMenu(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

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

  const activeNavItem = NAV_ITEMS.find((i) => i.path === location.pathname);
  const tabMatch = location.pathname.match(/^\/admin\/tab\/(coleta|entender|conferir|analisar)/);
  const currentGroup: AdminGroupKey = tabMatch
    ? (tabMatch[1] as AdminGroupKey)
    : location.pathname.startsWith("/admin/participante/")
      ? "coleta"
      : activeNavItem?.group || "entender";

  const currentPageTitle = tabMatch
    ? GROUP_META[tabMatch[1] as AdminGroupKey].short
    : location.pathname.startsWith("/admin/participante/")
      ? "Prontuário do Participante"
      : activeNavItem?.label || "Painel de Pesquisa";

  const DrawerSidebar = () => (
    <aside className="w-72 bg-slate-900 text-white flex flex-col h-full max-h-screen border-r border-slate-800">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-2">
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
            <p className="text-slate-400 text-[11px] truncate">Menu completo do painel</p>
          </div>
        </div>
        <button
          type="button"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          onClick={() => setSidebarOpen(false)}
          aria-label="Fechar menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 p-3 overflow-y-auto space-y-5">
        {GROUP_ORDER.map((group) => {
          const items = NAV_ITEMS.filter((i) => i.group === group);
          return (
            <div key={group}>
              <p className="text-slate-500 text-[10px] uppercase font-bold tracking-wider px-3 mb-1.5">
                {GROUP_META[group].label}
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
                          ? "bg-sky-600 text-white shadow-sm"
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

      <div className="p-4 border-t border-slate-800 space-y-2">
        <div className="px-3 py-2 rounded-lg bg-slate-800/70 text-[11px] text-slate-400 leading-relaxed">
          Protocolo FFCLRP-USP · v6 leitura não destrutiva
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 text-sm transition-all"
        >
          <LogOut size={16} />
          <span>Sair do painel</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f6f8] lg:bg-[#f4f8fc] text-slate-800">
      {/* Drawer lateral completo (aberto pelo botao Menu no celular ou no PC se desejado) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      {sidebarOpen && (
        <div className="fixed inset-y-0 left-0 z-50 flex">
          <DrawerSidebar />
        </div>
      )}

      {/* Cabecalho Superior Desktop (Estilo Fuvest) + Compacto Mobile */}
      <header ref={navRef} className="sticky top-0 z-30 bg-white border-b border-slate-200/90">
        {/* Linha 1: utilidade e status */}
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 h-12 lg:h-14 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => navigate("/admin/dashboard")}
              className="hidden lg:inline-flex items-center gap-2 text-left group"
            >
              <img
                src="/assets/favicon-admin.svg"
                alt="CyberStudy Admin"
                className="w-8 h-8 rounded-lg object-contain"
              />
              <div>
                <p className="font-bold text-sm text-slate-900 leading-tight group-hover:text-[#0693e3] transition-colors">
                  CyberStudy USP
                </p>
                <p className="text-[11px] text-slate-500 leading-tight">FFCLRP-USP · Coleta &amp; Análise</p>
              </div>
            </button>

            <h1 className="lg:hidden text-base font-bold text-slate-900 truncate">
              {currentPageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {backend.state === "checking" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                <Loader2 size={12} className="animate-spin" />
                <span className="hidden sm:inline">Conectando...</span>
              </span>
            )}
            {backend.state === "online" && (
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"
                title="Conexão verificada com o backend Supabase"
              >
                <CheckCircle2 size={12} />
                <span className="hidden md:inline">Backend conectado · </span>
                <span>
                  {backend.total} ({backend.completed} concl.)
                </span>
              </span>
            )}
            {backend.state === "offline" && (
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium bg-red-50 text-red-700 border border-red-200"
                title="Falha ao consultar o endpoint /admin/metrics"
              >
                <WifiOff size={12} />
                <span className="hidden sm:inline">Indisponível</span>
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              title="Sair do painel"
              aria-label="Sair do painel"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold text-slate-600 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 transition-colors"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>

        {/* Linha 2 Desktop (Barra horizontal inspirada na Fuvest) */}
        <div className="hidden lg:block border-t border-slate-100 bg-white">
          <div className="max-w-7xl mx-auto px-6 h-12 flex items-center justify-between gap-4">
            <nav className="flex items-center gap-1" aria-label="Navegação principal do painel">
              <button
                type="button"
                onClick={() => navigate("/admin/dashboard")}
                title="Início (Visão da Coleta)"
                className={`p-2 rounded-lg transition-colors ${
                  location.pathname === "/admin/dashboard"
                    ? "text-[#0693e3] bg-[#eef6fc]"
                    : "text-[#007a99] hover:bg-slate-50"
                }`}
              >
                <Home size={16} />
              </button>

              {GROUP_ORDER.map((group) => {
                const items = NAV_ITEMS.filter((i) => i.group === group);
                const isGroupActive = currentGroup === group;
                const isOpen = openDesktopMenu === group;
                return (
                  <div key={group} className="relative">
                    <button
                      type="button"
                      onClick={() => setOpenDesktopMenu(isOpen ? null : group)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wide border-b-2 transition-colors ${
                        isGroupActive
                          ? "text-[#0693e3] border-[#00aeef] bg-[#eef6fc]/60 rounded-t-lg"
                          : "text-[#007a99] border-transparent hover:text-[#0693e3] hover:bg-slate-50 rounded-t-lg"
                      }`}
                    >
                      <span>{GROUP_META[group].short}</span>
                      <ChevronDown size={13} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>

                    {isOpen && (
                      <div className="absolute left-0 top-full mt-1 w-72 bg-white rounded-2xl border border-[#bae6fd] shadow-lg py-2 z-50">
                        {items.map((item) => {
                          const Icon = item.icon;
                          const isActive = location.pathname === item.path;
                          return (
                            <button
                              key={item.path}
                              type="button"
                              onClick={() => {
                                navigate(item.path);
                                setOpenDesktopMenu(null);
                              }}
                              className={`w-full px-3.5 py-2.5 flex items-center gap-3 text-left transition-colors ${
                                isActive ? "bg-[#eef6fc]" : "hover:bg-slate-50"
                              }`}
                            >
                              <span
                                className="w-7 h-7 rounded-full flex items-center justify-center text-white flex-shrink-0"
                                style={{ backgroundColor: item.circleColor }}
                              >
                                <Icon size={14} />
                              </span>
                              <div className="min-w-0">
                                <p className={`text-xs font-bold truncate ${isActive ? "text-[#0693e3]" : "text-slate-800"}`}>
                                  {item.label}
                                </p>
                                <p className="text-[11px] text-slate-400 truncate">{item.subtitle}</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#007a99] border border-[#00aeef]/50 hover:bg-[#eef6fc] transition-colors"
            >
              <Menu size={14} />
              <span>Todas as páginas</span>
            </button>
          </div>
        </div>
      </header>

      {/* Faixa contextual Desktop (estilo sub-barra Fuvest) */}
      <div className="hidden lg:block bg-[#eef6fc] border-b border-[#d5ebfa]">
        <div className="max-w-7xl mx-auto px-6 py-2.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold uppercase tracking-wider text-[#007a99]">
              {GROUP_META[currentGroup].short}
            </span>
            <span className="text-[#00aeef]">/</span>
            <span className="font-semibold text-slate-700">{currentPageTitle}</span>
          </div>
          <span className="text-slate-500">Painel não destrutivo · Cybercondria &amp; Tomada de Decisão</span>
        </div>
      </div>

      {/* Conteudo principal */}
      <main className="admin-mobile-compact flex-1 px-3 py-3 sm:p-6 pb-20 lg:pb-8 overflow-auto">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>

      {/* Barra Inferior Fixa Mobile (Estilo App Mi Fitness) */}
      <nav
        aria-label="Navegação inferior do aplicativo"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-1 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 items-center max-w-md mx-auto">
          {GROUP_ORDER.map((group) => {
            const meta = GROUP_META[group];
            const Icon = meta.icon;
            const isActive = currentGroup === group && !sidebarOpen;
            return (
              <button
                key={group}
                type="button"
                onClick={() => navigate(`/admin/tab/${group}`)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl transition-colors ${
                  isActive ? "text-[#0693e3]" : "text-slate-400 hover:text-slate-600"
                }`}
              >
                <Icon size={20} />
                <span className={`text-[11px] leading-tight ${isActive ? "font-bold" : "font-medium"}`}>
                  {meta.short}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl transition-colors ${
              sidebarOpen ? "text-[#0693e3]" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <Menu size={20} />
            <span className="text-[11px] font-medium leading-tight">Menu</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
