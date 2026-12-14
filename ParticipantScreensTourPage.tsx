import React, { useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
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
} from "lucide-react";

interface TourStepMeta {
  id: number;
  shortTitle: string;
  routeLabel: string;
}

const STEPS: TourStepMeta[] = [
  { id: 1, shortTitle: "1. Capa & Como Funciona", routeLabel: "cyber-study-usp.vercel.app/" },
  { id: 2, shortTitle: "2. TCLE & Código", routeLabel: "cyber-study-usp.vercel.app/tcle" },
  { id: 3, shortTitle: "3. Sociodemográfico", routeLabel: "cyber-study-usp.vercel.app/perfil" },
  { id: 4, shortTitle: "4. CSS-33", routeLabel: "cyber-study-usp.vercel.app/css33" },
  { id: 5, shortTitle: "5. GAD-7", routeLabel: "cyber-study-usp.vercel.app/gad7" },
  { id: 6, shortTitle: "6. GSE", routeLabel: "cyber-study-usp.vercel.app/gse" },
  { id: 7, shortTitle: "7. Jogo das Cartas (IGT)", routeLabel: "cyber-study-usp.vercel.app/igt" },
  { id: 8, shortTitle: "8. Tela Final & Devolutiva", routeLabel: "cyber-study-usp.vercel.app/resultado" },
];

const WORKFLOW_TILES = [
  { num: "1", name: "TCLE e seu código", meta: "18+ · Código anônimo" },
  { num: "2", name: "Dados Sociodemográficos", meta: "Perfil do grupo" },
  { num: "3", name: "CSS-33", meta: "33 perguntas" },
  { num: "4", name: "GAD-7", meta: "7 perguntas" },
  { num: "5", name: "GSE", meta: "10 perguntas" },
  { num: "6", name: "Jogo das cartas (IGT)", meta: "Escolha do baralho + 100 jogadas" },
];

const CSS_SAMPLES = [
  "Se eu tiver um sintoma físico inexplicável, pesquiso na internet sobre isso.",
  "Pesquisar sintomas na internet me faz ficar pensando nisso o resto do dia.",
  "Leio as mesmas páginas sobre sintomas várias vezes para ter certeza.",
];

const GAD_SAMPLES = [
  "Sentir-se nervoso(a), ansioso(a) ou muito tenso(a).",
  "Não ser capaz de impedir ou de controlar as preocupações.",
  "Preocupar-se muito com diversas coisas.",
];

const GSE_SAMPLES = [
  "Consigo sempre resolver os problemas difíceis se me esforçar bastante.",
  "Se alguém se opuser a mim, posso encontrar os meios para alcançar o que quero.",
  "É fácil para mim manter meus objetivos e alcançá-los.",
];

