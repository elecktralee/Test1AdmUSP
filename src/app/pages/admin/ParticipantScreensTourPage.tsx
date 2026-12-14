import React, { useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import {
  Monitor,
  Smartphone,
  ChevronLeft,
  ChevronRight,
  Eye,
  Database,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Share2,
  MousePointerClick,
  Lock,
} from "lucide-react";

interface TourStep {
  id: number;
  title: string;
  routeLabel: string;
  duration: string;
  participantView: string;
  storedData: string[];
  designWhy: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 1,
    title: "1. Capa e Boas-vindas",
    routeLabel: "Apresentação · Etapa inicial",
    duration: "~1 min",
    participantView:
      "Mostra título do estudo, cérebro interativo ao toque, resumo em 3 cartões (duração 25-30 min, privacidade/LGPD sem nome ou CPF, aprovação CEP FFCLRP-USP), seção Como Funciona em 6 passos e critérios de participação.",
    storedData: [
      "Nenhum dado pessoal ou resposta é gravado nesta tela.",
      "Captura apenas origem opcional se o link tiver código de campanha/compartilhamento (?ref=).",
    ],
    designWhy:
      "Reduz abandono precoce ao explicar o tempo total e garantir anonimato logo no primeiro contato, além de permitir retomar depois pelo botão Retomar com meu código.",
  },
  {
    id: 2,
    title: "2. TCLE e Código Pessoal",
    routeLabel: "Consentimento · Etapa 1 de 6",
    duration: "~2 min",
    participantView:
      "Apresenta o Termo de Consentimento Livre e Esclarecido completo (18+ anos), botão para baixar PDF e criação do código anônimo de retomada (3 letras + dia 01-31 + mês 01-12 + sufixo aleatório de 2 dígitos, ex. MAR0703-48).",
    storedData: [
      "participant_id (UUID aleatório), flag_tcle = true e timestamp de aceite.",
      "Hash criptográfico do código pessoal para permitir retomada sem expor o texto original.",
    ],
    designWhy:
      "O sufixo curto aleatório de 2 dígitos evita colisão entre pessoas com iniciais e aniversário parecidos, enquanto o hash impede que o código identifique o participante na base analítica.",
  },
  {
    id: 3,
    title: "3. Dados Sociodemográficos",
    routeLabel: "Perfil · Etapa 2 de 6",
    duration: "~2 min",
    participantView:
      "Pergunta idade (em anos completos), gênero, cor/raça, religião, escolaridade, ocupação, estado civil, renda familiar aproximada, UF opcional, horas de internet, busca por saúde, diagnóstico crônico/ansiedade e medicação.",
    storedData: [
      "Variáveis sociodemográficas estruturadas + state_uf.",
      "Flags automáticas: flag_idade_18_25 (amostra principal) e flag_26_plus (coorte separada fora da análise principal).",
    ],
    designWhy:
      "Nenhum participante 18+ é bloqueado abruptamente, mas o banco separa automaticamente a faixa-alvo (18-25) dos adultos 26+ sem excluir registros brutos.",
  },
  {
    id: 4,
    title: "4. Escala de Cybercondria (CSS-33)",
    routeLabel: "Questionário 1 · Etapa 3 de 6",
    duration: "~5 min",
    participantView:
      "33 afirmações em escala de 0 (Nunca) a 4 (Sempre), com rolagem automática suave (pausável por botão com ícone) e checagem caso o participante responda de baixo para cima ou muito rápido.",
    storedData: [
      "33 itens brutos (0-4) e escore total (0-132).",
      "Subescalas (Compulsão, Sofrimento, Excessividade, Reasseguramento, Desconfiança) + tempo na etapa e flag de atenção.",
    ],
    designWhy:
      "Preserva a pontuação original 0-4 da adaptação brasileira (da Silva et al., 2016) e registra qualidade de resposta (tempo e padrão) sem interromper o participante de forma punitiva.",
  },
  {
    id: 5,
    title: "5. Ansiedade Generalizada (GAD-7)",
    routeLabel: "Questionário 2 · Etapa 4 de 6",
    duration: "~1-2 min",
    participantView:
      "7 itens sobre frequência de sintomas nas últimas 2 semanas, em escala de 0 (Nenhuma vez) a 3 (Quase todos os dias), conforme redação brasileira (Moreno et al., 2016 / Pfizer).",
    storedData: [
      "item_1..item_7 (0-3) e escore total (0-21).",
      "Sinalizador interno para GAD-7 >= 10 (sintomatologia clinicamente relevante, usada na devolutiva ética final).",
    ],
    designWhy:
      "Entra como covariável de ansiedade geral no modelo principal para isolar o efeito específico da cybercondria (CSS-33) além da ansiedade generalizada.",
  },
  {
    id: 6,
    title: "6. Autoeficácia Geral (GSE)",
    routeLabel: "Questionário 3 · Etapa 5 de 6",
    duration: "~2 min",
    participantView:
      "10 afirmações sobre percepção de capacidade de lidar com situações difíceis, pontuadas de 1 (Não é verdade) a 4 (Totalmente verdade).",
    storedData: [
      "10 itens brutos (1-4) e escore total (10-40).",
      "Tempo de conclusão da etapa para conferência de qualidade.",
    ],
    designWhy:
      "Testa a hipótese principal de moderação (CSS-33 × GSE): se maior autoeficácia amortece ou altera o impacto da cybercondria na tomada de decisão.",
  },
  {
    id: 7,
    title: "7. Iowa Gambling Task (IGT)",
    routeLabel: "Jogo de Cartas · Etapa 6 de 6",
    duration: "~8-12 min",
    participantView:
      "Saldo inicial de R$ 2.000, 4 baralhos lado a lado (PC) ou em grade 2×2 fixa sem rolagem (celular), feedback imediato de ganho/perda a cada uma das 100 escolhas e botão centralizado de coleta.",
    storedData: [
      "100 linhas por participante: deck_chosen (A-D), deck_position (1-4), gain, loss, net_gain, running_total, advantageous (0/1).",
      "Métricas motoras e temporais: response_time_ms, mouse_hovers, hover_switches e input_type (mouse/touch/keyboard).",
    ],
    designWhy:
      "Segue Bechara et al. (1994) em 5 blocos de 20 escolhas com posição contrabalanceada dos baralhos e captura dinâmica tentativa a tentativa para análise de aprendizagem e DCCA exploratória.",
  },
  {
    id: 8,
    title: "8. Tela Final, Devolutiva e Compartilhamento",
    routeLabel: "Conclusão · Pós-IGT",
    duration: "~1 min",
    participantView:
      "Exibe devolutiva educativa das escalas e curva nos 5 blocos do IGT, aviso de apoio ético/CVV se GAD-7 >= 10 (sem dar diagnóstico), convite opcional para contato futuro (em formulário separado) e cartão/link para indicar amigos.",
    storedData: [
      "Status marked completed = true.",
      "Contagem anônima de saída de compartilhamento (link vs. imagem) em study/share; e-mail/contato opt-in salvo em tabela isolada sem vínculo ao participant_id.",
    ],
    designWhy:
      "Cumpre retorno ético ao participante aprovado pelo CEP, protege o anonimato separando contatos das escalas e mede eficiência orgânica de divulgação entre participantes.",
  },
];

