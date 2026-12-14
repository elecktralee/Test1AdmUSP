export interface ScaleManual {
  id: "css33" | "gad7" | "gse" | "igt";
  badge: string;
  name: string;
  authorsOriginal: string;
  adaptationBrazil: string;
  description: string;
  meanTime: string;
  targetPopulation: string;
  recommendedUses: string[];
  structure: {
    itemsCount: string;
    responseFormat: string;
    timeWindow: string;
    dimensionality: string;
  };
  dimensions: {
    title: string;
    detail: string;
  }[];
  scoringAndCutoffs: {
    method: string;
    range: string;
    cutoffs: string[];
    referenceValues: string;
  };
  psychometricEvidence: string[];
  ethicalAndClinicalCare: string[];
  platformReconciliationAlert: {
    severity: "critical" | "warning" | "ok";
    title: string;
    details: string[];
  };
  participantInstruction: string;
  extractedData: {
    datasetFiles: string[];
    variables: string;
    howComputedInCode: string;
  };
  references: string[];
}

export const SCALE_MANUALS: ScaleManual[] = [
  {
    id: "css33",
    badge: "Preditor Principal",
    name: "Cyberchondria Severity Scale (CSS-33)",
    authorsOriginal: "McElroy, E., & Shevlin, M. (2014)",
    adaptationBrazil: "da Silva, F. G., Andrade, R., Silva, I., & Cardoso, A. (2016)",
    description:
      "Instrumento multidimensional de autorrelato desenvolvido para medir a severidade da cybercondria, definida pelo padrão repetitivo/excessivo de busca por informações de saúde na internet acompanhado de sofrimento emocional, interferência funcional e conflito com orientações médicas.",
    meanTime: "6 a 10 minutos",
    targetPopulation: "Adultos da comunidade e amostras universitárias",
    recommendedUses: [
      "Mensuração dimensional contínua da severidade da cybercondria em pesquisa clínica e populacional",
      "Exploração de facetas específicas (compulsão, sofrimento, excessividade e busca de reasseguramento)",
      "Estudos de associação com ansiedade à saúde, transtorno obsessivo-compulsivo, GAD e tomada de decisão",
    ],
    structure: {
      itemsCount: "33 afirmações",
      responseFormat:
        "Escala Likert de frequência de 5 pontos: 0 = Nunca, 1 = Raramente, 2 = Às vezes, 3 = Frequentemente, 4 = Sempre (na adaptação brasileira de da Silva et al., 2016; no original em inglês de McElroy & Shevlin, 2014 pontua-se 1 a 5)",
      timeWindow: "Na plataforma aplicada com referência aos últimos 3 meses (conforme CSS33Page.tsx)",
      dimensionality:
        "Modelo bifatorial ou hierárquico (fator geral de cybercondria + fatores específicos). A literatura aponta estrutura mais sólida com 4 fatores (30 itens, removendo Mistrust) ou forma breve CSS-12 (McElroy et al., 2019; Norr et al., 2015; Bajcar et al., 2019).",
    },
    dimensions: [
      {
        title: "Excessividade (Excessiveness) - 8 itens originais (1, 2, 11, 13, 18, 19, 21, 30)",
        detail:
          "Avalia busca repetida sobre o mesmo sintoma, acesso a múltiplas páginas, fóruns e fontes diversas sobre condições percebidas.",
      },
      {
        title: "Compulsão (Compulsion) - 8 itens originais (3, 6, 8, 12, 14, 17, 24, 25)",
        detail:
          "Mede o quanto as buscas online interrompem atividades acadêmicas, trabalho, lazer digital, sono, alimentação ou interações sociais.",
      },
      {
        title: "Sofrimento (Distress) - 8 itens originais (5, 7, 10, 20, 22, 23, 29, 31)",
        detail:
          "Capta respostas emocionais negativas após pesquisar sintomas (pânico, estresse, dificuldade para relaxar, perda de apetite/enjoo, insônia).",
      },
      {
        title: "Reasseguramento (Reassurance) - 6 itens originais (4, 15, 16, 26, 27, 32)",
        detail:
          "Avalia a busca por validação médica, consulta a especialistas ou discussão de descobertas da internet com profissionais de saúde.",
      },
      {
        title: "Desconfiança nos Profissionais (Mistrust) - 3 itens originais REVERSOS (9, 28, 33)",
        detail:
          "Mede confiança no diagnóstico médico versus autodiagnóstico online. Como os itens são redigidos na direção da confiança médica, exigem inversão (4 - resposta na escala 0 a 4) na pontuação original.",
      },
    ],
    scoringAndCutoffs: {
      method: "Soma simples dos itens (0 a 4 por item na versão brasileira adotada).",
      range: "0 a 132 pontos nos 33 itens (ou 0 a 120 na versão de 30 itens sem Mistrust).",
      cutoffs: [
        "Não existem pontos de corte diagnósticos padronizados na literatura da CSS-33 (McElroy & Shevlin, 2014; da Silva et al., 2016).",
        "A variável deve ser tratada como escore contínuo em correlações, regressões e modelagem.",
      ],
      referenceValues:
        "Em Bajcar et al. (2019, amostra comunitária N = 380, escala 1-5), a média total de 33 itens foi 62,25 (DP = 20,32) e de 30 itens foi 56,33 (DP = 20,06). Na versão brasileira (0-4), subtrai-se 33 pontos na comparação de médias brutas (equivalente aproximado a ~29,25 pontos).",
    },
    psychometricEvidence: [
      "da Silva et al. (2016) conduziram adaptação semântica/cultural em 4 etapas (tradução, retrotradução, juízes e aplicação experimental com n = 15 adultos de 18 a 63 anos), alterando apenas os itens 7, 8, 12, 23 e 27; NÃO publicaram análise fatorial nem alfa de Cronbach.",
      "Em McElroy et al. (2019, N = 661) e Bajcar et al. (2019, N = 380), a subescala Mistrust teve consistência baixa (alfa = 0,64 e 0,62) e correlação fraca com os demais fatores; modelos sem Mistrust (30 itens ou CSS-12) tiveram melhor ajuste.",
      "Nesta dissertação, reportar o Ômega de McDonald calculado no JASP sobre escalas_itens.csv para a amostra própria.",
    ],
    ethicalAndClinicalCare: [
      "Instrumento não diagnóstico; não usar pontuação alta da CSS-33 para classificar transtorno mental.",
      "Observar efeito de itens extremos e longo tempo de preenchimento (33 itens em 7 páginas) checando longstring no Prontuário.",
      "Analisar Mistrust (itens 9, 28, 33) separadamente ou verificar impacto de removê-la em análise de sensibilidade (CSS-30 / CSS-12).",
    ],
    platformReconciliationAlert: {
      severity: "critical",
      title: "Achado crítico de conferência: subescalas e inversão no código da plataforma",
      details: [
        "1) Os 33 itens brutos (css33_item_1..33, pontuação 0 a 4) estão preservados integralmente em escalas_itens.csv.",
        "2) Porém, o servidor atual calcula total_score somando os 33 itens direto SEM inverter os 3 itens positivos de confiança médica (9, 28, 33).",
        "3) Além disso, as colunas automáticas score_compulsion..score_distrust herdadas no backend misturam itens em relação à estrutura original de McElroy & Shevlin (2014) / Bajcar et al. (2019) (por ex., atribuem 3, 6, 8, 12, 14, 17, 24, 25 a 'excess' quando na literatura original compõem 'Compulsion').",
        "Conduta recomendada na análise: usar os itens brutos de escalas_itens.csv no R/JASP para computar o escore corrigido (invertendo 9, 28 e 33: 4 - item) e testar sensibilidade com CSS-30 e CSS-12.",
      ],
    },
    participantInstruction:
      "Abaixo estão afirmações sobre o uso da internet para buscar informações de saúde. Indique com que frequência cada afirmação se aplica a você, considerando os últimos 3 meses (0 = Nunca a 4 = Sempre).",
    extractedData: {
      datasetFiles: ["participantes_largo.csv", "escalas_itens.csv", "Dados · CSS-33"],
      variables:
        "css33_item_1 .. css33_item_33 (0 a 4), total_score (0 a 132), score_compulsion, score_distress, score_excess, score_reassurance, score_distrust",
      howComputedInCode:
        "Validação de 33 chaves inteiras entre 0 e 4 em index.tsx; soma direta para total_score e subtotais derivados no momento da gravação.",
    },
    references: [
      "McElroy, E., & Shevlin, M. (2014). The development and initial validation of the cyberchondria severity scale (CSS). Journal of Anxiety Disorders, 28(2), 259-265.",
      "da Silva, F. G., Andrade, R., Silva, I., & Cardoso, A. (2016). Cross-cultural adaptation of the Cyberchondria Severity Scale for Brazilian Portuguese. Trends in Psychiatry and Psychotherapy, 38(2), 90-95.",
      "McElroy, E., et al. (2019). The CSS-12: Development and Validation of a Short-Form Version of the Cyberchondria Severity Scale. Cyberpsychology, Behavior, and Social Networking, 22(5), 330-335.",
      "Bajcar, B., Babiak, J., & Olchowska-Kotala, A. (2019). Cyberchondria and its measurement. The Polish adaptation and psychometric properties of the CSS-PL. Psychiatria Polska, 53(1), 49-60.",
    ],
  },
  {
    id: "gad7",
    badge: "Covariável + Alerta Ético",
    name: "Generalized Anxiety Disorder Scale (GAD-7)",
    authorsOriginal: "Spitzer, R. L., Kroenke, K., Williams, J. B. W., & Löwe, B. (2006)",
    adaptationBrazil: "Moreno, A. L., et al. (2016); Silva, L. S., Leite, M. F., Feitosa, A. L. B., & Faro, A. (2023)",
    description:
      "Instrumento breve de autorrelato construído segundo critérios diagnósticos do DSM-IV para rastrear frequência de sintomas de transtorno de ansiedade generalizada (TAG) nas últimas duas semanas. Na dissertação, atua como covariável de controle da ansiedade geral e dispara o critério ético de orientação clínica na plataforma.",
    meanTime: "2 a 5 minutos",
    targetPopulation: "Adultos da população geral e serviços de atenção primária",
    recommendedUses: [
      "Triagem clínica breve de ansiedade generalizada",
      "Covariável de controle estatístico em modelos de regressão/moderação (para isolar o efeito específico da cybercondria além da ansiedade geral)",
      "Acompanhamento longitudinal breve de variação sintomática",
    ],
    structure: {
      itemsCount: "7 itens",
      responseFormat:
        "Escala Likert de 4 pontos: 0 = Nenhuma vez, 1 = Vários dias, 2 = Mais da metade dos dias, 3 = Quase todos os dias (redação Pfizer Inc., 2013)",
      timeWindow: "Últimas 2 semanas",
      dimensionality: "Unidimensional estrita (1 fator geral de ansiedade generalizada).",
    },
    dimensions: [
      {
        title: "Fator Único: Ansiedade Generalizada (itens 1 a 7)",
        detail:
          "Avalia nervosismo/tensão (item 1), incapacidade de controlar preocupações (2), preocupação excessiva (3), dificuldade de relaxar (4), agitação motora (5), irritabilidade (6) e medo catastrófico (7).",
      },
    ],
    scoringAndCutoffs: {
      method: "Soma direta dos 7 itens (sem inversões).",
      range: "0 a 21 pontos.",
      cutoffs: [
        "0 a 4 pontos: ansiedade mínima",
        "5 a 9 pontos: sintomas leves",
        "10 a 14 pontos: sintomas moderados",
        "15 a 21 pontos: sintomas graves / severos",
        "Ponto de corte >= 10: sintomatologia clinicamente relevante (Spitzer et al., 2006; adotado no Parecer CEP 8.941.642 para exibir orientação na conclusão).",
      ],
      referenceValues:
        "Em Moreno et al. (2016, amostra comunitária brasileira n = 205, 75,6% universitários, idade média 21,10 anos, DP = 4,49): média total = 7,82 (DP = 5,57), com diferença significativa por sexo (mulheres M = 9,69, DP = 5,60 vs homens M = 5,13, DP = 4,31; F(1,204) = 39,36, p < 0,001).",
    },
    psychometricEvidence: [
      "Moreno et al. (2016) confirmaram estrutura unidimensional por AFC no Brasil (CFI = 0,994; TLI = 0,992; RMSEA = 0,068), cargas fatoriais entre 0,677 e 0,898, alfa = 0,916 e confiabilidade composta rho de Raykov = 0,909, além de invariância configuracional, métrica e escalar entre homens e mulheres.",
      "Na análise de TRI de Moreno et al. (2016, pág. 374), os itens 5 (agitação, LOC = 0,862) e 7 (medo catastrófico, LOC = 0,643) exigiram maior gravidade no traço latente, enquanto o item 1 apresentou menor limiar (LOC = 0,015).",
      "Silva et al. (2023, N = 4.805 adultos brasileiros durante a pandemia) replicaram a unidimensionalidade e invariância por sexo e escolaridade.",
    ],
    ethicalAndClinicalCare: [
      "Nunca usar GAD-7 isoladamente como diagnóstico clínico; o escore >= 10 indica apenas necessidade de avaliação profissional.",
      "Na plataforma de coleta, escore >= 10 ativa automaticamente o bloco final com orientação para UBS de referência e CPA da FFCLRP-USP.",
      "Em coletas online por redes sociais, considerar distribuição assimétrica positiva esperada em amostras comunitárias e possível viés de autosseleção.",
    ],
    platformReconciliationAlert: {
      severity: "ok",
      title: "Alinhamento integral verificado",
      details: [
        "Os 7 itens em instruments.ts reproduzem a versão brasileira Pfizer (2013) validada por Moreno et al. (2016), com âncoras 0 a 3 e corte >= 10 idêntico ao aprovado no Parecer CEP 8.941.642.",
      ],
    },
    participantInstruction:
      "Durante as últimas 2 semanas, com que frequência você foi incomodado/a pelos problemas abaixo? Indique a opção que melhor corresponde à frequência de cada um deles.",
    extractedData: {
      datasetFiles: ["participantes_largo.csv", "escalas_itens.csv", "Dados · GAD-7"],
      variables: "gad7_item_1 .. gad7_item_7 (0 a 3), gad7_total / total_score (0 a 21), needs_support (total >= 10)",
      howComputedInCode:
        "Página única em GAD7Page.tsx; index.tsx valida 7 inteiros de 0 a 3, calcula soma e devolve needs_support = total >= 10.",
    },
    references: [
      "Spitzer, R. L., Kroenke, K., Williams, J. B. W., & Löwe, B. (2006). A brief measure for assessing generalized anxiety disorder: the GAD-7. Archives of Internal Medicine, 166(10), 1092-1097.",
      "Moreno, A. L., DeSousa, D. A., Souza, A. M. F. L. P., Manfro, G. G., Salum, G. A., Koller, S. H., Osório, F. L., & Crippa, J. A. S. (2016). Factor Structure, Reliability, and Item Parameters of the Brazilian-Portuguese Version of the GAD-7 Questionnaire. Temas em Psicologia, 24(1), 367-376.",
      "Silva, L. S., Leite, M. F., Feitosa, A. L. B., & Faro, A. (2023). Propriedades psicométricas da GAD-7 no Brasil. Psico, 54(1), e39902.",
    ],
  },
  {
    id: "gse",
    badge: "Variável Moderadora (H2)",
    name: "General Self-Efficacy Scale (GSE)",
    authorsOriginal: "Schwarzer, R., & Jerusalem, M. (1995)",
    adaptationBrazil: "Ver alerta de citação/tradução abaixo (Souza & Souza, 2004; Sbicigo et al., 2012; Leme et al., 2013)",
    description:
      "Escala de autorrelato que avalia o senso global e estável de autoeficácia percebida, isto é, a crença pessoal na própria capacidade de lidar com demandas novas, difíceis ou inesperadas e superar obstáculos em diversos domínios.",
    meanTime: "2 a 3 minutos",
    targetPopulation: "Adolescentes e adultos da população geral (a partir de ~12 anos)",
    recommendedUses: [
      "Avaliação da autoeficácia disposicional geral em pesquisa em psicologia da saúde",
      "Teste de moderação (variável W protetora entre cybercondria e tomada de decisão no IGT)",
      "Estudos de adaptação ao estresse e enfrentamento",
    ],
    structure: {
      itemsCount: "10 itens",
      responseFormat:
        "Original em inglês (Schwarzer & Jerusalem, 1995): 1 = Not at all true a 4 = Exactly true. Na plataforma atual: 1 = Discordo totalmente, 2 = Discordo, 3 = Concordo, 4 = Concordo totalmente.",
      timeWindow: "Traço / crença disposicional geral (sem janela temporal)",
      dimensionality: "Unidimensional (1 fator unitário confirmado em análise fatorial no manual original).",
    },
    dimensions: [
      {
        title: "Fator Único: Autoeficácia Geral Percebida (itens 1 a 10)",
        detail:
          "Itens positivos avaliando persistência, confiança diante de imprevistos, mobilização de esforço, regulação sob dificuldade e geração de alternativas de solução.",
      },
    ],
    scoringAndCutoffs: {
      method: "Soma simples dos 10 itens (todos na direção positiva; sem itens invertidos).",
      range: "10 a 40 pontos (atenção: a escala começa em 1, não em 0).",
      cutoffs: [
        "Não possui pontos de corte clínicos ou diagnósticos; escores maiores indicam maior autoeficácia percebida.",
        "Para análise de moderação na regressão, centralizar gse_total na média e sondar em -1 DP, média e +1 DP (ou técnica de Johnson-Neyman).",
      ],
      referenceValues:
        "No manual original (Schwarzer & Jerusalem, 1995, pág. 35, dados acumulados de n = 1.660 adultos alemães em Schwarzer, 1993): média = 29,28 (DP = 4,6), sem diferenças relevantes entre idade ou gênero.",
    },
    psychometricEvidence: [
      "No manual de 1995 (pág. 35-36), cinco amostras apresentaram alfas entre 0,82 e 0,93; validade convergente com autoestima (0,52), lócus interno (0,40) e otimismo (0,49), e correlação negativa esperada com ansiedade geral (-0,54).",
      "No Brasil, Sbicigo et al. (2012, N = 1.007 adolescentes no RS) confirmaram estrutura unidimensional (alfa = 0,85), usando âncoras de veracidade ('Não é verdade...' a 'Totalmente verdade...').",
      "Calcular o Ômega de McDonald diretamente sobre escalas_itens.csv na amostra coletada.",
    ],
    ethicalAndClinicalCare: [
      "Escala começa em 1 (faixa 10-40); nunca subtrair ou tratar como 0-30 ao comparar com normas.",
      "Não interpretar como traço imutável ou aptidão cognitiva real, mas como percepção subjetiva de competência.",
    ],
    platformReconciliationAlert: {
      severity: "warning",
      title: "Pendência documental da fonte e fraseado em português europeu",
      details: [
        "1) Os 10 itens aplicados no site estão corretos e íntegros (1 a 4, soma 10-40), mas trazem fraseado em português europeu (ex.: 'agarrar as minhas intenções', 'Graças ao meu engenho', 'ocorrem-me várias formas').",
        "2) O comentário em GSEPage.tsx e instruments.ts atribui a adaptação a 'Teixeira & Ferreira (2020)', referência não localizada no Crossref.",
        "3) Em revisão anterior do projeto sem IGT constava outra escala (NGSE, 8 itens, Balsan et al., 2020), distinta da GSE de 10 itens aprovada no Parecer CEP 8.941.642.",
        "Ação sugerida para a dissertação: manter os dados de coleta intactos, registrar qual fonte lusófona/brasileira sustenta a redação aplicada (Nunes, Schwarzer & Jerusalem, 1999 vs versão portuguesa com âncoras de concordância) e justificar transparentemente no Método.",
      ],
    },
    participantInstruction:
      "As afirmações a seguir referem-se à sua crença na própria capacidade de lidar com desafios e situações difíceis. Indique o quanto você concorda ou discorda de cada uma delas.",
    extractedData: {
      datasetFiles: ["participantes_largo.csv", "escalas_itens.csv", "Dados · GSE"],
      variables: "gse_item_1 .. gse_item_10 (1 a 4), gse_total / total_score (10 a 40)",
      howComputedInCode:
        "2 páginas (5+5 itens) em GSEPage.tsx; index.tsx valida 10 inteiros de 1 a 4 e grava soma direta.",
    },
    references: [
      "Schwarzer, R., & Jerusalem, M. (1995). Generalized Self-Efficacy Scale (GSE). In J. Weinman, S. Wright, & M. Johnston (Eds.), Measures in health psychology: A user's portfolio (pp. 35-37). NFER-Nelson.",
      "Sbicigo, J. B., Teixeira, M. A. P., Dias, A. C. G., & Dell'Aglio, D. D. (2012). Propriedades Psicométricas da Escala de Autoeficácia Geral Percebida (EAGP). Psico (PUCRS), 43(2), 139-146.",
      "Souza, I., & Souza, M. A. (2004). Validação da Escala de Auto-Eficácia Geral Percebida. Revista Universidade Rural: Série Ciências Humanas, 26(1-2), 12-17.",
      "Leme, V. B. R., Coimbra, S., Gato, J., Fontaine, A. M., & Del Prette, Z. A. P. (2013). Confirmatory Factor Analysis of the Generalized Self-Efficacy Scale in Brazil and Portugal. The Spanish Journal of Psychology, 16, E93.",
    ],
  },
  {
    id: "igt",
    badge: "Desfecho Primário (Y)",
    name: "Iowa Gambling Task (IGT)",
    authorsOriginal: "Bechara, A., Damasio, A. R., Damasio, H., & Anderson, S. W. (1994)",
    adaptationBrazil: "Implementação computadorizada própria em blocos (5 x 20 jogadas), mantida por decisão metodológica frente ao PsyToolkit",
    description:
      "Tarefa comportamental computadorizada que simula tomada de decisão em tempo real sob incerteza, ambiguidade e risco, opondo baralhos de ganho imediato alto e prejuízo futuro (desvantajosos A e B) a baralhos de ganho imediato menor e lucro a longo prazo (vantajosos C e D).",
    meanTime: "10 a 15 minutos",
    targetPopulation: "Adultos (amostras neurológicas, psiquiátricas e população geral)",
    recommendedUses: [
      "Avaliação do desempenho decisório global por escore líquido (C+D)-(A+B)",
      "Estudo da curva de aprendizagem entre decisões sob ambiguidade (Bloco 1) e sob risco aprendido (Blocos 3 a 5)",
      "Análises dinâmicas tentativa-a-tentativa de latência (TR) e acoplamento temporal (ρDCCA e DPCCA intraindividuais)",
    ],
    structure: {
      itemsCount: "100 seleções livres entre 4 baralhos (A, B, C, D), sem revelar o total de rodadas ao participante",
      responseFormat: "Clique ou toque no baralho escolhido e confirmação visual de ganho/perda em R$ fictícios (saldo inicial R$ 2.000)",
      timeWindow: "Tempo real durante a tarefa",
      dimensionality: "Desfecho comportamental global (NET Total), trajetória em 5 blocos (NET1..NET5) e série de 100 tentativas.",
    },
    dimensions: [
      {
        title: "Baralhos Desvantajosos (A e B) - Ganho R$ 100 / Prejuízo líquido -R$ 250 a cada 10 cartas",
        detail:
          "Deck A aplica punições mais frequentes de menor magnitude; Deck B aplica punição rara de alta magnitude (-R$ 1.250). Ambos levam à perda acumulada no longo prazo.",
      },
      {
        title: "Baralhos Vantajosos (C e D) - Ganho R$ 50 / Lucro líquido +R$ 250 a cada 10 cartas",
        detail:
          "Deck C aplica punições pequenas frequentes; Deck D aplica punição rara moderada (-R$ 250). Ambos produzem ganho líquido positivo a longo prazo.",
      },
    ],
    scoringAndCutoffs: {
      method: "Escore líquido NET = (N_vantajosos [C+D]) - (N_desvantajosos [A+B]).",
      range: "NET Total: -100 a +100. NET por bloco (20 cartas): -20 a +20 em net1..net5.",
      cutoffs: [
        "NET Total > 0 indica preferência líquida por baralhos vantajosos; NET < 0 indica predomínio de escolhas desvantajosas ('miopia para o futuro').",
        "Não há corte clínico absoluto unificado entre autores; analisa-se o NET contínuo e a evolução do Bloco 1 ao Bloco 5.",
      ],
      referenceValues:
        "Em Bechara et al. (1994, n = 44 controles saudáveis, Fig. 3 pág. 12), controles normais obtiveram média positiva próxima de +37 no escore (C+D)-(A+B), aprendendo progressivamente a preferir C e D, enquanto pacientes ventromediais tiveram saldo negativo (~ -16 a -26), sem diferença por idade, sexo ou escolaridade dentro de cada grupo.",
    },
    psychometricEvidence: [
      "Bechara et al. (1994) mostraram que sujeitos saudáveis exploram inicialmente todos os baralhos (inclusive A e B), mas migram sistematicamente para C e D conforme integram feedback somático/emocional das perdas.",
      "Os blocos iniciais (1-20 e 21-40) refletem decisão sob ambiguidade; os blocos tardios (41-100) refletem decisão sob risco aprendido.",
      "Decisão registrada na plataforma: manutenção dos 5 blocos com 20 tentativas e 4 grupos de balanceamento espacial (igt_group 0..3) para controlar viés de posição.",
    ],
    ethicalAndClinicalCare: [
      "Não inferir lesão neurológica a partir de NET negativo em amostra comunitária online; no IGT web, desatenção ou pressa também reduzem o escore.",
      "Tempo de resposta (response_time_ms) é fortemente assimétrico; tratar por mediana ou GLMM (Gamma/Inversa Gaussiana).",
      "Em dispositivos touch/mobile, hover_switches tende naturalmente a zero; analisar hesitação de cursor apenas quando input_type = mouse.",
    ],
    platformReconciliationAlert: {
      severity: "ok",
      title: "Paridade verificada com Bechara et al. (1994) e decisão sobre 5 blocos",
      details: [
        "Estrutura de recompensas/penalidades mantém R$ 2.000 iniciais e proporções de Bechara et al. (1994) por baralho, com randomização de posição via igt_group (0..3) e registro completo das 100 jogadas para LMM por blocos e ρDCCA/DPCCA.",
      ],
    },
    participantInstruction:
      "Objetivo: acumular o máximo de lucro possível a partir de R$ 2.000 fictícios escolhendo uma carta por vez em qualquer um dos quatro baralhos, podendo alternar livremente.",
    extractedData: {
      datasetFiles: [
        "participantes_largo.csv",
        "igt_tentativas.csv",
        "dcca_intraindividual_resultados.csv",
      ],
      variables:
        "igt_group, final_balance, count_advantageous, count_disadvantageous, net_total, net1..net5, além de trial_number, deck_chosen, deck_position, gain, loss, net_gain, running_total, response_time_ms, advantageous, hover_switches, input_type",
      howComputedInCode:
        "Gravado por tentativa em igt_trials e consolidado por bloco de 20 jogadas em igt_summary no servidor.",
    },
    references: [
      "Bechara, A., Damasio, A. R., Damasio, H., & Anderson, S. W. (1994). Insensitivity to future consequences following damage to human prefrontal cortex. Cognition, 50(1-3), 7-15.",
      "Aram, S., et al. (2019). The Iowa Gambling Task: a review of the historical evolution, scientific basis, and use in functional neuroimaging. SAGE Open, 9(3).",
    ],
  },
];
