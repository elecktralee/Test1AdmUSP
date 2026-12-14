import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { adminApi } from "../../utils/api";
import { buildUnifiedQualityRows, type ParticipantQualityRow } from "../../utils/researchFlags";
import { downloadCodebookCSV, downloadCodebookMarkdown } from "../../data/studyGuideData";
import {
  Download,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Eye,
  FileSpreadsheet,
  ShieldCheck,
} from "lucide-react";

const LAST_EXPORT_KEY = "cyberstudy_last_export_at";

function triggerCSVDownload(filename: string, headers: string[], rows: any[][]) {
  const csvRows = [
    headers.join(","),
    ...rows.map((r) =>
      r
        .map((v) => {
          if (v === null || v === undefined) return "";
          if (typeof v === "object") return `"${JSON.stringify(v).replace(/"/g, '""')}"`;
          return `"${String(v).replace(/"/g, '""')}"`;
        })
        .join(",")
    ),
  ];
  const blob = new Blob(["\ufeff" + csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function QualityExportPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<ParticipantQualityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [onlyEligible, setOnlyEligible] = useState(false);
  const [excludeTechnical, setExcludeTechnical] = useState(true);
  const [filterMode, setFilterMode] = useState<"all" | "eligible" | "flagged" | "incomplete">("all");
  const [exportingTrials, setExportingTrials] = useState(false);
  const [lastExportAt, setLastExportAt] = useState<string>(() => localStorage.getItem(LAST_EXPORT_KEY) || "");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [parts, socio, css33, gad7, gse, igtSum] = await Promise.all([
        adminApi.participants(),
        adminApi.sociodemographic(),
        adminApi.css33(),
        adminApi.gad7(),
        adminApi.gse(),
        adminApi.igtSummary(),
      ]);
      setRows(buildUnifiedQualityRows(parts, socio, css33, gad7, gse, igtSum));
    } catch (e: any) {
      setError(e?.message || "Erro ao carregar dados de conferência.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markExportNow = () => {
    const label = new Date().toLocaleString("pt-BR");
    localStorage.setItem(LAST_EXPORT_KEY, label);
    setLastExportAt(label);
  };

  const funnel = useMemo(() => {
    const total = rows.length || 1;
    const steps = [
      { label: "1. Acessaram / Iniciaram", count: rows.length },
      { label: "2. Aceitaram TCLE", count: rows.filter((r) => r.flag_tcle).length },
      { label: "3. Perfil Sociodemográfico", count: rows.filter((r) => Boolean(r.socio)).length },
      { label: "4. CSS-33", count: rows.filter((r) => Boolean(r.css33)).length },
      { label: "5. GAD-7", count: rows.filter((r) => Boolean(r.gad7)).length },
      { label: "6. GSE", count: rows.filter((r) => Boolean(r.gse)).length },
      { label: "7. IGT (100 jogadas)", count: rows.filter((r) => r.flag_igt_100).length },
      { label: "Elegíveis 18–25 completas", count: rows.filter((r) => r.flag_elegivel_analise).length },
    ];
    return steps.map((s) => ({
      ...s,
      pct: rows.length > 0 ? Math.round((s.count / total) * 100) : 0,
    }));
  }, [rows]);

  const exportTargetRows = useMemo(
    () => (onlyEligible ? rows.filter((r) => r.flag_elegivel_analise) : rows),
    [rows, onlyEligible]
  );

  const visibleTableRows = useMemo(() => {
    return rows.filter((r) => {
      if (filterMode === "eligible") return r.flag_elegivel_analise;
      if (filterMode === "flagged") return r.flag_26_plus || r.flag_longstring_alerta || r.flag_tempo_atipico;
      if (filterMode === "incomplete") return !r.flag_igt_100 || !r.flag_escalas_completas;
      return true;
    });
  }, [rows, filterMode]);

  const handleExportWide = () => {
    const date = new Date().toISOString().slice(0, 10);
    const baseHeaders = [
      "participant_id",
      "created_at",
      "status",
      "duration_minutes",
      "igt_group",
      "device_type",
      "browser",
      "os",
      ...(excludeTechnical ? [] : ["ip_address", "country", "state", "city", "user_agent"]),
      "age",
      "fora_faixa_alvo",
      "gender",
      "race_color",
      "religion",
      "education",
      "occupation",
      "marital_status",
      "monthly_income",
      "internet_hours",
      "chronic_condition",
      "psychiatric_diagnosis",
      "medications",
      "health_search_frequency",
      "healthcare_access",
      "state_uf",
      "css33_total",
      "css33_compulsion",
      "css33_distress",
      "css33_excess",
      "css33_reassurance",
      "css33_distrust",
      "gad7_total",
      "gse_total",
      "igt_total_trials",
      "igt_final_balance",
      "igt_count_advantageous",
      "igt_count_disadvantageous",
      "igt_net_total",
      "igt_net1",
      "igt_net2",
      "igt_net3",
      "igt_net4",
      "igt_net5",
      "shared_link",
      "shared_image",
      "share_link_count",
      "share_image_count",
      "longstring_css33",
      "flag_tcle",
      "flag_idade_18_25",
      "flag_26_plus",
      "flag_escalas_completas",
      "flag_igt_100",
      "flag_tempo_atipico",
      "flag_longstring_alerta",
      "flag_atencao_ok",
      "flag_elegivel_analise",
    ];
    const csvRows = exportTargetRows.map((r) => [
      r.participant_id,
      r.participant.created_at,
      r.participant.status,
      r.participant.duration_minutes,
      r.participant.igt_group,
      r.participant.device_type,
      r.participant.browser,
      r.participant.os,
      ...(excludeTechnical
        ? []
        : [
            r.participant.ip_address,
            r.participant.country,
            r.participant.state,
            r.participant.city,
            r.participant.user_agent,
          ]),
      r.socio?.age,
      r.socio?.fora_faixa_alvo,
      r.socio?.gender,
      r.socio?.race_color,
      r.socio?.religion,
      r.socio?.education,
      r.socio?.occupation,
      r.socio?.marital_status,
      r.socio?.monthly_income,
      r.socio?.internet_hours,
      r.socio?.chronic_condition,
      r.socio?.psychiatric_diagnosis,
      r.socio?.medications,
      r.socio?.health_search_frequency,
      r.socio?.healthcare_access,
      r.socio?.state_uf,
      r.css33?.total_score,
      r.css33?.score_compulsion,
      r.css33?.score_distress,
      r.css33?.score_excess,
      r.css33?.score_reassurance,
      r.css33?.score_distrust,
      r.gad7?.total_score,
      r.gse?.total_score,
      r.igtSum?.total_trials,
      r.igtSum?.final_balance,
      r.igtSum?.count_advantageous,
      r.igtSum?.count_disadvantageous,
      r.igtSum?.net_total,
      r.igtSum?.net1,
      r.igtSum?.net2,
      r.igtSum?.net3,
      r.igtSum?.net4,
      r.igtSum?.net5,
      Boolean(r.participant.shared_link),
      Boolean(r.participant.shared_image),
      r.participant.share_link_count ?? 0,
      r.participant.share_image_count ?? 0,
      r.longstring_css33,
      r.flag_tcle,
      r.flag_idade_18_25,
      r.flag_26_plus,
      r.flag_escalas_completas,
      r.flag_igt_100,
      r.flag_tempo_atipico,
      r.flag_longstring_alerta,
      r.flag_atencao_ok,
      r.flag_elegivel_analise,
    ]);
    triggerCSVDownload(`participantes_largo_${date}.csv`, baseHeaders, csvRows);
    markExportNow();
  };

  const handleExportItems = () => {
    const date = new Date().toISOString().slice(0, 10);
    const headers = [
      "participant_id",
      "flag_elegivel_analise",
      "css33_total",
      ...Array.from({ length: 33 }, (_, i) => `css33_item_${i + 1}`),
      "gad7_total",
      ...Array.from({ length: 7 }, (_, i) => `gad7_item_${i + 1}`),
      "gse_total",
      ...Array.from({ length: 10 }, (_, i) => `gse_item_${i + 1}`),
    ];
    const csvRows = exportTargetRows.map((r) => [
      r.participant_id,
      r.flag_elegivel_analise,
      r.css33?.total_score,
      ...Array.from({ length: 33 }, (_, i) => r.css33?.responses?.[`item_${i + 1}`]),
      r.gad7?.total_score,
      ...Array.from({ length: 7 }, (_, i) => r.gad7?.responses?.[`item_${i + 1}`]),
      r.gse?.total_score,
      ...Array.from({ length: 10 }, (_, i) => r.gse?.responses?.[`item_${i + 1}`]),
    ]);
    triggerCSVDownload(`escalas_itens_${date}.csv`, headers, csvRows);
    markExportNow();
  };

  const handleExportTrials = async () => {
    setExportingTrials(true);
    try {
      const date = new Date().toISOString().slice(0, 10);
      const allowedIds = new Set(exportTargetRows.map((r) => r.participant_id));
      const flagMap = new Map(exportTargetRows.map((r) => [r.participant_id, r.flag_elegivel_analise]));
      const allTrials = await adminApi.igtTrials();
      const filtered = (allTrials || [])
        .filter((t: any) => allowedIds.has(t.participant_id))
        .sort((a: any, b: any) =>
          a.participant_id === b.participant_id
            ? Number(a.trial_number) - Number(b.trial_number)
            : String(a.participant_id).localeCompare(String(b.participant_id))
        );
      const headers = [
        "participant_id",
        "flag_elegivel_analise",
        "block",
        "trial_in_block",
        "trial_number",
        "deck_chosen",
        "deck_position",
        "gain",
        "loss",
        "net_gain",
        "running_total",
        "response_time_ms",
        "advantageous",
        "hover_switches",
        "input_type",
      ];
      const csvRows = filtered.map((t: any) => {
        const tn = Number(t.trial_number);
        return [
          t.participant_id,
          flagMap.get(t.participant_id) ?? false,
          Math.ceil(tn / 20),
          ((tn - 1) % 20) + 1,
          tn,
          t.deck_chosen,
          t.deck_position,
          t.gain,
          t.loss,
          t.net_gain,
          t.running_total,
          t.response_time_ms,
          t.advantageous ? 1 : 0,
          t.hover_switches ?? 0,
          t.input_type || "unknown",
        ];
      });
      triggerCSVDownload(`igt_tentativas_${date}.csv`, headers, csvRows);
      markExportNow();
    } catch (e: any) {
      alert("Erro ao exportar tentativas do IGT: " + (e?.message || "desconhecido"));
    } finally {
      setExportingTrials(false);
    }
  };

  const handleExportContacts = async () => {
    try {
      const date = new Date().toISOString().slice(0, 10);
      const contacts = await adminApi.contacts();
      const headers = ["created_at", "name", "email", "summary_optin", "future_optin"];
      const csvRows = (contacts || []).map((c: any) => [
        c.created_at,
        c.name,
        c.email,
        c.summary_optin,
        c.future_optin,
      ]);
      triggerCSVDownload(`contatos_optin_${date}.csv`, headers, csvRows);
      markExportNow();
    } catch (e: any) {
      alert("Erro ao exportar contatos: " + (e?.message || "desconhecido"));
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Conferência, Qualidade e Exportação</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Funil por etapa, flags de elegibilidade sem exclusão de dados brutos e exportação pronta para JASP, jamovi e R.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {lastExportAt && (
              <span className="text-xs px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium">
                Última exportação: {lastExportAt}
              </span>
            )}
            <button
              type="button"
              onClick={load}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold"
            >
              <RefreshCw className="w-4 h-4" />
              Atualizar
            </button>
          </div>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-sm">{error}</div>}

        {/* Funil + Export presets */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Funil */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-800 text-sm">Funil da Coleta</h3>
            <div className="space-y-2.5">
              {funnel.map((st) => (
                <div key={st.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">{st.label}</span>
                    <span className="font-bold text-slate-800">
                      {st.count} ({st.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${st.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Exportar Presets */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Exportar Pacotes Prontos (CSV + Codebook)</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Preserva o banco bruto e aplica flags nas colunas.
                </p>
              </div>
              <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            </div>

            <div className="space-y-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={excludeTechnical}
                  onChange={(e) => setExcludeTechnical(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600"
                />
                Ocultar IP, User-Agent e cidade/UF técnica nas exportações (recomendado)
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyEligible}
                  onChange={(e) => setOnlyEligible(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600"
                />
                Exportar apenas elegíveis 18–25 completas ({rows.filter((r) => r.flag_elegivel_analise).length} de {rows.length})
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleExportWide}
                disabled={loading || rows.length === 0}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold transition-colors"
              >
                <span>1. participantes_largo.csv</span>
                <FileSpreadsheet className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleExportItems}
                disabled={loading || rows.length === 0}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white text-xs font-bold transition-colors"
              >
                <span>2. escalas_itens.csv (JASP Ômega)</span>
                <Download className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleExportTrials}
                disabled={loading || exportingTrials || rows.length === 0}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition-colors"
              >
                <span>{exportingTrials ? "Exportando..." : "3. igt_tentativas.csv (R / ρDCCA)"}</span>
                <Download className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleExportContacts}
                disabled={loading}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
              >
                <span>4. contatos_optin.csv (separado)</span>
                <Download className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3 pt-1 text-xs">
              <button type="button" onClick={downloadCodebookCSV} className="text-indigo-600 font-semibold hover:underline">
                Baixar Codebook (.csv)
              </button>
              <button type="button" onClick={downloadCodebookMarkdown} className="text-indigo-600 font-semibold hover:underline">
                Baixar Codebook (.md)
              </button>
            </div>
          </section>
        </div>

        {/* Tabela de Flags */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Conferência por Participante (sem exclusão bruta)</h3>
              <p className="text-xs text-slate-400">
                Nenhum indicador isolado basta para exclusão. Clique em "Prontuário" para auditar o caso completo.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "all", label: `Todos (${rows.length})` },
                { id: "eligible", label: `Elegíveis (${rows.filter((r) => r.flag_elegivel_analise).length})` },
                {
                  id: "flagged",
                  label: `Sinalizados (${
                    rows.filter((r) => r.flag_26_plus || r.flag_longstring_alerta || r.flag_tempo_atipico).length
                  })`,
                },
                {
                  id: "incomplete",
                  label: `Incompletos (${rows.filter((r) => !r.flag_igt_100 || !r.flag_escalas_completas).length})`,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id as any)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    filterMode === tab.id
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left text-slate-500 uppercase">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Idade</th>
                  <th className="px-4 py-3">Duração</th>
                  <th className="px-4 py-3">Escalas</th>
                  <th className="px-4 py-3">IGT</th>
                  <th className="px-4 py-3">Atenção</th>
                  <th className="px-4 py-3">Elegível 18–25</th>
                  <th className="px-4 py-3">Prontuário</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleTableRows.map((r) => (
                  <tr key={r.participant_id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-slate-700">{r.participant_id.slice(0, 8)}...</td>
                    <td className="px-4 py-3">
                      {r.age !== null ? (
                        <span className={r.flag_26_plus ? "text-amber-700 font-semibold" : "text-slate-700"}>
                          {r.age} {r.flag_26_plus ? "(26+)" : ""}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {r.participant.duration_minutes != null
                        ? `${Number(r.participant.duration_minutes).toFixed(1)} min`
                        : "-"}
                    </td>
                    <td className="px-4 py-3">
                      {r.flag_escalas_completas ? (
                        <span className="text-emerald-700 font-semibold">CSS + GAD + GSE</span>
                      ) : (
                        <span className="text-slate-400">Parcial</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {r.flag_igt_100 ? (
                        <span className="font-semibold text-indigo-700">100 ({r.igtSum?.net_total ?? 0})</span>
                      ) : (
                        <span className="text-slate-400">Pendente</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {r.flag_atencao_ok ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> OK
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {r.flag_longstring_alerta ? `Longstring (${r.longstring_css33})` : "Tempo"}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          r.flag_elegivel_analise
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {r.flag_elegivel_analise ? "Sim" : "Não"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/participante/${r.participant_id}`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Abrir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
