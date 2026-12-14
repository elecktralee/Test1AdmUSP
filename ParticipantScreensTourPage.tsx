import React, { useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import {
  CSS33_ITEMS,
  CSS33_SCALE,
  GSE_ITEMS,
  GSE_SCALE,
} from "../../data/instruments";
import {
  Monitor,
  Smartphone,
  ChevronLeft,
  ChevronRight,
  Download,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Share2,
  Sun,
  Moon,
  ArrowDownUp,
  Copy,
  ChevronDown,
} from "lucide-react";

interface TourStepMeta {
  id: number;
  shortTitle: string;
  routeLabel: string;
}

const STEPS: TourStepMeta[] = [
  { id: 1, shortTitle: "1. Capa & Como Funciona", routeLabel: "cyber-study-usp.vercel.app/" },
  { id: 2, shortTitle: "2. TCLE & Código", routeLabel: "cyber-study-usp.vercel.app/tcle" },
  { id: 3, shortTitle: "3. Sociodemográfico (15)", routeLabel: "cyber-study-usp.vercel.app/perfil" },
  { id: 4, shortTitle: "4. CSS-33 (33 itens)", routeLabel: "cyber-study-usp.vercel.app/css33" },
  { id: 5, shortTitle: "5. GAD-7 (7 itens)", routeLabel: "cyber-study-usp.vercel.app/gad7" },
  { id: 6, shortTitle: "6. GSE (10 itens)", routeLabel: "cyber-study-usp.vercel.app/gse" },
  { id: 7, shortTitle: "7. Jogo das Cartas (IGT)", routeLabel: "cyber-study-usp.vercel.app/igt" },
  { id: 8, shortTitle: "8. Tela Final & Devolutiva", routeLabel: "cyber-study-usp.vercel.app/resultado" },
];

const GAD7_ITEMS = [
  "Sentir-se nervoso/a, ansioso/a ou muito tenso/a",
  "Não ser capaz de impedir ou de controlar as preocupações",
  "Preocupar-se muito com diversas coisas",
  "Dificuldade para relaxar",
  "Ficar tão agitado/a que se torna difícil permanecer sentado/a",
  "Ficar facilmente aborrecido/a ou irritado/a",
  "Sentir medo como se algo horrível fosse acontecer",
];

const GAD7_SCALE = [
  { value: 0, label: "Nenhuma vez" },
  { value: 1, label: "Vários dias" },
  { value: 2, label: "Mais da metade dos dias" },
  { value: 3, label: "Quase todos os dias" },
];

const WORKFLOW_TILES = [
  { num: "1", name: "TCLE e seu código", meta: "18+ · Código anônimo" },
  { num: "2", name: "Dados Sociodemográficos", meta: "Perfil do grupo" },
  { num: "3", name: "CSS-33", meta: "33 perguntas" },
  { num: "4", name: "GAD-7", meta: "7 perguntas" },
  { num: "5", name: "GSE", meta: "10 perguntas" },
  { num: "6", name: "Jogo das cartas (IGT)", meta: "Escolha do baralho + 100 jogadas" },
];

const FAQ_ITEMS = [
  {
    q: "Quem pode participar",
    a: "Pessoas com 18 anos ou mais que leem português. A faixa principal da análise é de 18 a 25 anos; participantes com 26 anos ou mais também podem concluir e ficam separados em coorte complementar.",
  },
  {
    q: "O que acontece com as suas respostas",
    a: "As respostas dos questionários e do jogo são armazenadas de forma anônima usando apenas um código pessoal com sufixo aleatório (sem nome completo ou CPF). Contatos opcionais para devolutiva ficam em tabela separada.",
  },
  {
    q: "Se você se sentir mal",
    a: "A participação é voluntária e pode ser interrompida a qualquer momento sem prejuízo. Ao final, se houver sinal de sobrecarga ansiosa (GAD-7 ≥ 10), são exibidas orientações acolhedoras e contatos de apoio gratuito (CVV 188).",
  },
  {
    q: "Quem faz a pesquisa",
    a: "Érica Silva Mascarenhas (Mestranda em Psicobiologia, FFCLRP-USP), sob orientação acadêmica, com aprovação do CEP FFCLRP-USP (CAAE nº 02213126.2.0000.5407 · Parecer nº 8.941.642).",
  },
];

const TCLE_SECTIONS = [
  {
    title: "1. Apresentação",
    body: "Você está sendo convidado(a) a participar da pesquisa de mestrado “Quando buscar sintomas online afeta decisões: o papel da autoeficácia na cybercondria”, conduzida na FFCLRP-USP.",
  },
  {
    title: "2. Objetivo",
    body: "Investigar como a busca excessiva por informações de saúde na internet (cybercondria) se relaciona à tomada de decisão sob incerteza e se a autoeficácia modera essa relação, controlando ansiedade generalizada.",
  },
  {
    title: "3. Procedimentos",
    body: "Podem participar pessoas com 18 anos ou mais. Em uma única sessão online (~25 a 30 min), você responderá: (1) Questionário sociodemográfico (15 itens), (2) CSS-33 (33 itens), (3) GAD-7 (7 itens), (4) GSE (10 itens) e (5) Iowa Gambling Task (100 escolhas de cartas).",
  },
  {
    title: "4. Riscos e desconfortos",
    body: "Riscos mínimos, como leve cansaço ao responder questionários ou desconforto emocional ao refletir sobre preocupações com saúde. Você pode pausar ou desistir a qualquer momento.",
  },
  {
    title: "5. Benefícios",
    body: "Não há benefício financeiro direto; ao final você recebe uma devolutiva educativa sobre seu desempenho e contribui para a compreensão científica sobre busca de sintomas online.",
  },
  {
    title: "6. Voluntariedade e recusa",
    body: "A participação é totalmente voluntária. Você pode recusar ou interromper sem qualquer penalidade ou prejuízo.",
  },
  {
    title: "7. Confidencialidade",
    body: "Não coletamos nome ou CPF nos questionários. Seu código pessoal recebe um sufixo aleatório e é protegido por hash criptográfico, conforme LGPD e Resoluções CNS nº 466/2012 e nº 510/2016.",
  },
  {
    title: "8. Ressarcimento",
    body: "A participação é gratuita e online, sem custos previstos de deslocamento ou material.",
  },
  {
    title: "9. Contatos",
    body: "Pesquisadora: Érica Silva Mascarenhas (cybercondria.usp@gmail.com). Comitê de Ética em Pesquisa (CEP FFCLRP-USP) · CAAE nº 02213126.2.0000.5407 · Parecer nº 8.941.642.",
  },
  {
    title: "10. Registro do aceite",
    body: "Ao marcar a caixa de concordância abaixo e avançar, você confirma ter 18 anos ou mais, ter lido este Termo e concordar em participar.",
  },
];

const SOCIO_PARTS: {
  partTitle: string;
  subtitle: string;
  questions: { label: string; required: boolean; options?: string[]; inputHint?: string }[];
}[] = [
  {
    partTitle: "Parte 1 · Sobre você",
    subtitle: "Informações básicas de perfil demográfico (9 perguntas).",
    questions: [
      { label: "1. Qual é a sua idade (em anos completos)?", required: true, inputHint: "Campo numérico (ex.: 22)" },
      {
        label: "2. Com qual gênero você se identifica?",
        required: true,
        options: ["Masculino", "Feminino", "Não-binário", "Outro", "Prefiro não informar"],
      },
      {
        label: "3. Como você se autodeclara em relação à sua cor ou raça?",
        required: true,
        options: ["Branco(a)", "Preto(a)", "Amarelo(a)", "Pardo(a)", "Indígena", "Prefiro não informar"],
      },
      {
        label: "4. Você segue alguma religião? Se sim, em qual grupo se encaixa?",
        required: true,
        options: [
          "Cristianismo",
          "Budismo",
          "Hinduísmo",
          "Judaísmo",
          "Sikhismo",
          "Islamismo",
          "Não sigo nenhuma religião",
          "Outro",
          "Prefiro não informar",
        ],
      },
      {
        label: "5. Qual é o seu nível de escolaridade?",
        required: true,
        options: [
          "Ensino Fundamental (completo ou incompleto)",
          "Ensino Médio (completo ou incompleto)",
          "Ensino Superior incompleto",
          "Ensino Superior completo",
          "Pós-graduação (Especialização, Mestrado, Doutorado)",
        ],
      },
      { label: "6. Ocupação atual (opcional)", required: false, inputHint: "Texto livre (ex.: Estudante, Autônomo)" },
      {
        label: "7. Qual é o seu estado civil?",
        required: true,
        options: ["Solteiro(a)", "Casado(a) / União estável", "Divorciado(a) / Separado(a)", "Viúvo(a)"],
      },
      {
        label: "8. Renda mensal familiar aproximada",
        required: true,
        options: [
          "Até R$ 1.320 (até 1 salário mínimo)",
          "R$ 1.321 a R$ 2.640 (1 a 2 SM)",
          "R$ 2.641 a R$ 5.280 (2 a 4 SM)",
          "R$ 5.281 a R$ 10.560 (4 a 8 SM)",
          "Acima de R$ 10.560 (mais de 8 SM)",
          "Prefiro não informar",
        ],
      },
      { label: "9. Em qual estado você mora atualmente? (opcional)", required: false, inputHint: "Lista das 27 UFs (AC a TO)" },
    ],
  },
  {
    partTitle: "Parte 2 · Sua saúde",
    subtitle: "Contexto de saúde e acesso a atendimento (4 perguntas).",
    questions: [
      {
        label: "10. Você possui alguma condição de saúde crônica diagnosticada?",
        required: true,
        options: ["Sim", "Não", "Prefiro não informar"],
      },
      {
        label: "11. Você já recebeu diagnóstico de transtorno de ansiedade?",
        required: true,
        options: ["Sim", "Não", "Prefiro não responder"],
      },
      {
        label: "12. Você faz uso regular de algum medicamento?",
        required: true,
        options: ["Sim", "Não", "Prefiro não informar"],
      },
      {
        label: "13. Qual é o seu principal tipo de acesso a serviços de saúde?",
        required: true,
        options: [
          "SUS exclusivamente",
          "Plano de saúde privado exclusivamente",
          "Ambos (SUS + plano de saúde privado)",
        ],
      },
    ],
  },
  {
    partTitle: "Parte 3 · Internet e saúde",
    subtitle: "Hábitos cotidianos de busca online (2 perguntas).",
    questions: [
      {
        label: "14. Quantas horas por dia, em média, você usa a internet?",
        required: true,
        options: ["Menos de 1 hora", "1 a 3 horas", "3 a 6 horas", "6 a 9 horas", "Mais de 9 horas"],
      },
      {
        label: "15. Com que frequência você busca informações de saúde na internet?",
        required: true,
        options: [
          "Raramente (menos de uma vez por mês)",
          "Às vezes (algumas vezes por mês)",
          "Frequentemente (várias vezes por semana)",
          "Sempre (praticamente todo dia)",
        ],
      },
    ],
  },
];

export default function ParticipantScreensTourPage() {
  const [stepIdx, setStepIdx] = useState(0);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [darkTheme, setDarkTheme] = useState(false);

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [tcleSubtab, setTcleSubtab] = useState<"triagem" | "termo">("termo");
  const [socioPart, setSocioPart] = useState<0 | 1 | 2>(0);

  const [cssAnswers, setCssAnswers] = useState<Record<number, number>>({ 0: 2, 1: 3 });
  const [gadAnswers, setGadAnswers] = useState<Record<number, number>>({ 0: 1, 1: 2 });
  const [gseAnswers, setGseAnswers] = useState<Record<number, number>>({ 0: 3, 1: 3 });
  const [igtTrial, setIgtTrial] = useState(24);
  const [igtBalance, setIgtBalance] = useState(2150);
  const [igtSelected, setIgtSelected] = useState<number | null>(3);
  const [igtLastOutcome, setIgtLastOutcome] = useState<{ gain: number; loss: number; net: number }>({
    gain: 50,
    loss: 0,
    net: 50,
  });

  const step = STEPS[stepIdx];

  const simulateCardClick = (pos: number) => {
    setIgtSelected(pos);
    const isHighRisk = pos === 1 || pos === 2;
    const gain = isHighRisk ? 100 : 50;
    const loss = isHighRisk ? (igtTrial % 2 === 0 ? 250 : 0) : igtTrial % 3 === 0 ? 50 : 0;
    const net = gain - loss;
    setIgtLastOutcome({ gain, loss, net });
  };

  const collectSimulatedCard = () => {
    if (igtSelected === null) return;
    setIgtBalance((b) => b + igtLastOutcome.net);
    setIgtTrial((t) => (t >= 100 ? 1 : t + 1));
    setIgtSelected(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-4 max-w-6xl mx-auto">
        {/* Top toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-800 tracking-tight">
              Tour Completo das Telas (`CyberStudyUSP`)
            </h2>
            <p className="text-xs text-slate-500">
              Todas as perguntas reais, textos integrais do TCLE, escalas completas (33 + 7 + 10 itens) e IGT em modo prévia sem gravar nada no banco.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setDevice("desktop")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  device === "desktop" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                PC
              </button>
              <button
                type="button"
                onClick={() => setDevice("mobile")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  device === "mobile" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                Celular
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-50"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Anterior
              </button>
              <button
                type="button"
                disabled={stepIdx === STEPS.length - 1}
                onClick={() => setStepIdx((i) => Math.min(STEPS.length - 1, i + 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold disabled:opacity-40 hover:bg-blue-700"
              >
                Próxima
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Step selector pills */}
        <div className="flex flex-wrap gap-1.5">
          {STEPS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                idx === stepIdx
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {s.shortTitle}
            </button>
          ))}
        </div>

        {/* Full-width browser/phone frame */}
        <div className="bg-slate-200/80 rounded-2xl border border-slate-300 p-3 sm:p-5 flex justify-center">
          <div
            className={`rounded-2xl overflow-hidden shadow-lg border border-slate-300 transition-all ${
              device === "mobile" ? "w-full max-w-[390px]" : "w-full"
            } ${darkTheme ? "bg-[#091322] text-slate-100" : "bg-[#F5F7FB] text-slate-900"}`}
          >
            {/* Simulated browser address bar */}
            <div className="bg-slate-800 text-slate-200 px-3 py-2 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
              </div>
              <span className="px-3 py-0.5 rounded bg-slate-900/80 text-slate-300 font-mono text-[10px] truncate max-w-[260px]">
                {step.routeLabel}
              </span>
              <span className="text-[10px] text-slate-400">Prévia Integral</span>
            </div>

            {/* STEP 1: HOME COMPLETA */}
            {step.id === 1 && (
              <div className="text-xs">
                <div className="bg-[#0B1F3A] text-white p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  <div className="md:col-span-7 space-y-3">
                    <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold tracking-wide text-blue-200">
                      CEP APROVADO · PARECER Nº 8.941.642
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-black leading-tight">
                      Quando buscar sintomas online afeta suas decisões?
                    </h3>
                    <p className="text-slate-300 leading-relaxed">
                      Quando buscar sintomas online afeta decisões: o papel da autoeficácia na cybercondria. Participe de forma totalmente anônima respondendo a questionários curtos e a um jogo rápido de cartas.
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <span className="px-4 py-2 rounded-xl bg-[#0070FF] text-white font-bold shadow-xs">
                        Iniciar participação →
                      </span>
                      <span className="underline text-slate-200 font-semibold">Retomar com meu código</span>
                    </div>
                  </div>
                  <div className="md:col-span-5">
                    <div className="rounded-2xl bg-[#07152B] border border-white/10 p-4 flex flex-col items-center justify-between min-h-[170px]">
                      <svg viewBox="0 0 220 130" className="w-full h-32" aria-hidden="true">
                        <g stroke="#38bdf8" strokeOpacity="0.4" strokeWidth="1.2">
                          <line x1="45" y1="65" x2="85" y2="35" />
                          <line x1="85" y1="35" x2="135" y2="32" />
                          <line x1="135" y1="32" x2="175" y2="62" />
                          <line x1="85" y1="35" x2="110" y2="75" />
                          <line x1="135" y1="32" x2="110" y2="75" />
                          <line x1="45" y1="65" x2="110" y2="75" />
                          <line x1="110" y1="75" x2="165" y2="95" />
                          <line x1="175" y1="62" x2="165" y2="95" />
                        </g>
                        {[
                          [45, 65],
                          [85, 35],
                          [135, 32],
                          [175, 62],
                          [110, 75],
                          [165, 95],
                        ].map(([cx, cy], idx) => (
                          <circle key={idx} cx={cx} cy={cy} r="4.5" fill="#e0f2fe" />
                        ))}
                      </svg>
                      <div className="w-full flex justify-between text-[10px] text-slate-400">
                        <span>CSS-33 · GAD-7 · GSE</span>
                        <span>IGT · 100 escolhas</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 sm:p-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                      <p className="text-[10px] font-bold text-blue-600 uppercase">Quem pode participar</p>
                      <p className="text-sm font-black text-slate-900 mt-0.5">18 a 25 anos (leitura em português)</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                      <p className="text-[10px] font-bold text-blue-600 uppercase">O que você vai fazer</p>
                      <p className="text-sm font-black text-slate-900 mt-0.5">Questionários e jogo de cartas</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                      <p className="text-[10px] font-bold text-blue-600 uppercase">Termo de consentimento</p>
                      <p className="text-sm font-black text-slate-900 mt-0.5">Leia antes e baixe o PDF</p>
                    </div>
                  </div>

                  <div className="bg-[#0B1F3A] text-white rounded-xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-4 font-black text-sm">Por que este estudo</div>
                    <div className="sm:col-span-8 text-[11px] text-slate-200">
                      Desenvolvido na FFCLRP-USP para investigar como a busca frequente de informações de saúde na internet se relaciona à tomada de decisão sob incerteza e à autoeficácia.
                    </div>
                  </div>

                  <div>
                    <p className="font-black text-slate-900 uppercase text-[11px] tracking-wider mb-2">
                      Como funciona · 6 etapas
                    </p>
                    <div className={`grid gap-2.5 ${device === "mobile" ? "grid-cols-2" : "grid-cols-3"}`}>
                      {WORKFLOW_TILES.map((t) => (
                        <div key={t.num} className="bg-white rounded-xl border border-slate-200 p-3">
                          <span className="inline-flex w-5 h-5 rounded-full bg-blue-50 text-blue-700 font-bold items-center justify-center text-[10px]">
                            {t.num}
                          </span>
                          <p className="font-bold text-slate-900 mt-1.5">{t.name}</p>
                          <p className="text-[10px] text-slate-500">{t.meta}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="font-black text-slate-900 uppercase text-[11px] tracking-wider">
                      Antes de começar
                    </p>
                    {FAQ_ITEMS.map((item, idx) => {
                      const isOpen = openFaq === idx;
                      return (
                        <div key={item.q} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setOpenFaq(isOpen ? null : idx)}
                            className="w-full px-4 py-2.5 flex items-center justify-between text-left font-bold text-slate-800 hover:bg-slate-50"
                          >
                            <span>{item.q}</span>
                            <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                          </button>
                          {isOpen && (
                            <div className="px-4 pb-3 text-[11px] text-slate-600 leading-relaxed border-t border-slate-100 pt-2">
                              {item.a}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="bg-[#0B1F3A] text-slate-300 rounded-xl px-4 py-3 text-[11px] flex flex-wrap justify-between gap-2">
                    <span>Aprovada pelo CEP FFCLRP/USP · CAAE nº 02213126.2.0000.5407 · Parecer nº 8.941.642</span>
                    <span>Contato: cybercondria.usp@gmail.com</span>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: TCLE INTEGRAL + TRIAGEM/CODIGO */}
            {step.id === 2 && (
              <div className="text-xs">
                <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <p className="font-bold text-slate-900">Termo de Consentimento (TCLE)</p>
                    <p className="text-[10px] text-slate-500">Etapa 1 de 6</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTcleSubtab("triagem")}
                      className={`px-2.5 py-1 rounded-lg font-semibold ${
                        tcleSubtab === "triagem" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      1/2 · Triagem e Código
                    </button>
                    <button
                      type="button"
                      onClick={() => setTcleSubtab("termo")}
                      className={`px-2.5 py-1 rounded-lg font-semibold ${
                        tcleSubtab === "termo" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      2/2 · Termo Integral (10 seções)
                    </button>
                  </div>
                </div>

                <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4">
                  {tcleSubtab === "triagem" ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                      <p className="font-bold text-slate-900 flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-blue-600" />
                        Triagem de idade e criação do código pessoal
                      </p>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                        <span className="font-semibold text-slate-800 block mb-1">Faixa etária confirmada:</span>
                        <span className="inline-block px-3 py-1 rounded-lg bg-blue-600 text-white font-semibold">
                          Tenho 18 anos ou mais
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <span className="text-[10px] text-slate-500 block mb-1">3 primeiras letras</span>
                          <div className="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-mono font-bold">MAR</div>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block mb-1">Dia (01 a 31)</span>
                          <div className="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-mono font-bold">07</div>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block mb-1">Mês (01 a 12)</span>
                          <div className="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-mono font-bold">03</div>
                        </div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 flex items-center justify-between">
                        <span>Código final com sufixo aleatório de 2 dígitos:</span>
                        <strong className="font-mono text-sm">MAR0703-48</strong>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="font-bold text-slate-900 text-sm">
                          Termo de Consentimento Livre e Esclarecido (18+ anos)
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold">
                          <Download className="w-3.5 h-3.5" />
                          Baixar PDF
                        </span>
                      </div>
                      <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1">
                        {TCLE_SECTIONS.map((sec) => (
                          <div key={sec.title} className="space-y-0.5">
                            <h4 className="font-bold text-slate-900">{sec.title}</h4>
                            <p className="text-slate-600 leading-relaxed">{sec.body}</p>
                          </div>
                        ))}
                      </div>
                      <label className="flex items-center gap-2 pt-2 border-t border-slate-100 font-semibold text-slate-800">
                        <input type="checkbox" checked readOnly className="rounded text-blue-600" />
                        Li o TCLE, tenho 18 anos ou mais e concordo em participar voluntariamente.
                      </label>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 3: TODAS AS 15 PERGUNTAS SOCIODEMOGRAFICAS */}
            {step.id === 3 && (
              <div className="text-xs">
                <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <p className="font-bold text-slate-900">Dados Sociodemográficos (15 perguntas reais)</p>
                    <p className="text-[10px] text-slate-500">
                      Parte {socioPart + 1} de 3 · Etapa 2 de 6
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {([0, 1, 2] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setSocioPart(p)}
                        className={`px-2.5 py-1 rounded-lg font-semibold ${
                          socioPart === p ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        Parte {p + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 sm:p-6 space-y-3 max-w-3xl mx-auto">
                  <div className="px-3 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-900">
                    <strong>{SOCIO_PARTS[socioPart].partTitle}</strong> · {SOCIO_PARTS[socioPart].subtitle}
                  </div>
                  <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                    {SOCIO_PARTS[socioPart].questions.map((q) => (
                      <div key={q.label} className="bg-white rounded-xl border border-slate-200 p-4 space-y-2 text-slate-800">
                        <p className="font-bold">
                          {q.label} {q.required && <span className="text-rose-500">*</span>}
                        </p>
                        {q.options ? (
                          <div className="flex flex-wrap gap-1.5">
                            {q.options.map((opt, idx) => (
                              <span
                                key={opt}
                                className={`px-2.5 py-1.5 rounded-lg border text-[11px] ${
                                  idx === 0
                                    ? "bg-blue-50 border-blue-500 text-blue-900 font-semibold"
                                    : "bg-slate-50 border-slate-200 text-slate-700"
                                }`}
                              >
                                {opt}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-[11px]">
                            {q.inputHint}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEPS 4, 5, 6: TODOS OS ITENS REAIS (33 + 7 + 10) */}
            {(step.id === 4 || step.id === 5 || step.id === 6) && (
              <div className="text-xs">
                <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between text-slate-900">
                  <div>
                    <p className="font-bold">
                      {step.id === 4
                        ? "CSS-33 · Escala de Cybercondria (todos os 33 itens)"
                        : step.id === 5
                        ? "GAD-7 · Ansiedade Generalizada (todos os 7 itens)"
                        : "GSE · Autoeficácia Geral (todos os 10 itens)"}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Etapa {step.id - 1} de 6 ·{" "}
                      {step.id === 4 ? "0 (Nunca) a 4 (Sempre)" : step.id === 5 ? "0 a 3 · últimas 2 semanas" : "1 a 4"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-semibold">
                      <ArrowDownUp className="w-3 h-3" />
                      Rolagem automática
                    </span>
                    <button
                      type="button"
                      onClick={() => setDarkTheme((d) => !d)}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600"
                    >
                      {darkTheme ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="w-full h-1.5 bg-slate-200">
                  <div
                    className="h-1.5 bg-blue-600 transition-all"
                    style={{ width: step.id === 4 ? "45%" : step.id === 5 ? "65%" : "80%" }}
                  />
                </div>

                <div className="p-4 sm:p-6 max-w-3xl mx-auto">
                  <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                    {(step.id === 4 ? CSS33_ITEMS : step.id === 5 ? GAD7_ITEMS : GSE_ITEMS).map((q, qIdx) => {
                      const options = step.id === 4 ? CSS33_SCALE : step.id === 5 ? GAD7_SCALE : GSE_SCALE;
                      const currentVal =
                        step.id === 4 ? cssAnswers[qIdx] : step.id === 5 ? gadAnswers[qIdx] : gseAnswers[qIdx];

                      const setVal = (val: number) => {
                        if (step.id === 4) setCssAnswers((p) => ({ ...p, [qIdx]: val }));
                        else if (step.id === 5) setGadAnswers((p) => ({ ...p, [qIdx]: val }));
                        else setGseAnswers((p) => ({ ...p, [qIdx]: val }));
                      };

                      return (
                        <div key={qIdx} className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2 text-slate-800">
                          <p className="font-semibold">
                            {qIdx + 1}. {q}
                          </p>
                          <div className={`grid gap-1.5 ${options.length === 5 ? "grid-cols-2 sm:grid-cols-5" : "grid-cols-2 sm:grid-cols-4"}`}>
                            {options.map((opt) => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setVal(opt.value)}
                                className={`px-2 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
                                  currentVal === opt.value
                                    ? "bg-blue-600 text-white border-blue-600 font-bold"
                                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                                }`}
                              >
                                {opt.value} · {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 7: IGT MESA REAL + INSTRUCOES */}
            {step.id === 7 && (
              <div className="bg-[#081426] text-white p-4 sm:p-6 space-y-4 text-xs">
                <div className="rounded-xl bg-[#0F223D] border border-white/10 p-3 text-slate-200 text-[11px] leading-relaxed">
                  <strong>Instrução exibida ao participante:</strong> Você começa com um empréstimo de <strong>R$ 2.000,00</strong> e fará <strong>100 escolhas</strong> entre os 4 baralhos. Alguns baralhos dão ganhos altos, mas cobram taxas maiores ao longo do tempo; outros pagam menos por jogada, mas trazem menos perdas. O objetivo é terminar com o maior saldo possível.
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0F223D] border border-white/10 rounded-xl px-4 py-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-blue-300 font-bold">
                      Iowa Gambling Task · Etapa 6 de 6
                    </p>
                    <p className="font-bold text-sm">
                      Jogada {igtTrial} de 100 · Bloco {Math.ceil(igtTrial / 20)} de 5
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-400">Saldo atual (inicial R$ 2.000)</p>
                    <p className="text-lg font-black text-emerald-400">
                      R$ {igtBalance.toLocaleString("pt-BR")}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0F223D] border border-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Última carta: <strong className="text-emerald-300">+R$ {igtLastOutcome.gain}</strong>{" "}
                    {igtLastOutcome.loss > 0 && (
                      <span className="text-rose-300 font-bold">· Taxa: -R$ {igtLastOutcome.loss}</span>
                    )}
                  </span>
                  <span
                    className={`font-black ${
                      igtLastOutcome.net >= 0 ? "text-emerald-300" : "text-rose-300"
                    }`}
                  >
                    Líquido: {igtLastOutcome.net >= 0 ? `+R$ ${igtLastOutcome.net}` : `-R$ ${Math.abs(igtLastOutcome.net)}`}
                  </span>
                </div>

                <div className={`grid gap-3 ${device === "mobile" ? "grid-cols-2" : "grid-cols-4"}`}>
                  {[1, 2, 3, 4].map((pos) => {
                    const selected = igtSelected === pos;
                    return (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => simulateCardClick(pos)}
                        className={`rounded-2xl p-4 border-2 flex flex-col items-center justify-center min-h-[120px] transition-all ${
                          selected
                            ? "bg-blue-600/30 border-blue-400 ring-4 ring-blue-500/25 scale-[1.02]"
                            : "bg-[#112747] border-white/15 hover:border-blue-400/60"
                        }`}
                      >
                        <div className="w-10 h-14 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-700 border border-white/30 flex items-center justify-center font-black text-base mb-2 shadow-sm">
                          {pos}
                        </div>
                        <span className="font-bold">Baralho {pos}</span>
                        <span className="text-[10px] text-slate-300 mt-0.5">
                          {selected ? "Selecionado" : "Clique para escolher"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    disabled={igtSelected === null}
                    onClick={collectSimulatedCard}
                    className="px-6 py-2.5 rounded-xl bg-[#0070FF] hover:bg-blue-500 disabled:opacity-40 font-bold text-white shadow-sm"
                  >
                    {igtSelected !== null ? `Coletar carta do Baralho ${igtSelected}` : "Escolha um baralho acima"}
                  </button>
                </div>
              </div>
            )}

            {/* STEP 8: RESULTADOS & COMPARTILHAMENTO COMPLETO */}
            {step.id === 8 && (
              <div className="bg-[#081426] text-white p-4 sm:p-6 space-y-4 text-xs">
                <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 p-4 flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-black text-sm text-white">Participação concluída! Obrigada.</h4>
                    <p className="text-slate-300 mt-0.5">
                      Suas respostas foram registradas anonimamente. Abaixo está sua devolutiva educativa das escalas e do jogo de cartas.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl bg-[#0F223D] border border-white/10 p-3">
                    <p className="text-[10px] text-slate-400">CSS-33 (0-132)</p>
                    <p className="text-base font-black text-blue-300">54</p>
                    <p className="text-[10px] text-slate-400">Busca moderada</p>
                  </div>
                  <div className="rounded-xl bg-[#0F223D] border border-white/10 p-3">
                    <p className="text-[10px] text-slate-400">GAD-7 (0-21)</p>
                    <p className="text-base font-black text-amber-300">11</p>
                    <p className="text-[10px] text-amber-200">Faixa moderada (≥ 10)</p>
                  </div>
                  <div className="rounded-xl bg-[#0F223D] border border-white/10 p-3">
                    <p className="text-[10px] text-slate-400">GSE (10-40)</p>
                    <p className="text-base font-black text-emerald-300">31</p>
                    <p className="text-[10px] text-slate-400">Autoeficácia elevada</p>
                  </div>
                  <div className="rounded-xl bg-[#0F223D] border border-white/10 p-3">
                    <p className="text-[10px] text-slate-400">IGT Saldo Final</p>
                    <p className="text-base font-black text-emerald-300">R$ 2.450</p>
                    <p className="text-[10px] text-slate-400">NET total = +26</p>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0F223D] border border-white/10 p-4 space-y-2">
                  <p className="font-bold text-slate-200">Desempenho por Bloco (20 escolhas cada)</p>
                  <div className="grid grid-cols-5 gap-2 text-center">
                    {[
                      { b: "Bloco 1", s: -4 },
                      { b: "Bloco 2", s: 0 },
                      { b: "Bloco 3", s: 6 },
                      { b: "Bloco 4", s: 10 },
                      { b: "Bloco 5", s: 14 },
                    ].map((bl) => (
                      <div key={bl.b} className="rounded-lg bg-[#081426] p-2 border border-white/10">
                        <p className="text-[10px] text-slate-400">{bl.b}</p>
                        <p
                          className={`font-black text-sm mt-0.5 ${
                            bl.s > 0 ? "text-emerald-400" : bl.s < 0 ? "text-rose-400" : "text-slate-300"
                          }`}
                        >
                          {bl.s > 0 ? `+${bl.s}` : bl.s}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl bg-amber-500/15 border border-amber-400/30 p-3.5 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <div className="text-[11px] text-amber-100">
                      <strong>Acolhimento ético (GAD-7 ≥ 10):</strong> este resultado não equivale a diagnóstico clínico. Se você estiver sentindo sobrecarga ou ansiedade intensa, procure um profissional de saúde ou ligue gratuitamente para o CVV (<strong>188</strong>, 24h).
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#0F223D] border border-white/10 p-3.5 space-y-2">
                    <p className="font-bold flex items-center gap-1.5">
                      <Share2 className="w-4 h-4 text-blue-400" />
                      Compartilhar o estudo &amp; contato opcional
                    </p>
                    <p className="text-[10px] text-slate-300">
                      Convite para indicar conhecidos (link ou imagem) e formulário opt-in separado (sem vínculo ao código da pesquisa).
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold text-[11px]">
                        <Copy className="w-3 h-3" />
                        Copiar link
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-slate-200 font-semibold text-[11px]">
                        <Download className="w-3 h-3" />
                        Baixar imagem
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
