import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { adminApi } from "../../utils/api";
import { buildUnifiedQualityRows, type ParticipantQualityRow } from "../../utils/researchFlags";
import {
  DEFAULT_IGT_DCCA_SCALES,
  IGT_SERIES_LABELS,
  computeParticipantIntraindividualDCCA,
  computeCohortDMC2,
  pearsonR,
  interpretRho,
  type IGTSeriesKey,
} from "../../utils/dccaMath";
import {
  SERVICE_PRESETS,
  LAST_EXPORT_KEY,
  buildDCCAResultsExport,
  buildTrialsExport,
  buildCodebookCSVText,
  buildCodebookMarkdownText,
  buildRStarterScript,
  buildPythonDPCCAScript,
  buildServiceReadme,
  formatDelimitedString,
  triggerTextDownload,
  triggerZipDownload,
} from "../../utils/exportHelpers";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";
import {
  RefreshCw,
  Download,
  PackageCheck,
  Sigma,
  AlertTriangle,
  FileUser,
  Info,
} from "lucide-react";

const SERIES_OPTIONS: IGTSeriesKey[] = [
  "advantageous",
  "response_time_ms",
  "net_gain",
  "running_total",
  "hover_switches",
];

export default function IGTDCCAPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<ParticipantQualityRow[]>([]);
  const [allTrials, setAllTrials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [xKey, setXKey] = useState<IGTSeriesKey>("advantageous");
  const [yKey, setYKey] = useState<IGTSeriesKey>("response_time_ms");
  const [zKey, setZKey] = useState<IGTSeriesKey | "none">("hover_switches");
  const [dmcYKey, setDmcYKey] = useState<IGTSeriesKey>("advantageous");
  const [dmcXKeys, setDmcXKeys] = useState<IGTSeriesKey[]>([
    "response_time_ms",
    "hover_switches",
  ]);
  const [onlyEligible, setOnlyEligible] = useState(false);
  const [selectedPid, setSelectedPid] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [parts, socio, css33, gad7, gse, igtSum, trials] = await Promise.all([
        adminApi.participants(),
        adminApi.sociodemographic(),
        adminApi.css33(),
        adminApi.gad7(),
        adminApi.gse(),
        adminApi.igtSummary(),
        adminApi.igtTrials(),
      ]);
      setRows(buildUnifiedQualityRows(parts, socio, css33, gad7, gse, igtSum));
      setAllTrials(trials || []);
    } catch (e: any) {
      setError(e?.message || "Erro ao carregar dados do IGT para ρDCCA/DPCCA.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const trialsByPid = useMemo(() => {
    const map = new Map<string, any[]>();
    for (const t of allTrials) {
      const pid = String(t?.participant_id || "");
      if (!pid) continue;
      const list = map.get(pid);
      if (list) list.push(t);
      else map.set(pid, [t]);
    }
    return map;
  }, [allTrials]);

  const activeControlZ: IGTSeriesKey | null =
    zKey === "none" || zKey === xKey || zKey === yKey ? null : zKey;

  const activeDmcXKeys = useMemo(
    () => dmcXKeys.filter((k) => k !== dmcYKey),
    [dmcXKeys, dmcYKey]
  );

  const toggleDmcPredictor = (k: IGTSeriesKey) => {
    if (k === dmcYKey) return;
    setDmcXKeys((prev) =>
      prev.includes(k) ? prev.filter((item) => item !== k) : [...prev, k]
    );
  };

  const hasDmcCollinearityRisk = useMemo(() => {
    const all = [dmcYKey, ...activeDmcXKeys];
    return (
      (all.includes("advantageous") && all.includes("net_gain")) ||
      (all.includes("running_total") && (all.includes("advantageous") || all.includes("net_gain")))
    );
  }, [dmcYKey, activeDmcXKeys]);

  const hasMechanicalZRisk =
    activeControlZ === "running_total" &&
    (xKey === "advantageous" || xKey === "net_gain" || yKey === "advantageous" || yKey === "net_gain");

  const participantResults = useMemo(() => {
    const base = onlyEligible ? rows.filter((r) => r.flag_elegivel_analise) : rows;
    const rawList = base
      .map((row) => {
        const trials = trialsByPid.get(row.participant_id) || [];
        if (trials.length < 30) return null;
        const dcca = computeParticipantIntraindividualDCCA(
          row.participant_id,
          trials,
          xKey,
          yKey,
          activeControlZ,
          DEFAULT_IGT_DCCA_SCALES
        );
        return { row, trials, dcca };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const dmcCohort = computeCohortDMC2(
      rawList.map((p) => ({ participant_id: p.row.participant_id, trials: p.trials })),
      dmcYKey,
      activeDmcXKeys,
      DEFAULT_IGT_DCCA_SCALES
    );

    return rawList.map((item) => ({
      row: item.row,
      dcca: item.dcca,
      dmc: dmcCohort.byParticipant.get(item.row.participant_id) || null,
      dmcCohortMean: dmcCohort.cohortMeanByScale,
    }));
  }, [rows, trialsByPid, onlyEligible, xKey, yKey, activeControlZ, dmcYKey, activeDmcXKeys]);

  const cohortScaleCurve = useMemo(() => {
    if (participantResults.length === 0) return [];
    return DEFAULT_IGT_DCCA_SCALES.map((s, idx) => {
      const rhos = participantResults
        .map((p) => p.dcca.scales[idx]?.rho)
        .filter((v): v is number => v !== null);
      const dpccas = participantResults
        .map((p) => p.dcca.scales[idx]?.dpcca)
        .filter((v): v is number => v !== null);
      const avg = (arr: number[]) =>
        arr.length > 0 ? +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(4) : null;
      return {
        s: `s=${s}`,
        scale: s,
        rhoMedia: avg(rhos),
        dpccaMedia: activeControlZ ? avg(dpccas) : null,
        nValid: rhos.length,
      };
    });
  }, [participantResults, activeControlZ]);

  const selectedEntry = useMemo(
    () => participantResults.find((p) => p.row.participant_id === selectedPid) || participantResults[0] || null,
    [participantResults, selectedPid]
  );

  const selectedCurve = useMemo(() => {
    if (!selectedEntry) return [];
    return selectedEntry.dcca.scales.map((sp, idx) => ({
      s: `s=${sp.scale}`,
      rho: sp.rho,
      dpcca: sp.dpcca,
      dmc2: selectedEntry.dmc?.scales[idx]?.dmc2 ?? null,
      dmc2Cohort: selectedEntry.dmcCohortMean[idx]?.dmc2Mean ?? null,
      diff: selectedEntry.dmc?.scales[idx]?.diff ?? null,
    }));
  }, [selectedEntry]);

  const cohortDmcCurve = useMemo(() => {
    if (participantResults.length === 0) return [];
    const baseMean = participantResults[0].dmcCohortMean;
    return baseMean.map((pt, idx) => ({
      s: `s=${pt.scale}`,
      dmc2Cohort: pt.dmc2Mean,
      dmc2Selected: selectedEntry?.dmc?.scales[idx]?.dmc2 ?? null,
    }));
  }, [participantResults, selectedEntry]);

  // Exploratory association between individual coupling (rhoMean / dpccaMean) and CSS-33 / GSE
  const exploratoryLinks = useMemo(() => {
    const metricKey = activeControlZ ? "dpccaMean" : "rhoMean";
    const withCSS = participantResults.filter(
      (p) => p.dcca[metricKey] !== null && p.row.css33?.total_score != null
    );
    const withGSE = participantResults.filter(
      (p) => p.dcca[metricKey] !== null && p.row.gse?.total_score != null
    );
    const rCSS =
      withCSS.length >= 4
        ? pearsonR(
            withCSS.map((p) => Number(p.row.css33.total_score)),
            withCSS.map((p) => Number(p.dcca[metricKey]))
          )
        : null;
    const rGSE =
      withGSE.length >= 4
        ? pearsonR(
            withGSE.map((p) => Number(p.row.gse.total_score)),
            withGSE.map((p) => Number(p.dcca[metricKey]))
          )
        : null;
    return { rCSS, nCSS: withCSS.length, rGSE, nGSE: withGSE.length, metricLabel: activeControlZ ? "DPCCA médio" : "ρDCCA médio" };
  }, [participantResults, activeControlZ]);

  const markExportNow = () => {
    localStorage.setItem(LAST_EXPORT_KEY, new Date().toLocaleString("pt-BR"));
  };

  const handleExportResultsCSV = () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    const targetRows = participantResults.map((p) => p.row);
    const data = buildDCCAResultsExport(
      targetRows,
      allTrials,
      xKey,
      yKey,
      activeControlZ,
      DEFAULT_IGT_DCCA_SCALES,
      dmcYKey,
      activeDmcXKeys
    );
    triggerTextDownload(
      `dcca_intraindividual_${xKey}_${yKey}_${dateStr}.csv`,
      formatDelimitedString(data.headers, data.rows, {
        delimiter: ",",
        missingToken: "NA",
        booleanFormat: "native",
        bom: false,
      })
    );
    markExportNow();
  };

  const handleExportBundleZip = () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    const targetRows = participantResults.map((p) => p.row);
    const preset = SERVICE_PRESETS.dcca_dpcca;
    const resData = buildDCCAResultsExport(
      targetRows,
      allTrials,
      xKey,
      yKey,
      activeControlZ,
      DEFAULT_IGT_DCCA_SCALES,
      dmcYKey,
      activeDmcXKeys
    );
    const trialsData = buildTrialsExport(targetRows, allTrials);
    const resCsv = formatDelimitedString(resData.headers, resData.rows, preset.format);
    const trialsCsv = formatDelimitedString(trialsData.headers, trialsData.rows, preset.format);

    triggerZipDownload(`cyberstudy_dcca_dpcca_${xKey}_${yKey}_${dateStr}.zip`, [
      { name: `dcca_intraindividual_resultados_${dateStr}.csv`, content: resCsv },
      { name: `igt_tentativas_${dateStr}.csv`, content: trialsCsv },
      { name: `CODEBOOK_${dateStr}.csv`, content: "\ufeff" + buildCodebookCSVText() },
      { name: `CODEBOOK_${dateStr}.md`, content: buildCodebookMarkdownText() },
      { name: "script_inicial_analise.R", content: buildRStarterScript(dateStr) },
      {
        name: "script_dpcca_python.py",
        content: buildPythonDPCCAScript(dateStr, xKey, yKey, activeControlZ ?? "running_total"),
      },
      {
        name: "README_DCCA_DPCCA.txt",
        content: buildServiceReadme(
          "dcca_dpcca",
          dateStr,
          targetRows.length,
          targetRows.filter((r) => r.flag_elegivel_analise).length
        ),
      },
    ]);
    markExportNow();
  };

  const avgSummary = useMemo(() => {
    const rhos = participantResults.map((p) => p.dcca.rhoMean).filter((v): v is number => v !== null);
    const dpccas = participantResults.map((p) => p.dcca.dpccaMean).filter((v): v is number => v !== null);
    const dmc2s = participantResults.map((p) => p.dmc?.dmc2Mean ?? null).filter((v): v is number => v !== null);
    const mses = participantResults.map((p) => p.dmc?.mse ?? null).filter((v): v is number => v !== null);
    const mean = (arr: number[]) => (arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : null);
    return {
      rhoAvg: mean(rhos),
      dpccaAvg: mean(dpccas),
      dmc2Avg: mean(dmc2s),
      mseAvg: mean(mses),
    };
  }, [participantResults]);

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">
              IGT · ρDCCA, DPCCA &amp; DMC²x Intraindividual
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Cálculo direto na plataforma (Zebende, 2011; Yuan et al., 2015; Ribeiro et al., 2025) sobre a série de 100 jogadas de cada participante, com saída pronta para R, Python e JASP.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={load}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
            >
              <RefreshCw className="w-4 h-4" />
              Atualizar
            </button>
            <button
              type="button"
              disabled={loading || participantResults.length === 0}
              onClick={handleExportResultsCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white text-xs font-bold"
            >
              <Download className="w-4 h-4" />
              Saída CSV
            </button>
            <button
              type="button"
              disabled={loading || participantResults.length === 0}
              onClick={handleExportBundleZip}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs"
            >
              <PackageCheck className="w-4 h-4" />
              Pacote Completo (.zip)
            </button>
          </div>
        </div>

        {/* Guide Banner */}
        <div className="bg-violet-50 border border-violet-200 rounded-2xl p-4 text-xs text-violet-900 flex items-start gap-2.5 leading-relaxed">
          <Info className="w-4 h-4 text-violet-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div>
              <strong>Diferença prática entre os três métodos (todos exploratórios):</strong>{" "}
              <strong>ρDCCA (2 séries, [-1, +1])</strong> mede coflutuação entre duas trajetórias;{" "}
              <strong>DPCCA (parcial, [-1, +1])</strong> remove a influência de uma 3ª série Z (preferencialmente <code className="bg-white/80 px-1 rounded">hover_switches</code>, evitando <code className="bg-white/80 px-1 rounded">running_total</code> por derivar das próprias escolhas);{" "}
              <strong>DMC²x (múltiplo, [0, 1])</strong> (Zebende &amp; da Silva Filho, 2018; Ribeiro et al., 2025) mede quanto múltiplas séries explicam Y, gerando <code className="bg-white/80 px-1 rounded">diff_j(s)</code> e <code className="bg-white/80 px-1 rounded">MSE(j)</code>.
            </div>
            <div>
              <strong>Cuidado inferencial:</strong> as 8 escalas (<code className="bg-white/80 px-1 rounded">s = 4..25</code>) são correlacionadas entre si e não formam 8 observações independentes; a média entre escalas é apenas resumo descritivo. A análise confirmatória principal segue via moderação CSS-33 × GSE e modelo misto por bloco/ensaio.
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-sm">{error}</div>
        )}

        {/* Series Configurator */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-bold text-slate-700 block">Série X (Comportamento)</span>
              <select
                value={xKey}
                onChange={(e) => setXKey(e.target.value as IGTSeriesKey)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-800 font-medium"
              >
                {SERIES_OPTIONS.map((k) => (
                  <option key={k} value={k}>
                    {IGT_SERIES_LABELS[k]}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-bold text-slate-700 block">Série Y (Resposta / Desfecho)</span>
              <select
                value={yKey}
                onChange={(e) => setYKey(e.target.value as IGTSeriesKey)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-800 font-medium"
              >
                {SERIES_OPTIONS.map((k) => (
                  <option key={k} value={k}>
                    {IGT_SERIES_LABELS[k]}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-bold text-slate-700 block">3ª Série de Controle Z (DPCCA parcial)</span>
              <select
                value={zKey}
                onChange={(e) => setZKey(e.target.value as IGTSeriesKey | "none")}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-800 font-medium"
              >
                <option value="none">Sem controle Z (somente ρDCCA)</option>
                {SERIES_OPTIONS.map((k) => (
                  <option key={k} value={k} disabled={k === xKey || k === yKey}>
                    Controlar por: {IGT_SERIES_LABELS[k]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <label className="space-y-1 md:w-72">
                <span className="font-bold text-slate-700 block">DMC²x · Série Dependente Y</span>
                <select
                  value={dmcYKey}
                  onChange={(e) => setDmcYKey(e.target.value as IGTSeriesKey)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-800 font-medium"
                >
                  {SERIES_OPTIONS.map((k) => (
                    <option key={k} value={k}>
                      {IGT_SERIES_LABELS[k]}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex-1 space-y-1">
                <span className="font-bold text-slate-700 block">
                  DMC²x · Séries Independentes X₁..Xₖ (evitar preditores colineares)
                </span>
                <div className="flex flex-wrap gap-2">
                  {SERIES_OPTIONS.map((k) => {
                    const disabled = k === dmcYKey;
                    const checked = activeDmcXKeys.includes(k);
                    return (
                      <label
                        key={k}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer ${
                          disabled
                            ? "opacity-40 bg-slate-50 border-slate-200 cursor-not-allowed"
                            : checked
                            ? "bg-amber-50 border-amber-300 text-amber-900 font-semibold"
                            : "bg-white border-slate-200 text-slate-600"
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={disabled}
                          checked={checked}
                          onChange={() => toggleDmcPredictor(k)}
                          className="rounded border-slate-300 text-amber-600"
                        />
                        {IGT_SERIES_LABELS[k]}
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {(hasDmcCollinearityRisk || hasMechanicalZRisk) && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-amber-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                <span>
                  Atenção a acoplamento mecânico ou colinearidade: evite combinar <strong>Escolha Vantajosa</strong> com <strong>Ganho Líquido</strong> ou usar <strong>Saldo Acumulado (running_total)</strong> como controle/preditor, pois o saldo deriva diretamente das escolhas anteriores. Prefira <strong>Tempo de Resposta</strong> e <strong>Trocas de Foco (hover_switches)</strong>.
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-slate-700 font-medium">
              <input
                type="checkbox"
                checked={onlyEligible}
                onChange={(e) => setOnlyEligible(e.target.checked)}
                className="rounded border-slate-300 text-violet-600"
              />
              Filtrar apenas elegíveis 18-25 completas ({rows.filter((r) => r.flag_elegivel_analise).length})
            </label>
            <span className="text-slate-500 font-medium">
              Participantes analisados (&gt;= 30 jogadas): <strong>{participantResults.length}</strong>
            </span>
          </div>
        </section>

        {xKey === yKey && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Selecione séries X e Y diferentes para evitar autocorrelação trivial igual a 1,000.
          </div>
        )}

        {/* KPI Cards */}
        {!loading && participantResults.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <p className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">ρDCCA Médio da Amostra</p>
              <p className="text-2xl font-black text-violet-700 mt-1">
                {avgSummary.rhoAvg !== null ? avgSummary.rhoAvg.toFixed(3) : "-"}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {avgSummary.rhoAvg !== null ? interpretRho(avgSummary.rhoAvg).label : "Sem variação suficiente"}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <p className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">
                {activeControlZ ? `DPCCA Médio | ${activeControlZ}` : "DPCCA Parcial"}
              </p>
              <p className="text-2xl font-black text-emerald-700 mt-1">
                {activeControlZ && avgSummary.dpccaAvg !== null ? avgSummary.dpccaAvg.toFixed(3) : "Desligado"}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeControlZ ? "Removida tendência local da 3ª série" : "Escolha uma série Z acima"}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <p className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">
                DMC²x Médio [0, 1]
              </p>
              <p className="text-2xl font-black text-amber-600 mt-1">
                {avgSummary.dmc2Avg !== null ? avgSummary.dmc2Avg.toFixed(3) : "-"}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                MSE médio = {avgSummary.mseAvg !== null ? avgSummary.mseAvg.toFixed(4) : "-"}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <p className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">
                {exploratoryLinks.metricLabel} × CSS-33
              </p>
              <p className="text-2xl font-black text-indigo-700 mt-1">
                {exploratoryLinks.rCSS !== null ? `r = ${exploratoryLinks.rCSS.toFixed(3)}` : "N < 4"}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Exploratório (n = {exploratoryLinks.nCSS} pareados)
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <p className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">
                {exploratoryLinks.metricLabel} × GSE
              </p>
              <p className="text-2xl font-black text-sky-700 mt-1">
                {exploratoryLinks.rGSE !== null ? `r = ${exploratoryLinks.rGSE.toFixed(3)}` : "N < 4"}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Exploratório (n = {exploratoryLinks.nGSE} pareados)
              </p>
            </div>
          </div>
        )}

        {/* Charts: Sample curve & Selected participant curve */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 text-sm">
            Calculando matrizes intraindividuais...
          </div>
        ) : participantResults.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
            <Sigma className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-600">Nenhum participante com pelo menos 30 tentativas do IGT neste recorte.</p>
            <p className="text-xs text-slate-400">Assim que houver sessões completas de IGT, os coeficientes ρDCCA e DPCCA aparecerão aqui.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
                <h3 className="font-bold text-slate-800 text-sm">
                  Curva Média Intraindividual por Escala (s = 4 a 25)
                </h3>
                <p className="text-xs text-slate-500">
                  Comparação entre ρDCCA bruto e DPCCA parcial (quando controle Z está ativo).
                </p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={cohortScaleCurve} margin={{ top: 10, right: 16, left: -8, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="s" tick={{ fontSize: 11, fill: "#475569" }} />
                      <YAxis domain={[-1, 1]} tick={{ fontSize: 11, fill: "#475569" }} />
                      <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="4 4" />
                      <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "12px" }} />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Line
                        type="monotone"
                        dataKey="rhoMedia"
                        name="ρDCCA médio"
                        stroke="#7c3aed"
                        strokeWidth={3}
                        dot={{ r: 4, fill: "#7c3aed" }}
                      />
                      {activeControlZ && (
                        <Line
                          type="monotone"
                          dataKey="dpccaMedia"
                          name={`DPCCA médio | ${activeControlZ}`}
                          stroke="#059669"
                          strokeWidth={3}
                          dot={{ r: 4, fill: "#059669" }}
                        />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">
                      Trajetória Individual · {selectedEntry?.row.participant_id.slice(0, 8)}...
                    </h3>
                    <p className="text-xs text-slate-500">
                      Clique em qualquer linha da tabela abaixo para inspecionar a curva daquela pessoa.
                    </p>
                  </div>
                  {selectedEntry && (
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/participante/${selectedEntry.row.participant_id}`)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold"
                    >
                      <FileUser size={13} />
                      Prontuário
                    </button>
                  )}
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={selectedCurve} margin={{ top: 10, right: 16, left: -8, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="s" tick={{ fontSize: 11, fill: "#475569" }} />
                      <YAxis domain={[-1, 1]} tick={{ fontSize: 11, fill: "#475569" }} />
                      <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="4 4" />
                      <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "12px" }} />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Line
                        type="monotone"
                        dataKey="rho"
                        name="ρDCCA individual"
                        stroke="#6366f1"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: "#6366f1" }}
                      />
                      {activeControlZ && (
                        <Line
                          type="monotone"
                          dataKey="dpcca"
                          name={`DPCCA | ${activeControlZ}`}
                          stroke="#10b981"
                          strokeWidth={2.5}
                          dot={{ r: 3.5, fill: "#10b981" }}
                        />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
                <h3 className="font-bold text-slate-800 text-sm">
                  DMC²x por Escala (Média da Amostra vs. Participante)
                </h3>
                <p className="text-xs text-slate-500">
                  Força explicativa conjunta [0, 1] de {activeDmcXKeys.length} preditor(es) sobre {dmcYKey} (Ribeiro et al., 2025).
                </p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={cohortDmcCurve} margin={{ top: 10, right: 16, left: -8, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="s" tick={{ fontSize: 11, fill: "#475569" }} />
                      <YAxis domain={[0, 1]} tick={{ fontSize: 11, fill: "#475569" }} />
                      <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "12px" }} />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Line
                        type="monotone"
                        dataKey="dmc2Cohort"
                        name="DMC²x médio da amostra"
                        stroke="#d97706"
                        strokeWidth={3}
                        dot={{ r: 4, fill: "#d97706" }}
                      />
                      <Line
                        type="monotone"
                        dataKey="dmc2Selected"
                        name={`DMC²x · ${selectedEntry?.row.participant_id.slice(0, 8) || ""}`}
                        stroke="#0284c7"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: "#0284c7" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
                <h3 className="font-bold text-slate-800 text-sm">
                  Assinatura de Desvio Individual diff_j(s) · {selectedEntry?.row.participant_id.slice(0, 8)}...
                </h3>
                <p className="text-xs text-slate-500">
                  Diferença DMC²x_j(s) - média da amostra (Eq. 6-7). MSE(j) ={" "}
                  <strong>{selectedEntry?.dmc?.mse != null ? selectedEntry.dmc.mse.toFixed(5) : "-"}</strong>
                </p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={selectedCurve} margin={{ top: 10, right: 16, left: -8, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="s" tick={{ fontSize: 11, fill: "#475569" }} />
                      <YAxis domain={[-0.5, 0.5]} tick={{ fontSize: 11, fill: "#475569" }} />
                      <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="4 4" />
                      <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "12px" }} />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Line
                        type="monotone"
                        dataKey="diff"
                        name="diff_j(s) individual"
                        stroke="#e11d48"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: "#e11d48" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>

            {/* Individual Table */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">Resultados Intraindividuais por Participante</h3>
                  <p className="text-xs text-slate-500">
                    Cada linha resume as 100 jogadas do participante e já traz CSS-33, GSE e IGT NET para cruzar no JASP/R.
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="text-left px-4 py-3 font-bold">ID</th>
                      <th className="text-left px-3 py-3 font-bold">Elegível</th>
                      <th className="text-right px-3 py-3 font-bold">CSS-33</th>
                      <th className="text-right px-3 py-3 font-bold">GSE</th>
                      <th className="text-right px-3 py-3 font-bold">IGT NET</th>
                      <th className="text-right px-3 py-3 font-bold">ρ(s=4)</th>
                      <th className="text-right px-3 py-3 font-bold">ρ(s=8)</th>
                      <th className="text-right px-3 py-3 font-bold">ρ(s=16)</th>
                      <th className="text-right px-3 py-3 font-bold">ρ(s=25)</th>
                      <th className="text-right px-3 py-3 font-bold text-violet-700">ρ Médio</th>
                      {activeControlZ && (
                        <th className="text-right px-3 py-3 font-bold text-emerald-700">DPCCA Médio</th>
                      )}
                      <th className="text-right px-3 py-3 font-bold text-amber-700">DMC²x Médio</th>
                      <th className="text-right px-4 py-3 font-bold text-rose-700">MSE(j)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {participantResults.map(({ row, dcca, dmc }) => {
                      const isSel = selectedEntry?.row.participant_id === row.participant_id;
                      const byScale = new Map(dcca.scales.map((sp) => [sp.scale, sp]));
                      const fmt = (v: number | null | undefined) => (v != null ? v.toFixed(3) : "-");
                      return (
                        <tr
                          key={row.participant_id}
                          onClick={() => setSelectedPid(row.participant_id)}
                          className={`cursor-pointer transition-colors ${
                            isSel ? "bg-violet-50/70" : "hover:bg-slate-50"
                          }`}
                        >
                          <td className="px-4 py-2.5 font-mono text-slate-700">{row.participant_id.slice(0, 8)}...</td>
                          <td className="px-3 py-2.5">
                            {row.flag_elegivel_analise ? (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold">
                                Sim
                              </span>
                            ) : row.flag_26_plus ? (
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-semibold">
                                26+
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">Parcial</span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-right">{row.css33?.total_score ?? "-"}</td>
                          <td className="px-3 py-2.5 text-right">{row.gse?.total_score ?? "-"}</td>
                          <td className="px-3 py-2.5 text-right font-semibold">{row.igtSum?.net_total ?? "-"}</td>
                          <td className="px-3 py-2.5 text-right font-mono">{fmt(byScale.get(4)?.rho)}</td>
                          <td className="px-3 py-2.5 text-right font-mono">{fmt(byScale.get(8)?.rho)}</td>
                          <td className="px-3 py-2.5 text-right font-mono">{fmt(byScale.get(16)?.rho)}</td>
                          <td className="px-3 py-2.5 text-right font-mono">{fmt(byScale.get(25)?.rho)}</td>
                          <td className="px-3 py-2.5 text-right font-mono font-bold text-violet-700">
                            {fmt(dcca.rhoMean)}
                          </td>
                          {activeControlZ && (
                            <td className="px-3 py-2.5 text-right font-mono font-bold text-emerald-700">
                              {fmt(dcca.dpccaMean)}
                            </td>
                          )}
                          <td className="px-3 py-2.5 text-right font-mono font-bold text-amber-700">
                            {fmt(dmc?.dmc2Mean)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-rose-700">
                            {dmc?.mse != null ? dmc.mse.toFixed(5) : "-"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