export default function ParticipantScreensTourPage() {
  const [stepIdx, setStepIdx] = useState(0);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [demoDeck, setDemoDeck] = useState<"A" | "B" | "C" | "D">("C");

  const step = TOUR_STEPS[stepIdx];

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">
              Tour das Telas do Participante
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Demonstração segura para apresentar ao orientador ou colegas (sem gravar nada no banco nem refazer o teste).
            </p>
          </div>

          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 self-start">
            <button
              type="button"
              onClick={() => setDevice("desktop")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                device === "desktop" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Computador
            </button>
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                device === "mobile" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Celular
            </button>
          </div>
        </div>

        {/* Step pills */}
        <div className="flex flex-wrap gap-2">
          {TOUR_STEPS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                idx === stepIdx
                  ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {s.title}
            </button>
          ))}
        </div>

        {/* Main showcase grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Mockup preview */}
          <div className="lg:col-span-7 bg-slate-100 rounded-2xl border border-slate-200 p-4 sm:p-6 flex flex-col items-center">
            <div
              className={`bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all ${
                device === "mobile" ? "w-full max-w-[340px]" : "w-full"
              }`}
            >
              {/* Mock browser top bar */}
              <div className="px-4 py-2.5 bg-slate-900 text-white flex items-center justify-between text-[11px]">
                <span className="font-semibold truncate">{step.routeLabel}</span>
                <span className="px-2 py-0.5 rounded-full bg-white/15 text-slate-100 shrink-0">
                  {step.duration} · Modo Prévia
                </span>
              </div>

              {/* Screen body */}
              <div className="p-5 space-y-4 text-xs text-slate-700 min-h-[320px] flex flex-col justify-between">
                {step.id === 1 && (
                  <div className="space-y-4">
                    <div className="rounded-xl bg-slate-900 text-white p-4 space-y-2">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-200 text-[10px] font-bold">
                        CEP APROVADO · FFCLRP-USP
                      </span>
                      <h3 className="text-base font-bold leading-snug">
                        Quando buscar sintomas online afeta suas decisões?
                      </h3>
                      <p className="text-slate-300 text-[11px]">
                        Participação anônima com questionários curtos e jogo de cartas (25-30 min).
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <p className="font-bold text-slate-800">18 a 25 anos</p>
                        <p className="text-[10px] text-slate-500">Público principal</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <p className="font-bold text-slate-800">Sem nome/CPF</p>
                        <p className="text-[10px] text-slate-500">LGPD</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <p className="font-bold text-slate-800">6 etapas</p>
                        <p className="text-[10px] text-slate-500">Com retomada</p>
                      </div>
                    </div>
                  </div>
                )}

                {step.id === 2 && (
                  <div className="space-y-3">
                    <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900">
                      <p className="font-bold">Termo de Consentimento (18+ anos)</p>
                      <p className="text-[11px] mt-1">
                        Leitura integral do TCLE, opção de download em PDF e aceite voluntário antes de qualquer coleta.
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <p className="font-bold text-slate-800 flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-slate-500" />
                        Código Pessoal de Retomada (exemplo)
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 font-mono font-bold text-slate-900">
                          MAR0703-48
                        </span>
                        <span className="text-[11px] text-slate-500">
                          3 letras + dia (01-31) + mês (01-12) + 2 dígitos
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {step.id === 3 && (
                  <div className="space-y-2.5">
                    <p className="font-bold text-slate-800">Bloco Sociodemográfico (exemplo de campos)</p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        "Idade (anos completos)",
                        "Gênero",
                        "Cor ou raça",
                        "Escolaridade",
                        "Renda familiar",
                        "UF onde mora (opcional)",
                        "Uso diário de internet",
                        "Diagnóstico / medicação",
                      ].map((item) => (
                        <div key={item} className="px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px]">
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(step.id === 4 || step.id === 5 || step.id === 6) && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>
                        {step.id === 4
                          ? "CSS-33 · 33 itens (0 a 4)"
                          : step.id === 5
                          ? "GAD-7 · 7 itens (0 a 3)"
                          : "GSE · 10 itens (1 a 4)"}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">
                        Rolagem automática pausável
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                      <p className="font-semibold text-slate-800">
                        {step.id === 4
                          ? "Ex. CSS-33: Pesquisar sintomas na internet me faz ficar pensando nisso o dia todo."
                          : step.id === 5
                          ? "Ex. GAD-7: Sentir-se nervoso(a), ansioso(a) ou muito tenso(a) nas últimas 2 semanas."
                          : "Ex. GSE: Consigo sempre resolver problemas difíceis se me esforçar bastante."}
                      </p>
                      <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5 text-center text-[10px]">
                        {(step.id === 4
                          ? ["0 Nunca", "1 Raramente", "2 Às vezes", "3 Freq.", "4 Sempre"]
                          : step.id === 5
                          ? ["0 Nenhuma", "1 Vários dias", "2 + metade", "3 Quase todo dia"]
                          : ["1 Não é verd.", "2 Pouco", "3 Moderado", "4 Totalmente"]
                        ).map((opt, idx) => (
                          <span
                            key={opt}
                            className={`py-1.5 px-1 rounded-lg border ${
                              idx === 2
                                ? "bg-blue-600 text-white border-blue-600 font-bold"
                                : "bg-white text-slate-600 border-slate-200"
                            }`}
                          >
                            {opt}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {step.id === 7 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-slate-900 text-white px-3.5 py-2 rounded-xl">
                      <span>Jogada 24 de 100 · Bloco 2</span>
                      <span className="font-bold text-emerald-300">Saldo: R$ 2.150</span>
                    </div>
                    <div className={`grid gap-2 ${device === "mobile" ? "grid-cols-2" : "grid-cols-4"}`}>
                      {(["A", "B", "C", "D"] as const).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setDemoDeck(d)}
                          className={`p-3 rounded-xl border text-center transition-all ${
                            demoDeck === d
                              ? "bg-blue-50 border-blue-500 ring-2 ring-blue-200"
                              : "bg-white border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <div className="text-base font-black text-slate-800">Baralho {d}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">Clique para simular</div>
                        </button>
                      ))}
                    </div>
                    <div className="text-center text-[11px] text-slate-600 bg-slate-50 rounded-lg py-1.5 border border-slate-200">
                      <MousePointerClick className="w-3.5 h-3.5 inline mr-1 text-blue-600" />
                      Baralho {demoDeck} selecionado na prévia (grava TR, hover e posição sem alterar o banco).
                    </div>
                  </div>
                )}

                {step.id === 8 && (
                  <div className="space-y-2.5">
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                      <div>
                        <p className="font-bold">Participação concluída + Devolutiva</p>
                        <p className="text-[11px]">Mostra escores educativos das escalas e curva nos 5 blocos do IGT.</p>
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2 text-[11px]">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                      <span>Se GAD-7 ≥ 10, exibe nota acolhedora com CVV (188) e rede de apoio, sem diagnóstico.</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 flex items-center gap-2 text-[11px]">
                      <Share2 className="w-4 h-4 shrink-0 text-blue-600" />
                      <span>Cartão de indicação (link/imagem) + opt-in de contato em tabela separada.</span>
                    </div>
                  </div>
                )}

                {/* Bottom preview footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Etapa {step.id} de {TOUR_STEPS.length}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={stepIdx === 0}
                      onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 disabled:opacity-40 hover:bg-slate-50"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Anterior
                    </button>
                    <button
                      type="button"
                      disabled={stepIdx === TOUR_STEPS.length - 1}
                      onClick={() => setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white disabled:opacity-40 hover:bg-slate-800"
                    >
                      Próxima
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Explanation cards */}
          <div className="lg:col-span-5 space-y-4">
            <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
                <Eye className="w-4 h-4" />
                O que o participante vê
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">{step.participantView}</p>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                <Database className="w-4 h-4" />
                O que é gravado no banco
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                {step.storedData.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-violet-700 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                Por que foi desenhado assim
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">{step.designWhy}</p>
            </section>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
