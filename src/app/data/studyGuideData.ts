export interface StudyStageGuide {
  step: number;
  title: string;
  route: string;
  typicalTime: string;
  recordsSaved: string;
  notSaved: string;
  whyThisWay: string;
}

export interface CodebookEntry {
  variable: string;
  label: string;
  dataset:
    | "Participante"
    | "Sociodemográfico"
    | "CSS-33"
    | "GAD-7"
    | "GSE"
    | "IGT (Resumo)"
    | "IGT (Tentativas)"
    | "Compartilhamento"
    | "Qualidade (Flags)"
    | "Contatos (Separado)";
  typeRange: string;
  purpose: string;
  howToUse: string;
  caution: string;
  isTechnicalOnly?: boolean;
}

export const STUDY_STAGES_GUIDE: StudyStageGuide[] = [
  {
    step: 1,
    title: "Consentimento (TCLE) e Código Pessoal",
    route: "/tcle",
    typicalTime: "2 a 4 min",
    recordsSaved:
      "Data/hora do aceite (consent_at), tipo de consentimento (adulto), grupo IGT sorteado (0 a 3) e hash SHA-256 do código pessoal de 7+2 dígitos.",
    notSaved:
      "Nome completo, CPF, RG ou o código pessoal em texto aberto no banco principal (fica guardado apenas o resumo criptográfico SHA-256 para retomada e pedido de exclusão).",
    whyThisWay:
      "Atende às Resoluções CNS 466/2012 e 510/2016 e à LGPD: garante consentimento informado antes de qualquer dado e permite retomar sessão ou apagar dados sem guardar identificação nominal.",
  },
  {
    step: 2,
    title: "Questionário Sociodemográfico e de Saúde",
    route: "/sociodemografico",
    typicalTime: "3 a 4 min",
    recordsSaved:
      "Idade, gênero, cor/raça, religião, escolaridade, ocupação, estado civil, renda familiar, horas de internet, condição crônica, diagnóstico prévio de ansiedade, medicações, frequência de busca de saúde, acesso à saúde, UF declarada e marca silenciosa fora_faixa_alvo (26+).",
    notSaved:
      "Endereço residencial, nome de instituição específica ou prontuário clínico.",
    whyThisWay:
      "Caracteriza a amostra, permite controlar covariáveis demográficas e identifica silenciosamente participantes com 26 anos ou mais sem misturá-los à faixa-alvo principal (18 a 25 anos).",
  },
  {
    step: 3,
    title: "CSS-33 (Severidade da Cybercondria)",
    route: "/css33",
    typicalTime: "5 a 7 min",
    recordsSaved:
      "33 itens individuais em escala de 0 a 4 (item_1..item_33), escore total (0 a 132) e 5 subescalas: Compulsão, Sofrimento, Excessividade, Reasseguramento e Desconfiança.",
    notSaved:
      "Rótulo diagnóstico ou escore exibido ao participante.",
    whyThisWay:
      "Mede o preditor principal do estudo com pontuação estrita de 0 a 4 (da Silva et al., 2016). A ordem fixa evita variação de contexto entre participantes.",
  },
  {
    step: 4,
    title: "GAD-7 (Ansiedade Generalizada)",
    route: "/gad7",
    typicalTime: "1 a 2 min",
    recordsSaved:
      "7 itens individuais de 0 a 3 (item_1..item_7) e escore total (0 a 21). Se total >= 10, ativa flags de orientação e serviços gratuitos na tela final.",
    notSaved:
      "Diagnóstico clínico de transtorno de ansiedade.",
    whyThisWay:
      "Entra como covariável de controle na regressão para separar ansiedade geral de cybercondria (Moreno et al., 2016) e cumpre o critério ético do CEP para acolhimento a partir de 10 pontos.",
  },
  {
    step: 5,
    title: "GSE (Autoeficácia Geral Percebida)",
    route: "/gse",
    typicalTime: "2 a 3 min",
    recordsSaved:
      "10 itens individuais de 1 a 4 (item_1..item_10) e escore total (10 a 40).",
    notSaved:
      "Classificação normativa ou feedback avaliativo ao participante.",
    whyThisWay:
      "Avalia a variável moderadora (Schwarzer & Jerusalem, 1995; Teixeira & Ferreira, 2020) para testar se maior autoeficácia atenua o impacto da cybercondria na tomada de decisão.",
  },
  {
    step: 6,
    title: "Iowa Gambling Task (IGT) + Conclusão",
    route: "/igt -> /conclusao",
    typicalTime: "8 a 12 min",
    recordsSaved:
      "100 escolhas contínuas agrupadas em 5 blocos de 20 (net1..net5, net_total, saldo final a partir de R$ 2.000, tempo de resposta por tentativa, hovers, tipo de entrada) e ações de compartilhamento na conclusão (link vs imagem).",
    notSaved:
      "Na tabela principal nunca entra nome ou e-mail do participante. Se a pessoa optar por receber resumo ou convites futuros, o e-mail vai para uma tabela separada (study_contacts) sem código nem participant_id.",
    whyThisWay:
      "As 4 ordens visuais de baralhos controlam viés de lateralidade, os 5 blocos de 20 permitem modelar a curva de aprendizagem sob incerteza e as 100 tentativas sequenciais viabilizam também análises intraindividuais (como rhoDCCA).",
  },
];

