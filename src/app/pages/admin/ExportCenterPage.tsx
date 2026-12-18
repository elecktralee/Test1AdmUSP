import React, { useEffect, useMemo, useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { adminApi } from "../../utils/api";
import { buildUnifiedQualityRows, type ParticipantQualityRow } from "../../utils/researchFlags";
import {
  SERVICE_PRESETS,
  LAST_EXPORT_KEY,
  buildWideExport,
  buildItemsExport,
  buildTrialsExport,
  buildIncompleteTrialsExport,
  buildContactsExport,
  buildRespostasLivresExport,
  buildDCCAResultsExport,
  buildCodebookCSVText,
  buildCodebookMarkdownText,
  buildRStarterScript,
  buildPythonDPCCAScript,
  buildServiceReadme,
  formatDelimitedString,
  triggerTextDownload,
  triggerZipDownload,
  type ServicePresetId,
  type DelimiterOption,
  type MissingTokenOption,
  type BooleanFormatOption,
} from "../../utils/exportHelpers";
import { downloadCodebookCSV, downloadCodebookMarkdown } from "../../data/studyGuideData";
import {
  PackageCheck,
  RefreshCw,
  Download,
  FileSpreadsheet,
  Code2,
  ShieldAlert,
  Lock,
  Check,
  Copy,
  Eye,
  Database,
  Mail,
} from "lucide-react";

type CohortScope = "eligible" | "all" | "cohort26";

export default function ExportCenterPage() {
  const [rows, setRows] = useState<ParticipantQualityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [scope, setScope] = useState<CohortScope>("all");

  // Custom individual export settings
  const [delimiter, setDelimiter] = useState<DelimiterOption>(",");
  const [missingToken, setMissingToken] = useState<MissingTokenOption>("");
  const [booleanFormat, setBooleanFormat] = useState<BooleanFormatOption>("native");
  const [includeTechnical, setIncludeTechnical] = useState(false);

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [copiedR, setCopiedR] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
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
      setError(e?.message || "Erro ao carregar base para exportação.");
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

  const counts = useMemo(
    () => ({
      all: rows.length,
      eligible: rows.filter((r) => r.flag_elegivel_analise).length,
      cohort26: rows.filter((r) => r.flag_26_plus).length,
    }),
    [rows]
  );

  const targetRows = useMemo(() => {
    if (scope === "eligible") return rows.filter((r) => r.flag_elegivel_analise);
    if (scope === "cohort26") return rows.filter((r) => r.flag_26_plus);
    return rows;
  }, [rows, scope]);

  const scopeSuffix = scope === "eligible" ? "elegiveis_18_25" : scope === "cohort26" ? "coorte_26_mais" : "completo";

  const previewTable = useMemo(() => {
    const wide = buildWideExport(targetRows.slice(0, 5), !includeTechnical);
    return {
      headers: wide.headers.slice(0, 10),
      rows: wide.rows.map((r) => r.slice(0, 10)),
    };
  }, [targetRows, includeTechnical]);

  const handleDownloadServiceBundle = async (serviceId: ServicePresetId) => {
    const preset = SERVICE_PRESETS[serviceId];
    const dateStr = new Date().toISOString().slice(0, 10);
    setBusyKey(serviceId);
    try {
      const allTrials = await adminApi.igtTrials();
      const wideData = buildWideExport(targetRows, true);
      const itemsData = buildItemsExport(targetRows);
      const trialsData = buildTrialsExport(targetRows, allTrials);

      const wideCsv = formatDelimitedString(wideData.headers, wideData.rows, preset.format);
      const itemsCsv = formatDelimitedString(itemsData.headers, itemsData.rows, preset.format);
      const trialsCsv = formatDelimitedString(trialsData.headers, trialsData.rows, preset.format);

      const files: { name: string; content: string }[] = [
        { name: `participantes_largo_${dateStr}.csv`, content: wideCsv },
        { name: `escalas_itens_${dateStr}.csv`, content: itemsCsv },
        { name: `igt_tentativas_${dateStr}.csv`, content: trialsCsv },
        { name: `CODEBOOK_${dateStr}.csv`, content: "\ufeff" + buildCodebookCSVText() },
        { name: `CODEBOOK_${dateStr}.md`, content: buildCodebookMarkdownText() },
        {
          name: serviceId === "osf_zenodo" ? "README_DATA_DEPOSIT.md" : "README_IMPORTACAO.txt",
          content: buildServiceReadme(
            serviceId,
            dateStr,
            targetRows.length,
            targetRows.filter((r) => r.flag_elegivel_analise).length
          ),
        },
      ];

      if (serviceId === "r_studio" || serviceId === "dcca_dpcca") {
        files.push({
          name: "script_inicial_analise.R",
          content: buildRStarterScript(dateStr),
        });
      }

      if (serviceId === "dcca_dpcca") {
        const dccaRes = buildDCCAResultsExport(targetRows, allTrials);
        const dccaCsv = formatDelimitedString(dccaRes.headers, dccaRes.rows, preset.format);
        files.push(
          {
            name: `dcca_intraindividual_resultados_${dateStr}.csv`,
            content: dccaCsv,
          },
          {
            name: "script_dpcca_python.py",
            content: buildPythonDPCCAScript(dateStr),
          }
        );
      }

      triggerZipDownload(`cyberstudy_${serviceId}_${scopeSuffix}_${dateStr}.zip`, files);
      markExportNow();
    } catch (e: any) {
      alert("Erro ao montar pacote ZIP: " + (e?.message || "desconhecido"));
    } finally {
      setBusyKey(null);
    }
  };

  const handleCopyRScript = async () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    try {
      await navigator.clipboard.writeText(buildRStarterScript(dateStr));
      setCopiedR(true);
      setTimeout(() => setCopiedR(false), 2200);
    } catch {
      alert("Não foi possível copiar automaticamente.");
    }
  };

  const customFormat = {
    delimiter,
    missingToken,
    booleanFormat,
    bom: delimiter === ";" || missingToken === "",
  };

  const handleSingleWide = () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    const wide = buildWideExport(targetRows, !includeTechnical);
    triggerTextDownload(
      `participantes_largo_${scopeSuffix}_${dateStr}.csv`,
      formatDelimitedString(wide.headers, wide.rows, customFormat)
    );
    markExportNow();
  };

  const handleSingleItems = () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    const items = buildItemsExport(targetRows);
    triggerTextDownload(
      `escalas_itens_${scopeSuffix}_${dateStr}.csv`,
      formatDelimitedString(items.headers, items.rows, customFormat)
    );
    markExportNow();
  };

  const handleSingleTrials = async () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    setBusyKey("single_trials");
    try {
      const allTrials = await adminApi.igtTrials();
      const trials = buildTrialsExport(targetRows, allTrials);
      triggerTextDownload(
        `igt_tentativas_${scopeSuffix}_${dateStr}.csv`,
        formatDelimitedString(trials.headers, trials.rows, customFormat)
      );
      markExportNow();
    } catch (e: any) {
      alert("Erro ao exportar tentativas IGT: " + (e?.message || "desconhecido"));
    } finally {
      setBusyKey(null);
    }
  };

  const handleSingleIncompleteTrials = async () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    setBusyKey("single_trials_incomplete");
    try {
      const allTrials = await adminApi.igtTrials();
      const trials = buildIncompleteTrialsExport(allTrials);
      triggerTextDownload(
        `igt_tentativas_incompletas_${dateStr}.csv`,
        formatDelimitedString(trials.headers, trials.rows, customFormat)
      );
      markExportNow();
    } catch (e: any) {
      alert("Erro ao exportar tentativas incompletas: " + (e?.message || "desconhecido"));
    } finally {
      setBusyKey(null);
    }
  };

  const handleSingleDCCA = async () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    setBusyKey("single_dcca");
    try {
      const allTrials = await adminApi.igtTrials();
      const dcca = buildDCCAResultsExport(targetRows, allTrials);
      triggerTextDownload(
        `dcca_intraindividual_resultados_${scopeSuffix}_${dateStr}.csv`,
        formatDelimitedString(dcca.headers, dcca.rows, customFormat)
      );
      markExportNow();
    } catch (e: any) {
      alert("Erro ao calcular saída DCCA: " + (e?.message || "desconhecido"));
    } finally {
      setBusyKey(null);
    }
  };

  const handleSingleContacts = async () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    setBusyKey("single_contacts");
    try {
      const contacts = await adminApi.contacts();
      const data = buildContactsExport(contacts);
      triggerTextDownload(
        `contatos_optin_${dateStr}.csv`,
        formatDelimitedString(data.headers, data.rows, customFormat)
      );
      markExportNow();
    } catch (e: any) {
      alert("Erro ao exportar contatos: " + (e?.message || "desconhecido"));
    } finally {
      setBusyKey(null);
    }
  };

  const handleSingleRespostasLivres = async () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    setBusyKey("single_respostas_livres");
    try {
      const rows = await adminApi.respostasLivres();
      const data = buildRespostasLivresExport(rows);
      triggerTextDownload(
        `respostas_livres_${dateStr}.csv`,
        formatDelimitedString(data.headers, data.rows, customFormat)
      );
      markExportNow();
    } catch (e: any) {
      alert("Erro ao exportar respostas livres: " + (e?.message || "desconhecido"));
    } finally {
      setBusyKey(null);
    }
  };

  const serviceBadgeStyle: Record<ServicePresetId, string> = {
    jasp_jamovi: "bg-indigo-50 text-indigo-700 border-indigo-200",
    r_studio: "bg-sky-50 text-sky-700 border-sky-200",
    spss_excel: "bg-emerald-50 text-emerald-700 border-emerald-200",
    osf_zenodo: "bg-amber-50 text-amber-800 border-amber-200",
    dcca_dpcca: "bg-violet-50 text-violet-700 border-violet-200",
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">
              Exportação & Serviços Externos
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Um lugar único para baixar pacotes formatados prontos para JASP, jamovi, R, SPSS, Excel e OSF/Zenodo.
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
              Atualizar dados
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-sm">
            {error}
          </div>
        )}

        {/* Recorte da amostra */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">1. Escolha o recorte da amostra</h3>
              <p className="text-xs text-slate-500">
                Nada é apagado do servidor; o recorte vale apenas para os arquivos baixados nesta sessão.
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              {targetRows.length} participante{targetRows.length === 1 ? "" : "s"} selecionado{targetRows.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                id: "all" as CohortScope,
                title: "Base completa com flags",
                desc: "Mantém todos os registros e inclui colunas flag_* para filtrar no software.",
                count: counts.all,
              },
              {
                id: "eligible" as CohortScope,
                title: "Elegíveis 18-25 completas",
                desc: "Apenas quem cumpriu TCLE, 18-25 anos, escalas completas, IGT=100 e atenção OK.",
                count: counts.eligible,
              },
              {
                id: "cohort26" as CohortScope,
                title: "Coorte separada 26+",
                desc: "Apenas adultos fora da faixa 18-25 (para análise secundária separada).",
                count: counts.cohort26,
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setScope(opt.id)}
                className={`text-left p-4 rounded-xl border transition-all ${
                  scope === opt.id
                    ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/15"
                    : "border-slate-200 hover:border-slate-300 bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-sm font-bold text-slate-800">{opt.title}</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    N = {opt.count}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{opt.desc}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Pacotes prontos por servico */}
        <section className="space-y-3">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">2. Baixar pacote pronto (.zip) para um serviço</h3>
            <p className="text-xs text-slate-500">
              Cada pacote já reúne os 3 conjuntos de análise (participantes largo, itens das escalas e tentativas do IGT), o Codebook (.csv e .md) e instruções de abertura sem IP, User-Agent ou contatos.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {(Object.keys(SERVICE_PRESETS) as ServicePresetId[]).map((id) => {
              const preset = SERVICE_PRESETS[id];
              const isBusy = busyKey === id;
              return (
                <div
                  key={id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-extrabold text-slate-800 text-base">{preset.name}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">{preset.subtitle}</p>
                      </div>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap ${serviceBadgeStyle[id]}`}
                      >
                        sep: "{preset.format.delimiter}" · NA:{" "}
                        {preset.format.missingToken === "" ? "vazio" : "NA"}
                      </span>
                    </div>

                    <ol className="space-y-1.5 text-xs text-slate-600 list-decimal pl-4">
                      {preset.steps.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ol>

                    <div className="text-[11px] bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-600">
                      <span className="font-semibold text-slate-700">Observação:</span> {preset.caution}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      disabled={loading || targetRows.length === 0 || Boolean(busyKey)}
                      onClick={() => handleDownloadServiceBundle(id)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold transition-colors"
                    >
                      <PackageCheck className="w-4 h-4" />
                      {isBusy ? "Gerando .zip..." : `Baixar pacote ${preset.name} (.zip)`}
                    </button>

                    {id === "r_studio" && (
                      <button
                        type="button"
                        onClick={handleCopyRScript}
                        className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                        title="Copiar script inicial de leitura para colar no RStudio"
                      >
                        {copiedR ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedR ? "Copiado" : "Copiar R"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Exportacoes individuais & formato personalizado */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">3. Baixar arquivos avulsos (formato ajustável)</h3>
              <p className="text-xs text-slate-500">
                Escolha separador e formato de ausentes antes de baixar tabelas individuais.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              <Eye className="w-3.5 h-3.5" />
              {showPreview ? "Ocultar prévia" : "Pré-visualizar 5 primeiras linhas"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs">
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 block">Separador de colunas</span>
              <select
                value={delimiter}
                onChange={(e) => setDelimiter(e.target.value as DelimiterOption)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-700"
              >
                <option value=",">Vírgula (,) - JASP, R, OSF</option>
                <option value=";">Ponto e vírgula (;) - Excel PT-BR, SPSS</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-slate-700 block">Valor ausente (missing)</span>
              <select
                value={missingToken}
                onChange={(e) => setMissingToken(e.target.value as MissingTokenOption)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-700"
              >
                <option value="">Célula vazia - JASP, jamovi, SPSS</option>
                <option value="NA">Texto "NA" - R e ciência aberta</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-slate-700 block">Formato das flags (Sim/Não)</span>
              <select
                value={booleanFormat}
                onChange={(e) => setBooleanFormat(e.target.value as BooleanFormatOption)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-700"
              >
                <option value="native">TRUE / FALSE</option>
                <option value="numeric01">1 / 0 numérico (SPSS)</option>
              </select>
            </label>

            <label className="flex items-center gap-2 cursor-pointer self-end pb-1.5 text-slate-700 font-medium">
              <input
                type="checkbox"
                checked={includeTechnical}
                onChange={(e) => setIncludeTechnical(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600"
              />
              Incluir IP / User-Agent / Geo (apenas avulso)
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
            <button
              type="button"
              disabled={loading || targetRows.length === 0}
              onClick={handleSingleWide}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold transition-colors"
            >
              <span>participantes_largo</span>
              <FileSpreadsheet className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={loading || targetRows.length === 0}
              onClick={handleSingleItems}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white text-xs font-bold transition-colors"
            >
              <span>escalas_itens</span>
              <Database className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={loading || Boolean(busyKey) || targetRows.length === 0}
              onClick={handleSingleTrials}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition-colors"
            >
              <span>{busyKey === "single_trials" ? "Baixando..." : "igt_tentativas"}</span>
              <Code2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={loading || Boolean(busyKey)}
              onClick={handleSingleIncompleteTrials}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white text-xs font-bold transition-colors"
              title="Sessões parciais (interrompidas) — usar só para funil/abandono, fora da análise principal"
            >
              <span>{busyKey === "single_trials_incomplete" ? "Baixando..." : "igt_incompletas"}</span>
              <Download className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={loading || Boolean(busyKey) || targetRows.length === 0}
              onClick={handleSingleDCCA}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-bold transition-colors"
              title="Tabela pronta 1 linha/pessoa com rhoDCCA e DPCCA ja calculados para JASP/R"
            >
              <span>{busyKey === "single_dcca" ? "Calculando..." : "dcca_resultados"}</span>
              <Download className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                downloadCodebookCSV();
                markExportNow();
              }}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
            >
              <span>Codebook (.csv)</span>
              <Download className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                downloadCodebookMarkdown();
                markExportNow();
              }}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
            >
              <span>Codebook (.md)</span>
              <Download className="w-4 h-4" />
            </button>
          </div>

          {showPreview && previewTable.rows.length > 0 && (
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-[11px] font-mono">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    {previewTable.headers.map((h) => (
                      <th key={h} className="text-left px-3 py-2 border-b border-slate-200 whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {previewTable.rows.map((r, i) => (
                    <tr key={i}>
                      {r.map((cell, j) => (
                        <td key={j} className="px-3 py-1.5 text-slate-700 whitespace-nowrap">
                          {cell === null || cell === undefined || cell === ""
                            ? missingToken || "(vazio)"
                            : String(cell).slice(0, 24)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Contatos opt-in isolado */}
        <section className="bg-amber-50/70 rounded-2xl border border-amber-200 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-800 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                Contatos Opcionais (tabela separada study_contacts)
              </h3>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                Nunca incluído nos pacotes estatísticos nem no bundle OSF/Zenodo. Não contém participant_id nem código pessoal, garantindo impossibilidade de vínculo entre nome/e-mail e respostas.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={Boolean(busyKey)}
            onClick={handleSingleContacts}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 text-xs font-bold whitespace-nowrap transition-colors"
          >
            <Mail className="w-4 h-4" />
            {busyKey === "single_contacts" ? "Exportando..." : "Baixar contatos_optin.csv"}
          </button>
        </section>

        <section className="bg-amber-50/70 rounded-2xl border border-amber-200 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-800 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">
                Respostas em texto livre (tabela separada respostas_livres)
              </h3>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                Condição de saúde e ocupação, digitadas pelo participante (campo "campo"), opcionais. Fica fora dos pacotes estatísticos e do bundle OSF/Zenodo. Padronize em planilha à parte e una pelo participant_id só se precisar.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={Boolean(busyKey)}
            onClick={handleSingleRespostasLivres}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 text-xs font-bold whitespace-nowrap transition-colors"
          >
            <Mail className="w-4 h-4" />
            {busyKey === "single_respostas_livres" ? "Exportando..." : "Baixar respostas_livres.csv"}
          </button>
        </section>

        <div className="flex items-start gap-2.5 text-xs text-slate-500 px-1">
          <ShieldAlert className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <span>
            Lembrete ético e metodológico: confira sempre o parecer vigente do CEP antes de depositar dados em repositórios abertos e utilize apenas análises previstas como confirmatórias.
          </span>
        </div>
      </div>
    </AdminLayout>
  );
}
