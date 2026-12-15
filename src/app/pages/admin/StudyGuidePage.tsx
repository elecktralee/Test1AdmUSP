import React, { useState } from "react";
import { useNavigate } from "react-router";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { PESQUISADORA, STATUS_CEP, TEMPO_ESTIMADO, TITULO_PESQUISA } from "../../config/study";
import { STUDY_STAGES_GUIDE } from "../../data/studyGuideData";
import {
  BookOpen,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Database,
  FileText,
  Sparkles,
} from "lucide-react";

export default function StudyGuidePage() {
  const navigate = useNavigate();
  const [activeStage, setActiveStage] = useState(0);
  const stage = STUDY_STAGES_GUIDE[activeStage];

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* Hero */}
        <section className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white p-4 sm:p-8 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-5">
            <div className="space-y-1.5 sm:space-y-2 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold px-2.5 py-0.5 sm:py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200">
                <BookOpen className="w-3.5 h-3.5" />
                Guia do Estudo e Leitura dos Dados
              </span>
              <h2 className="text-lg sm:text-3xl font-black tracking-tight leading-snug">{TITULO_PESQUISA}</h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-snug sm:leading-relaxed">
                {PESQUISADORA.nome} · Orientação {PESQUISADORA.orientador} · {TEMPO_ESTIMADO}
              </p>
              <p className="text-[11px] sm:text-xs text-slate-400">{STATUS_CEP}</p>
            </div>

            <div className="flex flex-wrap gap-1.5 sm:gap-2.5">
              <button
                type="button"
                onClick={() => navigate("/admin/conferir")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm"
              >
                Conferir e Exportar
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate("/admin/manuais")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold transition-colors border border-white/20"
              >
                <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Manuais
              </button>
              <button
                type="button"
                onClick={() => navigate("/admin/dicionario")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold transition-colors border border-white/15"
              >
                <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Dicionário
              </button>
            </div>
          </div>
        </section>

        {/* O que a pesquisa mede e por quê */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
          {[
            {
              tag: "Preditor (X)",
              title: "Cybercondria (CSS-33)",
              range: "33 itens · 0 a 4 · Total 0 a 132",
              text: "Avalia busca repetitiva por sintomas e impacto emocional/comportamental (da Silva et al., 2016).",
              accent: "border-indigo-200 bg-indigo-50/50",
              badge: "bg-indigo-100 text-indigo-700",
            },
            {
              tag: "Moderadora (W)",
              title: "Autoeficácia Geral (GSE)",
              range: "10 itens · 1 a 4 · Total 10 a 40",
              text: "Testa se maior confiança na própria capacidade de lidar com problemas amortece o efeito sobre a decisão.",
              accent: "border-emerald-200 bg-emerald-50/50",
              badge: "bg-emerald-100 text-emerald-700",
            },
            {
              tag: "Covariável (C)",
              title: "Ansiedade (GAD-7)",
              range: "7 itens · 0 a 3 · Total 0 a 21",
              text: "Controla ansiedade geral (Moreno et al., 2016) e aciona acolhimento automático quando escore >= 10.",
              accent: "border-sky-200 bg-sky-50/50",
              badge: "bg-sky-100 text-sky-700",
            },
            {
              tag: "Desfecho (Y)",
              title: "Decisão sob Risco (IGT)",
              range: "100 jogadas · 5 blocos de 20",
              text: "Mede preferência pelos baralhos vantajosos C+D sobre A+B via escore líquido NET = (C+D) - (A+B).",
              accent: "border-violet-200 bg-violet-50/50",
              badge: "bg-violet-100 text-violet-700",
            },
          ].map((card) => (
            <div key={card.title} className={`rounded-2xl border p-4 shadow-sm ${card.accent}`}>
              <span className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${card.badge}`}>
                {card.tag}
              </span>
              <h3 className="font-bold text-slate-800 text-base mt-2">{card.title}</h3>
              <p className="text-xs font-mono text-slate-500 mt-0.5">{card.range}</p>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">{card.text}</p>
            </div>
          ))}
        </section>

        {/* Fluxo em 6 etapas */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Fluxo Real da Coleta (6 etapas)</h3>
              <p className="text-sm text-slate-500">
                Clique em cada etapa para ver o que é gravado, o que fica fora e por que foi estruturado assim.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 sm:gap-2 mb-3 sm:mb-5">
            {STUDY_STAGES_GUIDE.map((st, idx) => {
              const active = idx === activeStage;
              return (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setActiveStage(idx)}
                  className={`p-2 sm:p-3 rounded-xl border text-left transition-all ${
                    active
                      ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <div className={`text-[10px] sm:text-[11px] font-bold ${active ? "text-indigo-200" : "text-indigo-600"}`}>
                    Etapa {st.step}
                  </div>
                  <div className="font-semibold text-[11px] sm:text-xs mt-0.5 line-clamp-2 leading-tight">{st.title}</div>
                  <div className={`text-[10px] sm:text-[11px] mt-0.5 sm:mt-1 ${active ? "text-indigo-100" : "text-slate-400"}`}>
                    {st.typicalTime}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1.5">
                O que é gravado nesta etapa
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{stage.recordsSaved}</p>
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-1.5">
                O que NÃO é gravado
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{stage.notSaved}</p>
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-700 mb-1.5">
                Por que foi feito assim
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{stage.whyThisWay}</p>
            </div>
          </div>
        </section>

        {/* Regras que moram no código + Rotina segura */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-slate-800">Regras invisíveis que moram no código</h3>
            </div>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Faixa 18–25 vs 26+:</strong> O TCLE aceita 18+, mas participantes com 26 anos ou mais são marcados automaticamente com <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">fora_faixa_alvo = true</code> para não contaminar a análise principal.
                </span>
              </li>
              <li className="flex gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Código pessoal 7+2 com hash SHA-256:</strong> Após o participante montar as 3 letras + dia e mês, o sistema adiciona sufixo aleatório de 2 dígitos e guarda apenas o hash irreversível no servidor.
                </span>
              </li>
              <li className="flex gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>IGT em 5 blocos e 4 ordens visuais:</strong> As 100 jogadas fluem continuamente e são agrupadas em 5 blocos de 20; as posições na tela variam entre 4 ordens para evitar viés de lado, mas os registros salvam sempre a identidade real A/B/C/D.
                </span>
              </li>
              <li className="flex gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Contatos 100% separados:</strong> E-mails opcionais da conclusão ficam na tabela <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">study_contacts</code> sem nenhum vínculo com <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">participant_id</code>.
                </span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                <Database className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-slate-800">Rotina da pesquisadora: o que fazer e o que evitar</h3>
            </div>

            <div className="space-y-3 text-sm">
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 space-y-1.5">
                <div className="font-bold text-emerald-800 flex items-center gap-1.5 text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  Fazer no dia a dia
                </div>
                <p className="text-emerald-900 text-xs leading-relaxed">
                  Acompanhar o funil em <strong>Conferir</strong>, baixar backup semanal em CSV + Codebook antes de qualquer mudança de fase e revisar participantes sinalizados pelo <strong>Prontuário</strong> aplicando flags sem apagar registros brutos.
                </p>
              </div>

              <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 space-y-1.5">
                <div className="font-bold text-red-800 flex items-center gap-1.5 text-xs uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4" />
                  Nunca fazer após abrir a coleta oficial
                </div>
                <p className="text-red-900 text-xs leading-relaxed">
                  Não editar valores diretamente no banco do Supabase, não excluir participantes após o início da coleta oficial (apenas usar lixeira na fase de testes do piloto) e nunca rodar ρDCCA em médias transversais.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