export const CODEBOOK_ENTRIES: CodebookEntry[] = [
  // Participante
  {
    variable: "participant_id",
    label: "ID anônimo da sessão (UUID)",
    dataset: "Participante",
    typeRange: "string (UUID v4)",
    purpose: "Chave técnica para unir todas as etapas de um mesmo participante sem nome.",
    howToUse: "Usar como identificador de linha (id) ao cruzar tabelas no R, JASP ou jamovi.",
    caution: "Não contém informação pessoal; não confundir com o código pessoal de retomada.",
  },
  {
    variable: "status",
    label: "Status da sessão",
    dataset: "Participante",
    typeRange: "in_progress | completed",
    purpose: "Indica se a pessoa finalizou o fluxo completo até /study/complete.",
    howToUse: "Filtrar completed para amostra analisável principal (ver flag_elegivel_analise).",
    caution: "Nunca excluir linhas in_progress do banco bruto; reportar perdas no fluxo CONSORT/amostral.",
  },
  {
    variable: "duration_minutes",
    label: "Duração total (min)",
    dataset: "Participante",
    typeRange: "numérico (>= 0)",
    purpose: "Tempo decorrido entre início da sessão e conclusão.",
    howToUse: "Inspecionar mediana e amplitude interquartil; ajuda a sinalizar preenchimento apressado (< 5 min) ou pausas muito longas.",
    caution: "Como participantes podem pausar e retomar depois, tempo alto sozinho não invalida o caso.",
  },
  {
    variable: "igt_group",
    label: "Grupo de ordem dos baralhos IGT",
    dataset: "Participante",
    typeRange: "inteiro 0 a 3",
    purpose: "Define qual das 4 posições visuais [ABCD, CADB, DCBA, BDAC] o participante recebeu.",
    howToUse: "Checar balanceamento entre grupos e usar em checagens de sensibilidade de viés de lado.",
    caution: "A gravação de deck_chosen já normaliza para a identidade real A/B/C/D.",
  },
  {
    variable: "ip_address / user_agent / country / state / city",
    label: "Metadados técnicos de acesso",
    dataset: "Participante",
    typeRange: "string",
    purpose: "Auditoria técnica, detecção de spam/duplicidade óbvia em piloto e controle de ambiente.",
    howToUse: "Ocultar das exportações principais por padrão.",
    caution: "Não usar em análise inferencial de hipóteses psicológicas.",
    isTechnicalOnly: true,
  },
  {
    variable: "device_type / browser / os",
    label: "Dispositivo, navegador e SO",
    dataset: "Participante",
    typeRange: "categórico",
    purpose: "Registrar o contexto de tela e interação (celular vs computador).",
    howToUse: "Entrar como variável de controle/ruído ao modelar Tempo de Resposta (TR) no IGT.",
    caution: "Telas menores e toque têm latência diferente de mouse em desktop.",
  },

  // Sociodemográfico
  {
    variable: "age",
    label: "Idade (anos completos)",
    dataset: "Sociodemográfico",
    typeRange: "inteiro 18 a 120",
    purpose: "Definir faixa etária da amostra principal e descrever o perfil.",
    howToUse: "Descrever média/DP e usar para checar elegibilidade 18 a 25 anos.",
    caution: "Participantes de 26+ ficam preservados no banco bruto com fora_faixa_alvo = true.",
  },
  {
    variable: "fora_faixa_alvo",
    label: "Fora da faixa-alvo (26+)",
    dataset: "Sociodemográfico",
    typeRange: "boolean (true | false)",
    purpose: "Separar participantes com 26 anos ou mais da amostra principal aprovada (18 a 25 anos).",
    howToUse: "Filtrar fora_faixa_alvo = false na análise principal de 18 a 25 anos até eventual aprovação de emenda.",
    caution: "Registros de piloto bem antigos sem este campo exibem traço (-) na visualização.",
  },
  {
    variable: "gender / race_color / religion / education / monthly_income",
    label: "Variáveis sociodemográficas",
    dataset: "Sociodemográfico",
    typeRange: "categórico (inclui 'Prefiro não informar')",
    purpose: "Descrever a amostra e testar potenciais covariáveis de ajuste.",
    howToUse: "Relatar frequências absolutas e percentuais; reagrupar categorias muito raras só se pré-especificado.",
    caution: "Cor/raça e religião são dados sensíveis (LGPD) usados apenas para descrição do perfil geral.",
  },
  {
    variable: "chronic_condition / psychiatric_diagnosis / medications",
    label: "Condições crônicas, ansiedade prévia e medicação",
    dataset: "Sociodemográfico",
    typeRange: "categórico / texto livre",
    purpose: "Caracterizar saúde basal e apoiar critérios de exclusão/sensibilidade.",
    howToUse: "Verificar critérios de exclusão do protocolo (transtornos graves ou psicotrópicos com impacto acentuado) antes das análises principais.",
    caution: "Não inferir diagnóstico formal apenas por autorrelato.",
  },
  {
    variable: "internet_hours / health_search_frequency / healthcare_access",
    label: "Uso da internet, frequência de busca de saúde e acesso à saúde",
    dataset: "Sociodemográfico",
    typeRange: "ordinal / categórico",
    purpose: "Contextualizar exposição digital e acesso a serviços de saúde.",
    howToUse: "Descrever amostra e explorar associação com CSS-33 (Objetivo específico 5).",
    caution: "Tratar escalas de horas e frequência como ordinais (Spearman / codificação ordinal), não intervalares estritas.",
  },

  // CSS-33
  {
    variable: "css33_item_1 .. css33_item_33",
    label: "Itens da CSS-33",
    dataset: "CSS-33",
    typeRange: "inteiro 0 a 4 (Nunca a Sempre)",
    purpose: "Medir comportamentos e sofrimento ligados à busca de informações de saúde na internet.",
    howToUse: "Usar os 33 itens brutos para calcular Ômega de McDonald no JASP e checar padrão de resposta (longstring).",
    caution: "Pontuação estrita de 0 a 4 (nunca 1 a 5). da Silva et al. (2016) fizeram adaptação semântica/cultural em 4 etapas sem publicar análise fatorial nem alfa próprios.",
  },
  {
    variable: "css33_total (total_score)",
    label: "CSS-33 Escore Total",
    dataset: "CSS-33",
    typeRange: "inteiro 0 a 132",
    purpose: "Preditor principal da severidade de cybercondria.",
    howToUse: "Entrar como preditor principal na regressão com moderação (CSS-33 x GSE -> IGT Net) e nas correlações.",
    caution: "O servidor soma 0..132 direto SEM inverter os itens positivos 9, 28 e 33; recalcular pelos itens brutos em escalas_itens.csv para inverter Mistrust (4 - item) ou testar CSS-30 / CSS-12.",
  },
  {
    variable: "score_compulsion",
    label: "Subescala Compulsão (CSS-33)",
    dataset: "CSS-33",
    typeRange: "inteiro 0 a 28 no servidor (itens 1,2,5,13,18,29,31)",
    purpose: "Avaliar interferência e repetição compulsiva das buscas.",
    howToUse: "Análise exploratória por dimensões da cybercondria.",
    caution: "ATENÇÃO: o servidor usa mapeamento herdado (28 de 33 itens); na literatura original (McElroy & Shevlin, 2014; Bajcar et al., 2019), Compulsion reúne os 8 itens 3,6,8,12,14,17,24,25. Recalcular via escalas_itens.csv.",
  },
  {
    variable: "score_distress",
    label: "Subescala Sofrimento (CSS-33)",
    dataset: "CSS-33",
    typeRange: "inteiro 0 a 16 no servidor (itens 7,10,22,32)",
    purpose: "Avaliar impacto emocional negativo das buscas.",
    howToUse: "Análise exploratória e correlação com GAD-7.",
    caution: "Na estrutura original de McElroy & Shevlin (2014) / Bajcar et al. (2019), Distress corresponde aos 8 itens 5,7,10,20,22,23,29,31; conferir em Manuais das Escalas.",
  },
  {
    variable: "score_excess",
    label: "Subescala Excessividade (CSS-33)",
    dataset: "CSS-33",
    typeRange: "inteiro 0 a 32 no servidor (itens 3,6,8,12,14,17,24,25)",
    purpose: "Avaliar excesso de tempo e repetição na busca online.",
    howToUse: "Análise exploratória dimensional.",
    caution: "No servidor estes 8 itens são os de Compulsão na estrutura original; na literatura, Excessiveness corresponde a 1,2,11,13,18,19,21,30.",
  },
  {
    variable: "score_reassurance",
    label: "Subescala Reasseguramento (CSS-33)",
    dataset: "CSS-33",
    typeRange: "inteiro 0 a 16 no servidor (itens 4,15,16,26)",
    purpose: "Avaliar busca de tranquilização com médicos/serviços após ler na rede.",
    howToUse: "Análise exploratória dimensional.",
    caution: "Na literatura original Reassurance inclui também os itens 27 e 32 (6 itens no total). Recalcular de escalas_itens.csv.",
  },
  {
    variable: "score_distrust",
    label: "Subescala Desconfiança (CSS-33)",
    dataset: "CSS-33",
    typeRange: "inteiro 0 a 20 no servidor (itens 9,19,28,30,33)",
    purpose: "Avaliar confiança relativa entre profissional de saúde e internet.",
    howToUse: "Análise exploratória dimensional ou variável de controle separada.",
    caution: "Na literatura original Mistrust compreende 3 itens reversos (9,28,33) com baixa consistência (alfa ~0,62-0,64) e NÃO é invertido automaticamente no servidor.",
  },
  {
    variable: "css33_total_reverso / css30_sem_mistrust / css12_total",
    label: "Escores CSS recalculados fiéis à literatura (exportação)",
    dataset: "CSS-33",
    typeRange: "0..132 | 0..120 | 0..48",
    purpose: "Fornecer em participantes_largo.csv os escores corrigidos a partir dos 33 itens brutos.",
    howToUse: "css33_total_reverso inverte itens 9,28,33 (4 - x); css30_sem_mistrust exclui Mistrust (Norr et al., 2015; Bajcar et al., 2019); css12_total calcula a versão breve CSS-12 (McElroy et al., 2019).",
    caution: "Preferir css30_sem_mistrust ou css33_total_reverso nas análises principais conforme consistência verificada no Ômega de McDonald.",
  },
  {
    variable: "css_excess_orig / css_compulsion_orig / css_distress_orig / css_reassurance_orig / css_mistrust_orig_rev",
    label: "5 subescalas originais CSS-33 corrigidas (exportação)",
    dataset: "CSS-33",
    typeRange: "0..32 | 0..32 | 0..32 | 0..24 | 0..12",
    purpose: "Recalcular automaticamente os 5 fatores originais de McElroy & Shevlin (2014) / Bajcar et al. (2019) sem alterar o banco bruto.",
    howToUse: "Usar em análises exploratórias dimensionais no lugar das colunas antigas do servidor.",
    caution: "css_mistrust_orig_rev já traz itens 9, 28 e 33 invertidos (4 - item).",
  },

  // GAD-7
  {
    variable: "gad7_item_1 .. gad7_item_7",
    label: "Itens do GAD-7",
    dataset: "GAD-7",
    typeRange: "inteiro 0 a 3 (Nenhuma vez a Quase todos os dias)",
    purpose: "Rastreio breve de sintomas de ansiedade nas últimas 2 semanas (Moreno et al., 2016).",
    howToUse: "Calcular Ômega de McDonald no JASP com os 7 itens brutos.",
    caution: "Instrumento de rastreio, não diagnóstico clínico.",
  },
  {
    variable: "gad7_total (total_score)",
    label: "GAD-7 Escore Total",
    dataset: "GAD-7",
    typeRange: "inteiro 0 a 21",
    purpose: "Covariável de controle no modelo principal e critério ético de orientação (>= 10).",
    howToUse: "Incluir como covariável na regressão CSS-33 x GSE -> IGT.",
    caution: "Pontos de corte 5, 10 e 15 indicam gravidade leve, moderada e grave para triagem, nunca diagnóstico.",
  },

  // GSE
  {
    variable: "gse_item_1 .. gse_item_10",
    label: "Itens da GSE",
    dataset: "GSE",
    typeRange: "inteiro 1 a 4 (Discordo totalmente a Concordo totalmente)",
    purpose: "Avaliar crença de autoeficácia geral percebida (Schwarzer & Jerusalem, 1995; Teixeira & Ferreira, 2020).",
    howToUse: "Calcular Ômega de McDonald no JASP na amostra final.",
    caution: "Escala começa em 1 (diferente de CSS-33 e GAD-7 que começam em 0).",
  },
  {
    variable: "gse_total (total_score)",
    label: "GSE Escore Total",
    dataset: "GSE",
    typeRange: "inteiro 10 a 40",
    purpose: "Variável moderadora (H2 e moderação CSS-33 x GSE).",
    howToUse: "Centralizar na média antes de multiplicar por CSS-33 no modelo de moderação; investigar com inclinações simples ou Johnson-Neyman.",
    caution: "Interações exigem maior poder amostral que efeitos principais.",
  },

  // IGT Resumo
  {
    variable: "final_balance",
    label: "Saldo final no IGT (R$)",
    dataset: "IGT (Resumo)",
    typeRange: "numérico (início R$ 2.000)",
    purpose: "Desfecho financeiro acumulado após as 100 jogadas.",
    howToUse: "Medida descritiva complementar ao escore líquido (NET).",
    caution: "Desfecho primário inferencial do IGT é net_total = (C+D)-(A+B).",
  },
  {
    variable: "net_total",
    label: "IGT NET Total",
    dataset: "IGT (Resumo)",
    typeRange: "inteiro -100 a +100",
    purpose: "Desfecho primário da tomada de decisão: (C+D) - (A+B) nas 100 escolhas.",
    howToUse: "Variável dependente na regressão com moderação (CSS-33 x GSE).",
    caution: "Valores positivos indicam preferência líquida por baralhos vantajosos a longo prazo.",
  },
  {
    variable: "net1 .. net5",
    label: "IGT NET por bloco (blocos 1 a 5 de 20)",
    dataset: "IGT (Resumo)",
    typeRange: "inteiro -20 a +20 por bloco",
    purpose: "Desfecho secundário para avaliar a curva de aprendizagem ao longo das 100 jogadas.",
    howToUse: "Analisar como medidas repetidas (modelo linear misto ou Friedman), observando evolução do bloco 1 ao 5.",
    caution: "Bloco 1 reflete exploração inicial sob ambiguidade; blocos 3 a 5 refletem decisão sob risco aprendido.",
  },

  // IGT Tentativas
  {
    variable: "trial_number / deck_chosen / advantageous",
    label: "Série tentativa a tentativa do IGT",
    dataset: "IGT (Tentativas)",
    typeRange: "1..100 | A/B/C/D | 0/1",
    purpose: "Registrar toda a sequência temporal de escolhas do participante.",
    howToUse: "Exportar em formato longo (100 linhas/participante) para análises longitudinais ou rhoDCCA estritamente intraindividual no R.",
    caution: "Nunca usar rhoDCCA transversal entre participantes; usar apenas na série longa de cada indivíduo.",
  },
  {
    variable: "response_time_ms / hover_switches / screen_taps / mouse_trail / input_type",
    label: "Latência (TR), hesitação (hover), toques na tela e trilha do mouse no IGT",
    dataset: "IGT (Tentativas)",
    typeRange: "ms (>=0) | inteiro | lista de toques | lista de pontos | mouse/touch/keyboard",
    purpose: "Medir tempo de decisão, trocas de foco (hover, só no mouse), onde a pessoa tocou na tela em cada jogada (screen_taps) e por onde o mouse passou antes da escolha no PC (mouse_trail).",
    howToUse: "TR costuma ser assimétrico: usar mediana, transformação ou GLMM (Gamma/Inversa Gaussiana), controlando input_type/dispositivo. screen_taps traz x, y, ms, alvo (baralho_1..4, coletar, fora), fase e posição relativa à mesa (bx, by de 0 a 1); a página IGT · Mapa de calor desenha por pessoa, bloco ou conjunto.",
    caution: "No toque, hover_switches tende a zero por desenho (não é ausência de hesitação). Toque e mouse são medidas diferentes: analisar celular e PC separados. Jogadas anteriores a 16/12/2026 não têm screen_taps nem mouse_trail.",
  },
  {
    variable: "session_status",
    label: "Status da sessão do IGT (completa × parcial)",
    dataset: "IGT (Tentativas)",
    typeRange: "complete | partial",
    purpose: "Separar sessões concluídas (100 tentativas) das interrompidas, que servem apenas para análise de abandono/funil.",
    howToUse: "Nas análises principais, filtrar session_status = 'complete'. Parciais ficam fora do rhoDCCA e dos modelos de desempenho.",
    caution: "Linhas antigas sem o campo equivalem a 'complete' (gravadas antes do recurso de progresso parcial).",
  },

  // Compartilhamento
  {
    variable: "shared_link / shared_image / share_link_count / share_image_count",
    label: "Saída de compartilhamento na conclusão",
    dataset: "Compartilhamento",
    typeRange: "boolean e contagem",
    purpose: "Medir quantos participantes concluídos compartilham o convite por link ou card PNG.",
    howToUse: "Avaliar taxa de adesão ao boca a boca no piloto e recrutamento.",
    caution: "Mede disparo de compartilhamento na saída, não origem de entrada de novos participantes.",
  },

  // Qualidade (Flags)
  {
    variable: "flag_tcle / flag_idade_18_25 / flag_escalas_completas / flag_igt_100 / flag_atencao_ok / flag_elegivel_analise",
    label: "Bandeiras não destrutivas de qualidade e elegibilidade",
    dataset: "Qualidade (Flags)",
    typeRange: "boolean (true | false)",
    purpose: "Aplicar critérios de inclusão/qualidade sem nunca excluir registros do banco bruto.",
    howToUse: "Filtrar flag_elegivel_analise = true na análise principal e conduzir análises de sensibilidade com/sem casos sinalizados.",
    caution: "Nenhum indicador isolado de atenção (ex.: tempo curto ou longstring) deve excluir sem inspeção.",
  },

  // Contatos
  {
    variable: "name / email / summary_optin / future_optin",
    label: "Contatos opcionais (tabela study_contacts)",
    dataset: "Contatos (Separado)",
    typeRange: "texto / boolean",
    purpose: "Enviar resumo dos resultados ou convites futuros apenas para quem autorizou.",
    howToUse: "Exportar à parte apenas ao encerrar a coleta para retorno ético.",
    caution: "Armazenado sem participant_id nem código pessoal: cruzamento com respostas é impossível por desenho.",
  },
];