export default function ParticipantScreensTourPage() {
  const [stepIdx, setStepIdx] = useState(0);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [darkTheme, setDarkTheme] = useState(false);

  // Interactive demo states (no persistence)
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
              Tour Visual das Telas (`CyberStudyUSP`)
            </h2>
            <p className="text-xs text-slate-500">
              Prévia fiel de cada tela sem gravar nada no banco. Ideal para mostrar ao orientador ou colegas.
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
              <span className="text-[10px] text-slate-400">Prévia</span>
            </div>

            {/* STEP 1: HOME / APRESENTACAO */}
            {step.id === 1 && (
              <div className="text-xs">
                {/* Navy Hero */}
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

                {/* 3 summary cards */}
                <div className="p-4 sm:p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                      <p className="text-[10px] font-bold text-blue-600 uppercase">Duração média</p>
                      <p className="text-sm font-black text-slate-900 mt-0.5">25 a 30 minutos</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                      <p className="text-[10px] font-bold text-blue-600 uppercase">Privacidade e LGPD</p>
                      <p className="text-sm font-black text-slate-900 mt-0.5">Sem nome ou CPF</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                      <p className="text-[10px] font-bold text-blue-600 uppercase">Ética em pesquisa</p>
                      <p className="text-sm font-black text-slate-900 mt-0.5">Aprovado na USP</p>
                    </div>
                  </div>

                  {/* Por que este estudo */}
                  <div className="bg-[#0B1F3A] text-white rounded-xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-4 font-black text-sm">Por que este estudo</div>
                    <div className="sm:col-span-8 text-[11px] text-slate-200">
                      Investigar como a busca excessiva de sintomas na internet se relaciona à tomada de decisão sob incerteza e ao papel protetor da autoeficácia em jovens adultos brasileiros.
                    </div>
                  </div>

                  {/* Como funciona (6 tiles) */}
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
                </div>
              </div>
            )}

            {/* STEP 2: TCLE & CODIGO */}
            {step.id === 2 && (
              <div className="text-xs">
                <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-900">Termo de Consentimento</p>
                    <p className="text-[10px] text-slate-500">Etapa 1 de 6</p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold text-[11px]">
                    <Download className="w-3.5 h-3.5" />
                    Baixar TCLE (PDF)
                  </span>
                </div>

                <div className="p-4 sm:p-6 space-y-4 max-w-3xl mx-auto">
                  <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5 text-slate-700 leading-relaxed">
                    <h4 className="font-bold text-slate-900 text-sm">
                      Termo de Consentimento Livre e Esclarecido (18+ anos)
                    </h4>
                    <p>
                      <strong>1. Objetivo:</strong> avaliar a relação entre cybercondria, ansiedade, autoeficácia e tomada de decisão em jovens adultos.
                    </p>
                    <p>
                      <strong>2. Sigilo e anonimato:</strong> suas respostas são identificadas apenas por um código anônimo com sufixo aleatório; não coletamos nome completo ou CPF nos questionários.
                    </p>
                    <p>
                      <strong>3. Contatos éticos:</strong> CEP FFCLRP-USP · CAAE nº 02213126.2.0000.5407 · Parecer nº 8.941.642.
                    </p>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                    <p className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-blue-600" />
                      Crie seu código pessoal de retomada
                    </p>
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
                      <span>Seu código completo gerado:</span>
                      <strong className="font-mono text-sm">MAR0703-48</strong>
                    </div>
                    <label className="flex items-center gap-2 font-medium text-slate-800">
                      <input type="checkbox" checked readOnly className="rounded text-blue-600" />
                      Li o TCLE, tenho 18 anos ou mais e concordo em participar voluntariamente.
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: SOCIODEMOGRAFICO */}
            {step.id === 3 && (
              <div className="text-xs">
                <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-900">Dados Sociodemográficos</p>
                    <p className="text-[10px] text-slate-500">Parte 1 de 3 · Etapa 2 de 6</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="p-1.5 rounded-lg border border-slate-200 text-slate-600">
                      <ArrowDownUp className="w-3.5 h-3.5" />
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

                <div className="p-4 sm:p-6 space-y-3 max-w-2xl mx-auto">
                  <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2 text-slate-800">
                    <p className="font-bold">1. Qual é a sua idade (em anos completos)? *</p>
                    <input
                      type="text"
                      readOnly
                      value="22"
                      className="w-28 px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 font-semibold"
                    />
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2 text-slate-800">
                    <p className="font-bold">2. Com qual gênero você se identifica? *</p>
                    <div className="grid grid-cols-2 gap-2">
                      {["Mulher cisgênero", "Homem cisgênero", "Pessoa não binária", "Outro / Prefiro não dizer"].map((g, i) => (
                        <div
                          key={g}
                          className={`px-3 py-2 rounded-lg border ${
                            i === 0 ? "bg-blue-50 border-blue-500 font-semibold text-blue-900" : "border-slate-200"
                          }`}
                        >
                          {g}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2 text-slate-800">
                    <p className="font-bold">3. Estado (UF), escolaridade, renda, horas de internet e saúde</p>
                    <p className="text-[11px] text-slate-500">
                      Inclui perguntas sobre frequência de busca de sintomas online, diagnóstico prévio de condição crônica/ansiedade e uso regular de medicação.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* STEPS 4, 5, 6: CSS-33, GAD-7, GSE */}
            {(step.id === 4 || step.id === 5 || step.id === 6) && (
              <div className="text-xs">
                <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between text-slate-900">
                  <div>
                    <p className="font-bold">
                      {step.id === 4
                        ? "CSS-33 · Escala de Cybercondria"
                        : step.id === 5
                        ? "GAD-7 · Ansiedade Generalizada"
                        : "GSE · Autoeficácia Geral"}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Etapa {step.id - 1} de 6 ·{" "}
                      {step.id === 4 ? "33 itens (0-4)" : step.id === 5 ? "7 itens (0-3)" : "10 itens (1-4)"}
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

                {/* Progress bar */}
                <div className="w-full h-1.5 bg-slate-200">
                  <div
                    className="h-1.5 bg-blue-600 transition-all"
                    style={{ width: step.id === 4 ? "45%" : step.id === 5 ? "65%" : "80%" }}
                  />
                </div>

                <div className="p-4 sm:p-6 space-y-3 max-w-3xl mx-auto">
                  {(step.id === 4 ? CSS_SAMPLES : step.id === 5 ? GAD_SAMPLES : GSE_SAMPLES).map((q, qIdx) => {
                    const options =
                      step.id === 4
                        ? [
                            { v: 0, l: "0 · Nunca" },
                            { v: 1, l: "1 · Raramente" },
                            { v: 2, l: "2 · Às vezes" },
                            { v: 3, l: "3 · Freq." },
                            { v: 4, l: "4 · Sempre" },
                          ]
                        : step.id === 5
                        ? [
                            { v: 0, l: "0 · Nenhuma vez" },
                            { v: 1, l: "1 · Vários dias" },
                            { v: 2, l: "2 · Mais da metade" },
                            { v: 3, l: "3 · Quase todos os dias" },
                          ]
                        : [
                            { v: 1, l: "1 · Não é verdade" },
                            { v: 2, l: "2 · Pouco verdade" },
                            { v: 3, l: "3 · Moderadamente" },
                            { v: 4, l: "4 · Totalmente" },
                          ];

                    const currentVal =
                      step.id === 4 ? cssAnswers[qIdx] : step.id === 5 ? gadAnswers[qIdx] : gseAnswers[qIdx];

                    const setVal = (val: number) => {
                      if (step.id === 4) setCssAnswers((p) => ({ ...p, [qIdx]: val }));
                      else if (step.id === 5) setGadAnswers((p) => ({ ...p, [qIdx]: val }));
                      else setGseAnswers((p) => ({ ...p, [qIdx]: val }));
                    };

                    return (
                      <div key={q} className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5 text-slate-800">
                        <p className="font-semibold">
                          {qIdx + 1}. {q}
                        </p>
                        <div className={`grid gap-1.5 ${options.length === 5 ? "grid-cols-2 sm:grid-cols-5" : "grid-cols-2 sm:grid-cols-4"}`}>
                          {options.map((opt) => (
                            <button
                              key={opt.v}
                              type="button"
                              onClick={() => setVal(opt.v)}
                              className={`px-2 py-2 rounded-lg border text-[11px] font-medium transition-colors ${
                                currentVal === opt.v
                                  ? "bg-blue-600 text-white border-blue-600 font-bold"
                                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                              }`}
                            >
                              {opt.l}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 7: IGT MESA REAL INTERATIVA */}
            {step.id === 7 && (
              <div className="bg-[#081426] text-white p-4 sm:p-6 space-y-4 text-xs">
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

                {/* Feedback banner */}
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

                {/* 4 decks (2x2 mobile, 4 col desktop) */}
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

                {/* Centered collect button */}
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

            {/* STEP 8: RESULTADOS & COMPARTILHAMENTO */}
            {step.id === 8 && (
              <div className="bg-[#081426] text-white p-4 sm:p-6 space-y-4 text-xs">
                <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 p-4 flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-black text-sm text-white">Participação concluída! Obrigada.</h4>
                    <p className="text-slate-300 mt-0.5">
                      Suas respostas foram registradas anonimamente. Abaixo está sua devolutiva educativa.
                    </p>
                  </div>
                </div>

                {/* Scores + 5 blocks */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl bg-[#0F223D] border border-white/10 p-3">
                    <p className="text-[10px] text-slate-400">CSS-33 (0-132)</p>
                    <p className="text-base font-black text-blue-300">54</p>
                  </div>
                  <div className="rounded-xl bg-[#0F223D] border border-white/10 p-3">
                    <p className="text-[10px] text-slate-400">GAD-7 (0-21)</p>
                    <p className="text-base font-black text-amber-300">11</p>
                  </div>
                  <div className="rounded-xl bg-[#0F223D] border border-white/10 p-3">
                    <p className="text-[10px] text-slate-400">GSE (10-40)</p>
                    <p className="text-base font-black text-emerald-300">31</p>
                  </div>
                  <div className="rounded-xl bg-[#0F223D] border border-white/10 p-3">
                    <p className="text-[10px] text-slate-400">IGT Saldo Final</p>
                    <p className="text-base font-black text-emerald-300">R$ 2.450</p>
                  </div>
                </div>

                {/* 5 blocks curve */}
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

                {/* GAD-7 >= 10 alert + share */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl bg-amber-500/15 border border-amber-400/30 p-3.5 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <div className="text-[11px] text-amber-100">
                      <strong>Acolhimento ético (GAD-7 ≥ 10):</strong> não é diagnóstico, mas se estiver sentindo sobrecarga, o CVV atende 24h pelo <strong>188</strong>.
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#0F223D] border border-white/10 p-3.5 space-y-2">
                    <p className="font-bold flex items-center gap-1.5">
                      <Share2 className="w-4 h-4 text-blue-400" />
                      Compartilhar o estudo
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
