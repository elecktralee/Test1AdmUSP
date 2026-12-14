import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { adminApi } from "../../utils/api";
import {
  buildUnifiedQualityRows,
  computeSummaryBlockCurves,
  type ParticipantQualityRow,
} from "../../utils/researchFlags";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Monitor,
} from "lucide-react";

function ScoreBar({
  label,
  value,
  max,
  min = 0,
  color,
  note,
  caution,
}: {
  label: string;
  value: number | null;
  max: number;
  min?: number;
  color: string;
  note: string;
  caution?: string;
}) {
  const pct =
    value === null ? 0 : Math.max(0, Math.min(100, Math.round(((value - min) / (max - min)) * 100)));
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold text-sm text-slate-800">{label}</span>
        <span className="font-mono text-sm font-black text-slate-800">
          {value !== null ? `${value} / ${max}` : "Pendente"}
        </span>
      </div>
      <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-xs text-slate-600">{note}</p>
      {caution && <p className="text-[11px] text-amber-700 font-medium">{caution}</p>}
    </div>
  );
}

export default function ParticipantDossierPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [row, setRow] = useState<ParticipantQualityRow | null>(null);
  const [trials, setTrials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    setLoading(true);
    setError("");

    Promise.all([
      adminApi.participants(),
      adminApi.sociodemographic(),
      adminApi.css33(),
      adminApi.gad7(),
      adminApi.gse(),
      adminApi.igtSummary(),
      adminApi.igtTrials(id).catch(() => []),
    ])
      .then(([parts, socio, css33, gad7, gse, igtSum, igtTrials]) => {
        if (!mounted) return;
        const unified = buildUnifiedQualityRows(parts, socio, css33, gad7, gse, igtSum);
        const found = unified.find((u) => u.participant_id === id) || null;
        if (!found) {
          setError("Participante não encontrado no banco.");
        } else {
          setRow(found);
          setTrials((igtTrials || []).slice().sort((a: any, b: any) => a.trial_number - b.trial_number));
        }
      })
      .catch((e: any) => {
        if (mounted) setError(e?.message || "Erro ao carregar prontuário.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id]);

  const blockCurve = useMemo(() => computeSummaryBlockCurves(row?.igtSum), [row]);

  const rtMedian = useMemo(() => {
    if (trials.length === 0) return null;
    const sorted = trials
      .map((t) => Number(t.response_time_ms || 0))
      .filter((v) => v > 0)
      .sort((a, b) => a - b);
    if (sorted.length === 0) return null;
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 ? Math.round((sorted[mid - 1] + sorted[mid]) / 2) : sorted[mid];
  }, [trials]);

  const totalHoverSwitches = useMemo(
    () => trials.reduce((sum, t) => sum + Number(t.hover_switches || 0), 0),
    [trials]
  );

  const fmtDate = (iso?: string | null) =>
    iso ? new Date(iso).toLocaleString("pt-BR") : "Não registrado";

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin/participants")}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar aos Participantes
          </button>
          <span className="text-xs text-slate-400">
            Código pessoal e hash não são exibidos no prontuário para preservar sigilo
          </span>
        </div>

        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
            Carregando prontuário do participante...
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-5 text-sm">{error}</div>
        )}

        {!loading && row && (
          <>
            {/* Cabeçalho */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-mono text-sm font-bold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg">
                    ID {row.participant_id.slice(0, 8)}...
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      row.participant.status === "completed"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {row.participant.status === "completed" ? "Concluído" : "Em progresso"}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      row.flag_elegivel_analise
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {row.flag_elegivel_analise ? "Elegível (18–25 completo)" : "Sinalizado para revisão"}
                  </span>
                </div>
                <div className="flex items-center gap-4 flex-wrap text-xs text-slate-500 mt-2.5">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    Duração:{" "}
                    {row.participant.duration_minutes != null
                      ? `${Number(row.participant.duration_minutes).toFixed(1)} min`
                      : "Em aberto"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Monitor className="w-3.5 h-3.5" />
                    {row.participant.device_type || "Desconhecido"} · {row.participant.browser || "Navegador"}
                  </span>
                  <span>Grupo IGT: {(row.participant.igt_group ?? 0) + 1}</span>
                  <span>Idade: {row.age !== null ? `${row.age} anos` : "Não informada"}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { ok: row.flag_tcle, label: "TCLE" },
                  { ok: row.flag_idade_18_25, label: row.flag_26_plus ? "26+ (fora faixa)" : "18–25 anos" },
                  { ok: row.flag_escalas_completas, label: "3 Escalas" },
                  { ok: row.flag_igt_100, label: "IGT 100" },
                  { ok: row.flag_atencao_ok, label: "Atenção OK" },
                ].map((b) => (
                  <span
                    key={b.label}
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                      b.ok
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                        : "bg-amber-50 border-amber-200 text-amber-800"
                    }`}
                  >
                    {b.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {b.label}
                  </span>
                ))}
              </div>
            </section>

            {/* Alertas de qualidade */}
            {(row.flag_longstring_alerta || row.flag_tempo_atipico || row.flag_26_plus) && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong>Bandeiras automáticas de revisão (nenhum critério isolado exclui automaticamente):</strong>{" "}
                  {row.flag_26_plus && "Idade >= 26 anos (coorte separada). "}
                  {row.flag_longstring_alerta &&
                    `Sequência repetida de ${row.longstring_css33} itens idênticos seguidos na CSS-33. `}
                  {row.flag_tempo_atipico && "Duração fora da janela usual (< 5 min ou > 120 min)."}
                </div>
              </div>
            )}

            {/* Linha do tempo */}
            <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                Linha do tempo das 6 etapas
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-xs">
                {[
                  { label: "Início", time: row.participant.session_start, done: Boolean(row.participant.session_start) },
                  { label: "TCLE", time: row.participant.consent_at, done: Boolean(row.participant.consent_at) },
                  { label: "Perfil", time: row.socio?.created_at, done: Boolean(row.socio) },
                  { label: "CSS-33", time: row.css33?.created_at, done: Boolean(row.css33) },
                  { label: "GAD-7", time: row.gad7?.created_at, done: Boolean(row.gad7) },
                  { label: "GSE", time: row.gse?.created_at, done: Boolean(row.gse) },
                  { label: "IGT + Fim", time: row.participant.session_end || row.igtSum?.created_at, done: Boolean(row.igtSum) },
                ].map((st) => (
                  <div
                    key={st.label}
                    className={`rounded-xl border p-2.5 ${
                      st.done ? "bg-emerald-50/70 border-emerald-200" : "bg-slate-50 border-slate-200 opacity-70"
                    }`}
                  >
                    <div className="font-bold text-slate-800">{st.label}</div>
                    <div className="text-[10px] text-slate-500 mt-1">{fmtDate(st.time)}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Escores Psicométricos */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <ScoreBar
                label="CSS-33 (Cybercondria)"
                value={row.css33 ? Number(row.css33.total_score) : null}
                min={0}
                max={132}
                color="bg-indigo-600"
                note={
                  row.css33
                    ? `Compulsão ${row.css33.score_compulsion}/28 · Sofrimento ${row.css33.score_distress}/16 · Excessividade ${row.css33.score_excess}/32 · Reasseguramento ${row.css33.score_reassurance}/16 · Desconfiança ${row.css33.score_distrust}/20.`
                    : "Etapa CSS-33 ainda não enviada."
                }
                caution="Escala 0 a 4; fidedignidade definitiva via Ômega no JASP."
              />

              <ScoreBar
                label="GAD-7 (Ansiedade)"
                value={row.gad7 ? Number(row.gad7.total_score) : null}
                min={0}
                max={21}
                color={row.gad7 && Number(row.gad7.total_score) >= 10 ? "bg-amber-500" : "bg-sky-500"}
                note={
                  row.gad7
                    ? Number(row.gad7.total_score) >= 10
                      ? "Escore >= 10: atingiu o critério ético que exibiu acolhimento e serviços gratuitos na tela final."
                      : "Abaixo do ponto de atenção (>= 10) definido no protocolo."
                    : "Etapa GAD-7 ainda não enviada."
                }
                caution="Rastreio breve (Moreno et al., 2016); nunca equivale a diagnóstico."
              />

              <ScoreBar
                label="GSE (Autoeficácia Geral)"
                value={row.gse ? Number(row.gse.total_score) : null}
                min={10}
                max={40}
                color="bg-emerald-500"
                note={
                  row.gse
                    ? "Variável moderadora (pontuação de 1 a 4 por item, faixa total 10 a 40)."
                    : "Etapa GSE ainda não enviada."
                }
              />
            </section>

            {/* IGT: Curva Verde vs Vermelha + Saldo */}
            {row.igtSum && (
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">
                        Curva por Bloco: Vantajosos (C+D) vs Desvantajosos (A+B)
                      </h3>
                      <p className="text-xs text-slate-400">
                        NET Total: {row.igtSum.net_total > 0 ? `+${row.igtSum.net_total}` : row.igtSum.net_total} · Saldo final: R$ {row.igtSum.final_balance}
                      </p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={blockCurve} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} />
                      <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: "#64748b" }} />
                      <Tooltip formatter={(v: any) => `${v}%`} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <ReferenceLine y={50} stroke="#cbd5e1" strokeDasharray="4 4" />
                      <Line
                        type="monotone"
                        dataKey="vantajosoPct"
                        name="% Baralhos Vantajosos (C+D)"
                        stroke="#16a34a"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="desvantajosoPct"
                        name="% Baralhos Desvantajosos (A+B)"
                        stroke="#dc2626"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">
                        Evolução do Saldo nas 100 Tentativas
                      </h3>
                      <p className="text-xs text-slate-400">
                        TR mediano: {rtMedian !== null ? `${rtMedian} ms` : "-"} · Trocas de foco (hover): {totalHoverSwitches}
                      </p>
                    </div>
                  </div>
                  {trials.length > 0 ? (
                    <ResponsiveContainer width="100%" height={240}>
                      <AreaChart data={trials} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="trial_number" tick={{ fontSize: 11, fill: "#64748b" }} />
                        <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                        <Tooltip formatter={(v: any) => `R$ ${v}`} />
                        <ReferenceLine y={2000} stroke="#94a3b8" strokeDasharray="4 4" />
                        <Area
                          type="monotone"
                          dataKey="running_total"
                          name="Saldo (R$)"
                          stroke="#4f46e5"
                          fill="#eef2ff"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[240px] flex items-center justify-center text-xs text-slate-400">
                      Tentativas detalhadas não disponíveis para este registro.
                    </div>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
