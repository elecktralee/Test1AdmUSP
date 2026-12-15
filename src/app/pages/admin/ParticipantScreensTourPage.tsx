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
  {
    num: "1",
    name: "TCLE e seu código",
    meta: "18+ · Código anônimo",
    icon: (
      <svg viewBox="0 0 96 80" className="w-14 h-12" aria-hidden="true">
        <ellipse cx="50" cy="44" rx="38" ry="30" fill="#dbeafe" />
        <path stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M32 14h26l12 12v40a4 4 0 0 1-4 4H32a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4z" />
        <path stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M58 14v12h12M36 34h22M36 42h26M36 50h16" />
        <circle cx="66" cy="60" r="11" fill="#0070FF" />
        <path d="M61 60l4 4 7-8" stroke="#ffffff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    num: "2",
    name: "Dados Sociodemográficos",
    meta: "Perfil do grupo",
    icon: (
      <svg viewBox="0 0 96 80" className="w-14 h-12" aria-hidden="true">
        <ellipse cx="48" cy="44" rx="38" ry="30" fill="#dbeafe" />
        <circle stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" cx="34" cy="32" r="9" />
        <path stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M18 62c2-10 8-15 16-15s14 5 16 15" />
        <path stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M58 28h22M58 40h18M58 52h22" />
      </svg>
    ),
  },
  {
    num: "3",
    name: "CSS-33",
    meta: "33 perguntas",
    icon: (
      <svg viewBox="0 0 96 80" className="w-14 h-12" aria-hidden="true">
        <ellipse cx="48" cy="42" rx="38" ry="30" fill="#dbeafe" />
        <rect stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" x="24" y="10" width="32" height="60" rx="6" />
        <path stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M32 24h16M32 32h12" />
        <circle cx="60" cy="48" r="11" fill="#ffffff" stroke="#0070FF" strokeWidth="3.2" />
        <path d="M68 56l9 9" stroke="#0070FF" strokeWidth="3.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    num: "4",
    name: "GAD-7",
    meta: "7 perguntas",
    icon: (
      <svg viewBox="0 0 96 80" className="w-14 h-12" aria-hidden="true">
        <ellipse cx="48" cy="42" rx="38" ry="30" fill="#dbeafe" />
        <path stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M12 44c8 0 8-16 16-16s8 30 16 30 8-22 16-22 8 12 16 12 6-4 8-4" />
        <circle cx="44" cy="58" r="4.5" fill="#0070FF" />
      </svg>
    ),
  },
  {
    num: "5",
    name: "GSE",
    meta: "10 perguntas",
    icon: (
      <svg viewBox="0 0 96 80" className="w-14 h-12" aria-hidden="true">
        <ellipse cx="48" cy="44" rx="38" ry="30" fill="#dbeafe" />
        <path stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M10 68l24-34 12 16 10-12 30 30z" />
        <path stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M56 38V16" />
        <path d="M56 16h16l-4 5 4 5H56z" fill="#0070FF" />
      </svg>
    ),
  },
  {
    num: "6",
    name: "Jogo das cartas (IGT)",
    meta: "Escolha do baralho + 100 jogadas",
    icon: (
      <svg viewBox="0 0 96 80" className="w-14 h-12" aria-hidden="true">
        <ellipse cx="48" cy="44" rx="40" ry="30" fill="#dbeafe" />
        <rect x="9" y="28" width="18" height="28" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="18" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">A</text>
        <rect x="30" y="28" width="18" height="28" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="39" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">B</text>
        <rect x="51" y="24" width="18" height="28" rx="3" fill="#0070FF" stroke="#0f172a" strokeWidth="2" />
        <text x="60" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">C</text>
        <rect x="72" y="28" width="18" height="28" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="81" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">D</text>
      </svg>
    ),
  },
];

const FAQ_ITEMS = [
  {
    q: "Quem pode participar",
    paragraphs: [
      "Pessoas de 18 a 25 anos que leem português e têm acesso à internet.",
      "Não podem participar pessoas com transtorno neurológico ou psiquiátrico grave que atrapalhe a compreensão das tarefas, nem quem usa medicamento psicotrópico que afete muito a atenção ou o humor.",
    ],
  },
  {
    q: "O que acontece com as suas respostas",
    paragraphs: [
      "As respostas não levam o seu nome. Elas ficam ligadas só ao seu código pessoal, que serve para você pedir a exclusão dos dados pelo e-mail do projeto, se quiser.",
      "Os dados ficam em ambiente protegido por senha, com acesso só da equipe, por pelo menos 5 anos. Os resultados são analisados em conjunto, sem identificar ninguém.",
    ],
  },
  {
    q: "Se você se sentir mal",
    paragraphs: [
      "Algumas perguntas falam de saúde e ansiedade. Você pode pausar, pular uma pergunta ou parar quando quiser, sem nenhum prejuízo.",
      "A equipe responde pelo e-mail cybercondria.usp@gmail.com em até 3 dias úteis. Não fazemos atendimento psicológico, mas acolhemos e indicaremos um serviço de saúde.",
    ],
  },
  {
    q: "Quem faz a pesquisa",
    paragraphs: [
      "Érica Silva Mascarenhas, mestranda do Programa de Pós-Graduação em Psicobiologia da FFCLRP-USP, com orientação do Prof. Dr. José Aparecido da Silva.",
      "CEP FFCLRP-USP: (16) 3315-4811 · coetp@listas.ffclrp.usp.br.",
    ],
  },
];

const TCLE_SECTIONS = [
  {
    title: "1. Apresentação da pesquisa",
    paragraphs: [
      "Você está sendo convidado(a) a participar, de forma voluntária, da pesquisa intitulada “Quando buscar sintomas online afeta decisões: o papel da auto-eficácia na cybercondria”, desenvolvida por Érica Silva Mascarenhas, mestranda do Programa de Pós-Graduação em Psicobiologia da Universidade de São Paulo, Ribeirão Preto, sob orientação do Prof. Dr. José Aparecido da Silva.",
      "Antes de decidir sobre sua participação, leia atentamente as informações abaixo. Em caso de dúvida, não hesite em perguntar.",
    ],
  },
  {
    title: "2. Objetivo da pesquisa",
    paragraphs: [
      "Esta pesquisa tem como objetivo investigar a relação entre comportamentos de busca de informações de saúde na internet (cybercondria), a ansiedade, a autoeficácia e os processos de tomada de decisão em pessoas com 18 anos ou mais. Busca-se compreender de que forma o uso excessivo ou ansioso de fontes digitais de saúde pode influenciar julgamentos e escolhas cotidianas.",
    ],
  },
  {
    title: "3. Procedimentos",
    paragraphs: [
      "Podem participar pessoas com 18 anos ou mais. Este Termo é destinado a participantes com 18 anos ou mais. Caso concorde em participar, você realizará as etapas abaixo em uma única sessão online:",
      "1) Questionário sociodemográfico (idade, gênero, cor ou raça, religião, escolaridade, ocupação, estado civil, renda familiar aproximada, estado onde mora opcional, horas de uso da internet, frequência de busca de saúde, tipo de acesso a serviços de saúde, condição crônica diagnosticada, diagnóstico de transtorno de ansiedade e uso regular de medicamentos).",
      "2) Cyberchondria Severity Scale (CSS-33), escala de 33 itens sobre a busca de informações de saúde na internet e as reações a essa busca.",
      "3) Generalized Anxiety Disorder-7 (GAD-7), escala de 7 itens sobre sintomas de ansiedade percebidos nas últimas duas semanas.",
      "4) General Self-Efficacy Scale (GSE), escala de 10 itens sobre a confiança na própria capacidade de lidar com desafios.",
      "5) Iowa Gambling Task (IGT), tarefa em que você faz 100 escolhas entre quatro baralhos de cartas, com dinheiro fictício, tentando ganhar o máximo possível (sem envolver dinheiro real). A plataforma também registra tempos de resposta e movimentação do cursor ou toques na tela durante as escolhas.",
      "O tempo estimado de participação é de aproximadamente 25 a 30 minutos. Não há respostas certas ou erradas. A pesquisa é realizada com software desenvolvido especificamente para ela, de forma 100% online.",
    ],
  },
  {
    title: "4. Riscos e desconfortos",
    paragraphs: [
      "Esta pesquisa apresenta riscos mínimos. Algumas perguntas tratam de sua saúde, de preocupações com saúde e de sintomas de ansiedade, o que pode gerar leve desconforto emocional. A tarefa do IGT também pode causar cansaço ou frustração, por envolver perdas fictícias. Você pode pausar ou interromper sua participação a qualquer momento, sem prejuízo, e pode deixar de responder a qualquer pergunta.",
      "Caso suas respostas na escala de ansiedade (GAD-7) indiquem sintomas que merecem atenção ou se, após participar, você sentir necessidade de conversar sobre o que sentiu, a tela final exibirá orientações de acolhimento com serviços gratuitos, como a Unidade Básica de Saúde (UBS) de referência e o Centro de Psicologia Aplicada (CPA) da FFCLRP-USP (Ribeirão Preto), cujo atendimento depende da disponibilidade de vagas e demanda de cada local, não cabendo à equipe de pesquisa garanti-lo. Você também pode entrar em contato com a pesquisadora pelo e-mail cybercondria.usp@gmail.com (prazo de resposta de até 3 dias úteis), que orientará sobre encaminhamentos disponíveis, sem realização de diagnóstico ou atendimento clínico. Em situação de urgência, procure o serviço de saúde mais próximo.",
      "Por se tratar de pesquisa online, existe também um risco, embora pequeno, de violação dos dados devido às limitações das tecnologias utilizadas. Para reduzir esse risco, os dados são armazenados em ambiente protegido por senha, com acesso restrito à equipe de pesquisa. Não há coleta de amostras biológicas, nem qualquer procedimento invasivo.",
    ],
  },
  {
    title: "5. Benefícios",
    paragraphs: [
      "Sua participação contribuirá para a produção de conhecimento científico sobre saúde digital e comportamento humano. Os resultados desta pesquisa poderão subsidiar intervenções e políticas de saúde pública relacionadas ao uso responsável da internet para fins de saúde. Não há benefício direto e imediato para o(a) participante.",
    ],
  },
  {
    title: "6. Voluntariedade e direito de recusa",
    paragraphs: [
      "Sua participação é totalmente voluntária. Você tem plena liberdade para recusar-se a participar ou para retirar seu consentimento em qualquer fase da pesquisa, sem que isso acarrete qualquer penalidade, prejuízo ou constrangimento. Você dispõe de tempo para refletir sobre a participação e pode consultar outras pessoas antes de decidir.",
      "Para solicitar a exclusão de seus dados após o preenchimento, basta enviar um e-mail para cybercondria.usp@gmail.com informando seu código pessoal único (ex.: MAR0703-48). Sem esse código, poderá não ser possível localizar seu questionário individual, pois as respostas não ficam ligadas ao seu nome; nesse caso, a pesquisadora esclarecerá a impossibilidade técnica de exclusão dos dados.",
    ],
  },
  {
    title: "7. Confidencialidade e sigilo",
    paragraphs: [
      "Todas as informações fornecidas são confidenciais. Os dados serão analisados de forma agregada e nenhuma informação que permita sua identificação pessoal será divulgada. As respostas são codificadas por um número de identificação e pelo seu código pessoal único, guardado apenas como resumo irreversível (hash SHA-256), que permite retomar a participação ou solicitar a exclusão sem armazenar seu nome. Esta pesquisa não pede seu nome, CPF ou endereço residencial nas respostas do estudo; caso deseje receber o resumo dos resultados ou convites para estudos futuros ao final, o e-mail opcional é guardado em registro separado, sem vínculo com suas respostas. Os arquivos com os dados brutos serão armazenados em ambiente protegido por senha, com acesso restrito à equipe de pesquisa, e mantidos por um período mínimo de 5 (cinco) anos, conforme a Resolução CNS n.º 510/2016.",
      "Limites da confidencialidade em ambiente virtual: as respostas são transmitidas pela internet e armazenadas em servidores de empresas terceiras que oferecem os serviços de hospedagem da plataforma e de banco de dados. Ainda assim, por se tratar de ambiente virtual, não é possível garantir sigilo absoluto, havendo risco de acesso indevido ou violação dos dados, situação que, caso ocorra, será comunicada aos participantes e ao Comitê de Ética. Para maior privacidade, recomenda-se responder em dispositivo pessoal e fechar o navegador ao terminar.",
      "A plataforma também registra automaticamente informações técnicas de acesso, como tipo de dispositivo, navegador, sistema operacional, endereço IP e localização aproximada (país, estado e cidade), que servem para verificar o funcionamento do sistema, preservar a segurança da coleta e caracterizar o ambiente técnico da sessão.",
      "As perguntas sobre cor ou raça, sobre religião e sobre saúde (condições de saúde, diagnósticos e uso de medicamentos) são consideradas dados sensíveis pela Lei Geral de Proteção de Dados (Lei n.º 13.709/2018). As perguntas sobre cor ou raça e religião são usadas apenas para descrever o perfil da amostra participante, e não fazem parte das hipóteses desta pesquisa. As perguntas sobre saúde servem para descrever a amostra e para aplicar os critérios de exclusão da pesquisa. Você pode escolher a opção “Prefiro não informar” ou “Prefiro não responder” em qualquer uma delas, sem qualquer prejuízo.",
    ],
  },
  {
    title: "8. Ressarcimento e indenização",
    paragraphs: [
      "A participação nesta pesquisa não acarretará custos, nem haverá qualquer gratificação financeira. Em caso de despesas necessárias decorrentes da pesquisa, você será devidamente ressarcido pela pesquisadora responsável, mediante comprovação, como determina a Resolução CNS n.º 466/2012. Você também terá direito à indenização, caso sofra eventuais danos decorrentes da sua participação na pesquisa.",
    ],
  },
  {
    title: "9. Contatos",
    paragraphs: [
      "Pesquisadora: Érica Silva Mascarenhas · E-mail: cybercondria.usp@gmail.com · Telefone: (75) 98874-7523 · Orientador: Prof. Dr. José Aparecido da Silva.",
      "CEP FFCLRP/USP (somente dúvidas éticas ou denúncias): Av. Bandeirantes, nº 3.900 - Rua Clóvis Vieira, Casa 40, Monte Alegre, CEP 14040-901 - Ribeirão Preto - SP · Fone: (16) 3315-4811 · E-mail: coetp@listas.ffclrp.usp.br · Atendimento: seg. a sex., 13h30 às 17h30.",
      "CONEP (Comissão Nacional de Ética em Pesquisa): SEPN 510, Norte, Bloco A, 3º Andar, Ed. Ex-INAN, Brasília-DF · CEP 70750-521 · Tel.: (61) 3315-5878/5879.",
    ],
  },
  {
    title: "10. Registro do consentimento",
    paragraphs: [
      "Por se tratar de pesquisa online, o consentimento será registrado digitalmente. Ao marcar a opção abaixo e clicar no botão “SIM, ACEITO PARTICIPAR”, você estará manifestando seu consentimento para participar, de forma voluntária, após a leitura das informações contidas neste Termo.",
    ],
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
          "Católica",
          "Evangélica/protestante",
          "Espírita",
          "Umbanda",
          "Candomblé",
          "Outra religião de matriz africana",
          "Judaica",
          "Islâmica",
          "Budista",
          "Hinduísta",
          "Outra",
          "Não sigo nenhuma",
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

  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [sampleLikert, setSampleLikert] = useState<number>(2);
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

                  <div className="bg-[#0B1F3A] text-white rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-4 font-black text-sm">Por que este estudo</div>
                    <div className="sm:col-span-8 text-[11px] text-slate-200 space-y-1.5 leading-relaxed">
                      <p>
                        Cerca de metade dos usuários de internet no Brasil procura informações de saúde na rede (Cetic.br, 2024). Para algumas pessoas, essa busca aumenta a preocupação em vez de ajudar, o que se chama cybercondria.
                      </p>
                      <p>
                        Este estudo investiga a relação entre a cybercondria, a ansiedade, a confiança em si e a forma como tomamos decisões.
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="font-black text-slate-900 uppercase text-[11px] tracking-wider">
                      Como funciona
                    </p>
                    <p className="text-[11px] text-slate-500 mb-2.5">
                      Seis etapas. Dá para salvar e sair quando quiser.
                    </p>
                    <div className={`grid gap-2.5 ${device === "mobile" ? "grid-cols-2" : "grid-cols-3"}`}>
                      {WORKFLOW_TILES.map((t) => (
                        <div key={t.num} className="bg-white rounded-xl border border-slate-200 p-3 space-y-1">
                          <div>{t.icon}</div>
                          <p className="font-bold text-slate-900">
                            <span className="text-blue-600 mr-1">{t.num}</span>
                            {t.name}
                          </p>
                          <p className="text-[10px] text-slate-500">{t.meta}</p>
                        </div>
                      ))}
                    </div>

                    {/* EXEMPLO · Etapa 4 de 6 (CSS-33) */}
                    <div className="mt-3 bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
                        <span>
                          <strong className="text-slate-900 uppercase">EXEMPLO</strong> · Etapa 4 de 6 (CSS-33)
                        </span>
                        <span>Assim aparece uma pergunta da escala (apenas demonstração)</span>
                      </div>
                      <p className="font-bold text-slate-900 text-xs">
                        Pesquiso os mesmos sintomas na Internet mais de uma vez.
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-center">
                        {[
                          { v: 0, l: "Nunca" },
                          { v: 1, l: "Raramente" },
                          { v: 2, l: "Às vezes" },
                          { v: 3, l: "Frequentemente" },
                          { v: 4, l: "Sempre" },
                        ].map((opt) => (
                          <button
                            key={opt.v}
                            type="button"
                            onClick={() => setSampleLikert(opt.v)}
                            className={`px-2 py-2 rounded-lg border transition-colors ${
                              sampleLikert === opt.v
                                ? "bg-[#0070FF] text-white border-[#0070FF]"
                                : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            <div className="font-bold">{opt.v}</div>
                            <div className="text-[10px] opacity-90">{opt.l}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* ANTES DE COMECAR (2 colunas estilo IBRO) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-1 items-start">
                    <div className="md:col-span-4">
                      <p className="font-black text-slate-900 uppercase text-[11px] tracking-wider">
                        Antes de começar
                      </p>
                    </div>
                    <div className="md:col-span-8 divide-y divide-slate-200 border-t border-b border-slate-200 bg-white rounded-xl px-4">
                      {FAQ_ITEMS.map((item, idx) => {
                        const isOpen = openFaq === idx;
                        return (
                          <div key={item.q}>
                            <button
                              type="button"
                              onClick={() => setOpenFaq(isOpen ? null : idx)}
                              className="w-full py-2.5 flex items-center justify-between text-left font-bold text-slate-800 hover:text-blue-700"
                            >
                              <span>{item.q}</span>
                              <span className="text-slate-400 font-normal text-sm">{isOpen ? "−" : "+"}</span>
                            </button>
                            {isOpen && (
                              <div className="pb-3 text-[11px] text-slate-600 leading-relaxed space-y-1.5">
                                {item.paragraphs.map((p, pi) => (
                                  <p key={pi}>{p}</p>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Caixa final de CTA */}
                  <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <p className="font-bold text-slate-800">
                      A participação é voluntária e você pode parar a qualquer momento.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center gap-2 shrink-0">
                      <span className="px-4 py-2 rounded-full bg-[#0070FF] text-white font-bold">
                        Participar da pesquisa
                      </span>
                      <span className="px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                        Ver as etapas
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#0B1F3A] text-slate-300 rounded-xl px-4 py-3 text-[11px] flex flex-wrap justify-between gap-2">
                    <span>Aprovada pelo CEP FFCLRP-USP. CAAE 02213126.2.0000.5407, parecer 8.941.642.</span>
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
                      <div className="space-y-4 max-h-[520px] overflow-y-auto pr-2">
                        {TCLE_SECTIONS.map((sec) => (
                          <div key={sec.title} className="space-y-1.5 border-b border-slate-100 pb-3 last:border-b-0">
                            <h4 className="font-bold text-slate-900 text-xs">{sec.title}</h4>
                            {sec.paragraphs.map((p, pi) => (
                              <p key={pi} className="text-slate-600 leading-relaxed text-[11px]">
                                {p}
                              </p>
                            ))}
                          </div>
                        ))}
                      </div>
                      <label className="flex items-center gap-2 pt-2 border-t border-slate-100 font-semibold text-slate-800">
                        <input type="checkbox" checked readOnly className="rounded text-blue-600" />
                        Declaro que li as informações deste Termo de Consentimento Livre e Esclarecido (TCLE), esclareci minhas dúvidas e aceito participar voluntariamente desta pesquisa.
                      </label>
                      <div className="flex justify-end">
                        <span className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-[11px]">
                          SIM, ACEITO PARTICIPAR →
                        </span>
                      </div>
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

            {/* STEP 8: RESULTADOS IGT + TELA DEVOLUTIVA FINAL COMPLETA */}
            {step.id === 8 && (
              <div className="bg-[#081426] text-white p-4 sm:p-6 space-y-4 text-xs">
                <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 p-4 flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold mb-1">
                      Participação finalizada · 6 de 6 etapas concluídas
                    </span>
                    <h4 className="font-black text-base text-white">Muito obrigada pela sua participação!</h4>
                    <p className="text-slate-300 mt-0.5 leading-relaxed">
                      Você concluiu todas as etapas do estudo sobre Cybercondria e Tomada de Decisão. Suas respostas contribuem diretamente para o conhecimento científico sobre saúde digital no Brasil.
                    </p>
                  </div>
                </div>

                {/* Bloco de codigo pessoal + 5 blocos do IGT */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-4 rounded-xl bg-[#0F223D] border border-white/10 p-3.5 space-y-1.5">
                    <p className="text-[10px] font-bold uppercase text-blue-300">Seu código pessoal único</p>
                    <p className="font-mono font-black text-base tracking-widest text-white">MAR0703-48</p>
                    <p className="text-[10px] text-slate-300 leading-relaxed">
                      Guarde este código caso queira solicitar a exclusão dos seus dados pelo e-mail cybercondria.usp@gmail.com.
                    </p>
                  </div>

                  <div className="md:col-span-8 rounded-xl bg-[#0F223D] border border-white/10 p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-slate-100">Desempenho no IGT por Bloco (20 escolhas cada)</p>
                      <span className="font-black text-emerald-300">Saldo: R$ 2.450,00 (NET +26)</span>
                    </div>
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
                </div>

                {/* Orientacao de acolhimento e cuidado (exibida quando GAD-7 >= 10) */}
                <div className="rounded-xl bg-amber-500/15 border border-amber-400/35 p-4 space-y-2.5">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm text-amber-100">Orientação de acolhimento e cuidado (exibida se GAD-7 ≥ 10)</h4>
                      <p className="text-[11px] text-amber-100/90 mt-0.5">
                        Suas respostas na escala de ansiedade (GAD-7) indicam sintomas que merecem atenção.{" "}
                        <strong>Este retorno não constitui diagnóstico clínico.</strong>
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="rounded-lg bg-[#081426]/70 border border-amber-300/20 p-2.5">
                      <p className="font-bold text-amber-100">Unidade Básica de Saúde (UBS) de referência</p>
                      <p className="text-[10px] text-slate-300 mt-0.5">
                        Procure a UBS mais próxima da sua residência para avaliação e acolhimento gratuito pelo SUS.
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#081426]/70 border border-amber-300/20 p-2.5">
                      <p className="font-bold text-amber-100">Centro de Psicologia Aplicada (CPA) · FFCLRP-USP</p>
                      <p className="text-[10px] text-slate-300 mt-0.5">
                        Serviço-escola gratuito vinculado à Universidade de São Paulo (Ribeirão Preto).
                      </p>
                    </div>
                  </div>
                  <p className="text-[10px] text-amber-100/85 leading-relaxed">
                    O atendimento depende da disponibilidade de vagas e demanda de cada local, não cabendo à equipe garanti-lo. Em situação de urgência, procure o serviço de saúde mais próximo. Dúvidas sobre encaminhamentos: cybercondria.usp@gmail.com (até 3 dias úteis). A equipe não realiza atendimento clínico.
                  </p>
                </div>

                {/* Contato opcional + Compartilhamento */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#0F223D] border border-white/10 p-3.5 space-y-2">
                    <p className="font-bold text-white">Contato opcional (separado das suas respostas)</p>
                    <p className="text-[10px] text-slate-300 leading-relaxed">
                      Registro isolado, nunca ligado ao seu código:
                    </p>
                    <div className="space-y-1 text-[11px] text-slate-200">
                      <div>☑ Quero receber o resumo dos resultados da pesquisa</div>
                      <div>☐ Tenho interesse em convites para estudos futuros</div>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#0F223D] border border-white/10 p-3.5 space-y-2">
                    <p className="font-bold flex items-center gap-1.5">
                      <Share2 className="w-4 h-4 text-blue-400" />
                      Compartilhar o estudo
                    </p>
                    <p className="text-[10px] text-slate-300">
                      “Você sente algo estranho e a primeira coisa que faz é pesquisar na internet? Participe da pesquisa Cybercondria e Tomada de Decisão (USP)”
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold text-[11px]">
                        <Copy className="w-3 h-3" />
                        Copiar link
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-slate-200 font-semibold text-[11px]">
                        <Download className="w-3 h-3" />
                        Compartilhar card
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