export function buildCodebookCSVText(): string {
  const headers = [
    "variavel",
    "rotulo",
    "dataset",
    "tipo_faixa",
    "por_que_coletada",
    "como_usar",
    "cuidados",
    "uso_apenas_tecnico",
  ];
  const rows = CODEBOOK_ENTRIES.map((e) =>
    [
      e.variable,
      e.label,
      e.dataset,
      e.typeRange,
      e.purpose,
      e.howToUse,
      e.caution,
      e.isTechnicalOnly ? "SIM" : "NAO",
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}

export function downloadCodebookCSV() {
  const csv = buildCodebookCSVText();
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `codebook_cyberstudy_v6_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function buildCodebookMarkdownText(): string {
  const date = new Date().toISOString().slice(0, 10);
  const lines: string[] = [
    `# Dicionario de Variaveis - CyberStudyUSP`,
    ``,
    `Extraido em: ${date} | Versao do protocolo: CEP CAAE 02213126.2.0000.5407 (Parecer 8.941.642)`,
    ``,
    `| Variavel | Rotulo | Origem | Tipo / Faixa | Por que coletada | Como usar | Cuidados |`,
    `|---|---|---|---|---|---|---|`,
    ...CODEBOOK_ENTRIES.map(
      (e) =>
        `| \`${e.variable}\` | ${e.label} | ${e.dataset} | ${e.typeRange} | ${e.purpose} | ${e.howToUse} | ${e.caution} |`
    ),
    ``,
  ];
  return lines.join("\n");
}

export function downloadCodebookMarkdown() {
  const date = new Date().toISOString().slice(0, 10);
  const blob = new Blob([buildCodebookMarkdownText()], { type: "text/markdown;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `codebook_cyberstudy_v6_${date}.md`;
  a.click();
  URL.revokeObjectURL(url);
}
