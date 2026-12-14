import React from "react";
import { useNavigate } from "react-router";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { Compass, AlertTriangle, ArrowRight, LineChart, GitBranch } from "lucide-react";

const ANALYSIS_RECIPES = [
  {
    badge: "H1 · Associação principal",
    question: "Maior severidade de cybercondria se associa a menos escolhas vantajosas no IGT?",
    variables: "css33_total (0 a 132) -> net_total (-100 a +100), filtrando flag_elegivel_analise = true",
    method:
      "Inspecionar histograma/Q-Q antes; usar Pearson (se linear e simétrico) ou Spearman (se assimétrico/ordinal) + correlação parcial controlando idade, escolaridade e gad7_total.",
    caution: "Relatar coeficiente, p exato, IC 95% e verificar sensibilidade com e sem casos 26+.",
  },
  {
    badge: "H2 e Moderação",
    question: "A autoeficácia (GSE) atenua o efeito da cybercondria sobre a decisão no IGT?",
    variables: "Y = net_total | X = css33_total (centralizado) | W = gse_total (centralizado) | Covariável = gad7_total",
    method:
      "Regressão linear múltipla com termo de interação CSS-33 x GSE (R: lm(), Python statsmodels ou JASP). Explorar regiões de significância com inclinações simples (+/- 1 DP) e Johnson-Neyman + bootstrap.",
    caution: "Interações exigem N bem maior que efeitos principais; conferir multicolinearidade (VIF) e resíduos.",
  },
  {
    badge: "Desfecho secundário · IGT",
    question: "Há aprendizagem ao longo dos 5 blocos do IGT e ela varia conforme CSS-33/GSE?",
    variables: "net1, net2, net3, net4, net5 (5 blocos de 20 jogadas por participante)",
    method:
      "Modelo linear misto (LMM com intercepto aleatório por participant_id e bloco como fator repetido) ou teste de Friedman no não paramétrico.",
    caution: "Não reduzir os 5 blocos só ao NET total: a transição do Bloco 1 (ambiguidade) para Blocos 3 a 5 (risco aprendido) é onde aparecem diferenças de aprendizagem.",
  },
  {
    badge: "Tempo de Resposta (TR) · IGT",
    question: "Como analisar latência (response_time_ms) e hesitação (hover_switches)?",
    variables: "response_time_ms por tentativa, input_type, device_type",
    method:
      "TR costuma ser fortemente assimétrico à direita. Usar mediana por bloco ou GLMM com família Gamma/Inversa Gaussiana, incluindo dispositivo e tipo de entrada como ruído/controle.",
    caution: "Em celular (toque), hover_switches é naturalmente próximo de zero; comparar hesitação apenas em sessões com mouse.",
  },
  {
    badge: "Psicometria · Fidedignidade",
    question: "Como reportar consistência interna das escalas na dissertação?",
    variables: "Itens brutos de CSS-33 (0 a 4), GAD-7 (0 a 3) e GSE (1 a 4)",
    method:
      "Exportar escalas_itens.csv e calcular Ômega de McDonald no JASP na amostra final. Para CSS-33, mencionar que da Silva et al. (2016) fizeram adaptação semântica sem publicar AFE/alfa.",
    caution: "Alfas exibidos em dashboards preliminares servem apenas para monitorar o piloto.",
  },
  {
    badge: "Análise adicional · Série temporal",
    question: "Onde entra o coeficiente ρDCCA (Zebende, 2011)?",
    variables: "Séries alinhadas de 100 tentativas em igt_tentativas.csv (ganho líquido, saldo acumulado, TR, escolha vantajosa)",
    method:
      "Calcular estritamente em nível intraindividual dentro da série de 100 tentativas de cada participante no R/Python. O DCCA transversal do painel é apenas exploratório.",
    caution: "Com 100 pontos, janelas viáveis ficam restritas (~4 a 25 passos); relatar como camada exploratória separada.",
  },
];

export default function AnalysisGuidePage() {
  const navigate = useNavigate();

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Como Usar nas Pesquisas</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Roteiro prático ligando cada pergunta da dissertação às variáveis exportadas para JASP, jamovi e R.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/admin/exportar")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors shadow-sm"
          >
            Ir para Exportar & Serviços
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 flex items-start gap-2.5 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <strong>Separação confirmatória vs exploratória:</strong> Definir antes do exame final dos dados qual é o desfecho primário (<code className="bg-white/70 px-1 rounded">net_total</code>), a regra de filtro (<code className="bg-white/70 px-1 rounded">flag_elegivel_analise</code>) e quais análises são exploratórias (subescalas da CSS-33, TR e ρDCCA intraindividual). Nunca aplicar ρDCCA em matrizes transversais de medida única.
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ANALYSIS_RECIPES.map((r) => (
            <div key={r.badge} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                  {r.badge}
                </span>
                <Compass className="w-4 h-4 text-slate-300" />
              </div>
              <h3 className="text-base font-bold text-slate-800 leading-snug">{r.question}</h3>
              <div className="text-xs rounded-xl bg-slate-50 border border-slate-100 p-3 font-mono text-slate-600">
                {r.variables}
              </div>
              <div className="text-xs text-slate-600 leading-relaxed">
                <strong className="text-slate-800">Análise indicada: </strong>
                {r.method}
              </div>
              <div className="text-xs text-amber-800 bg-amber-50/70 border border-amber-100 rounded-xl p-2.5 leading-relaxed">
                <strong>Cuidado: </strong>
                {r.caution}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Como usar cada aba do IGT no bloco "4. Analisar"</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              As três abas mostram o mesmo experimento em níveis diferentes de detalhe.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <p className="font-bold text-slate-800 mb-1">IGT · Desempenho & Curva</p>
              <p className="text-slate-600">
                Leitura visual e diagnóstica. Exibe a curva verde (C+D) x vermelha (A+B) da amostra e cartões individuais para abrir o Output final ou pular para o Prontuário do participante.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <p className="font-bold text-slate-800 mb-1">IGT · Blocos</p>
              <p className="text-slate-600">
                Tabela agregada por pessoa (net_total e net1..net5). Útil para checar o desfecho primário da regressão/moderação e a evolução por blocos de 20 escolhas (LMM ou Friedman).
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <p className="font-bold text-slate-800 mb-1">IGT · Tentativas</p>
              <p className="text-slate-600">
                Série temporal completa (100 linhas por pessoa com baralho, ganho, perda, TR, entrada e hover_switches). Base obrigatória para ρDCCA intraindividual e modelos de latência (TR) no R.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700">
              <LineChart className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-800 text-sm">Fluxo recomendado no dia da análise</h4>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                1) Conferir qualidade em <strong>Qualidade & Conferência</strong> e baixar o pacote pronto em <strong>Exportar & Serviços</strong>. 2) Calcular Ômega no JASP com <code className="text-slate-700">escalas_itens.csv</code>. 3) Rodar regressão/moderação no R/JASP com <code className="text-slate-700">participantes_largo.csv</code>. 4) Se usar ρDCCA intraindividual, rodar sobre <code className="text-slate-700">igt_tentativas.csv</code> no R.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate("/admin/dashboard")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex-shrink-0"
          >
            <GitBranch className="w-3.5 h-3.5" />
            Abrir Dashboard Exploratório
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}
