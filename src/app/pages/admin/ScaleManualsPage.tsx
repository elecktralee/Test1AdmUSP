import React, { useState } from "react";
import { useNavigate } from "react-router";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { SCALE_MANUALS } from "../../data/scaleManualsData";
import {
  BookMarked,
  Clock,
  Users,
  CheckCircle2,
  AlertTriangle,
  Database,
  Quote,
  ArrowRight,
  Layers,
  ShieldAlert,
} from "lucide-react";

export default function ScaleManualsPage() {
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState<"css33" | "gad7" | "gse" | "igt">("css33");
  const manual = SCALE_MANUALS.find((m) => m.id === activeId) || SCALE_MANUALS[0];

  const alertStyles = {
    critical: "bg-red-50 border-red-200 text-red-900",
    warning: "bg-amber-50 border-amber-200 text-amber-900",
    ok: "bg-emerald-50 border-emerald-200 text-emerald-900",
  }[manual.platformReconciliationAlert.severity];

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">
              Manuais das Escalas & Literatura Primária
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Como ler, o que fazer, faixas validadas, dados extraídos na plataforma e conciliação com os artigos originais.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => navigate("/admin/dicionario")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
            >
              Dicionário de Variáveis
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin/exportar")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
            >
              Exportar & Serviços
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Scale Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {SCALE_MANUALS.map((m) => {
            const isSel = m.id === activeId;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveId(m.id)}
                className={`text-left p-4 rounded-2xl border transition-all ${
                  isSel
                    ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                    : "bg-white border-slate-200 hover:border-indigo-300 text-slate-800"
                }`}
              >
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full inline-block mb-1.5 ${
                    isSel ? "bg-indigo-500 text-white" : "bg-indigo-50 text-indigo-700"
                  }`}
                >
                  {m.badge}
                </span>
                <p className="font-bold text-sm leading-snug">{m.name}</p>
              </button>
            );
          })}
        </div>

        {/* Selected Manual Card */}
        <div className="space-y-5">
          {/* Overview */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-black text-slate-800">{manual.name}</h3>
                <p className="text-xs text-slate-500 mt-1">
                  <strong>Autores originais:</strong> {manual.authorsOriginal} ·{" "}
                  <strong>Adaptação / Referência BR:</strong> {manual.adaptationBrazil}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  {manual.meanTime}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                  <Users className="w-3.5 h-3.5 text-slate-500" />
                  {manual.targetPopulation}
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{manual.description}</p>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Usos recomendados na literatura</p>
              <ul className="text-xs text-slate-600 space-y-1 list-disc pl-4">
                {manual.recommendedUses.map((u, idx) => (
                  <li key={idx}>{u}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* Platform vs Literature Alert */}
          <section className={`rounded-2xl border p-5 space-y-2 ${alertStyles}`}>
            <div className="flex items-center gap-2 font-bold text-sm">
              {manual.platformReconciliationAlert.severity === "ok" ? (
                <CheckCircle2 className="w-5 h-5 shrink-0" />
              ) : (
                <ShieldAlert className="w-5 h-5 shrink-0" />
              )}
              <span>{manual.platformReconciliationAlert.title}</span>
            </div>
            <ul className="text-xs space-y-1.5 pl-7 list-disc leading-relaxed">
              {manual.platformReconciliationAlert.details.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          </section>

          {/* Structure + Scoring Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Structure & Dimensions */}
            <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                <h4 className="font-bold text-slate-800 text-sm">1. Estrutura, Âncoras e Dimensões</h4>
              </div>
              <div className="text-xs space-y-2 bg-slate-50 border border-slate-100 rounded-xl p-3.5 text-slate-700">
                <p><strong>Itens / Tentativas:</strong> {manual.structure.itemsCount}</p>
                <p><strong>Formato de resposta:</strong> {manual.structure.responseFormat}</p>
                <p><strong>Janela temporal:</strong> {manual.structure.timeWindow}</p>
                <p><strong>Dimensionalidade:</strong> {manual.structure.dimensionality}</p>
              </div>
              <div className="space-y-2.5">
                {manual.dimensions.map((dim) => (
                  <div key={dim.title} className="border border-slate-200 rounded-xl p-3 text-xs">
                    <p className="font-bold text-slate-800">{dim.title}</p>
                    <p className="text-slate-600 mt-1 leading-relaxed">{dim.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Scoring & Cutoffs */}
            <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <BookMarked className="w-4 h-4 text-emerald-600" />
                <h4 className="font-bold text-slate-800 text-sm">2. Pontuação, Pontos de Corte e Referências</h4>
              </div>
              <div className="text-xs space-y-2 bg-slate-50 border border-slate-100 rounded-xl p-3.5 text-slate-700">
                <p><strong>Método:</strong> {manual.scoringAndCutoffs.method}</p>
                <p><strong>Amplitude possível:</strong> {manual.scoringAndCutoffs.range}</p>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-slate-700">Interpretação / Cutoffs:</p>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed">
                  {manual.scoringAndCutoffs.cutoffs.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>
              <div className="text-xs bg-indigo-50/70 border border-indigo-100 rounded-xl p-3.5 text-indigo-950 leading-relaxed">
                <strong>Valores descritivos de referência na literatura:</strong>{" "}
                {manual.scoringAndCutoffs.referenceValues}
              </div>
            </section>
          </div>

          {/* Psychometrics & Ethical Care */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <h4 className="font-bold text-slate-800 text-sm">3. Evidências Psicométricas Verificadas</h4>
              <ul className="text-xs text-slate-600 space-y-2 list-disc pl-4 leading-relaxed">
                {manual.psychometricEvidence.map((p, idx) => (
                  <li key={idx}>{p}</li>
                ))}
              </ul>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                4. Cuidados Éticos, Clínicos e Limitações
              </h4>
              <ul className="text-xs text-slate-600 space-y-2 list-disc pl-4 leading-relaxed">
                {manual.ethicalAndClinicalCare.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </section>
          </div>

          {/* Instruction + Extracted Variables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
              <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <Quote className="w-4 h-4 text-indigo-500" />
                5. Instrução literal exibida ao participante
              </h4>
              <blockquote className="text-xs text-slate-700 italic bg-slate-50 border-l-4 border-indigo-400 rounded-r-xl p-3.5 leading-relaxed">
                "{manual.participantInstruction}"
              </blockquote>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2.5">
              <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <Database className="w-4 h-4 text-emerald-600" />
                6. Dados extraídos na plataforma
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {manual.extractedData.datasetFiles.map((f) => (
                  <span
                    key={f}
                    className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                  >
                    {f}
                  </span>
                ))}
              </div>
              <p className="text-xs font-mono text-slate-600 bg-slate-50 border border-slate-100 rounded-xl p-2.5 leading-relaxed">
                {manual.extractedData.variables}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Como é calculado:</strong> {manual.extractedData.howComputedInCode}
              </p>
            </section>
          </div>

          {/* References */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
            <h4 className="font-bold text-slate-800 text-sm">7. Referências Primárias</h4>
            <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed">
              {manual.references.map((ref, idx) => (
                <li key={idx} className="pl-3 border-l-2 border-slate-200">
                  {ref}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}
