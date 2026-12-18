import { ParticipantQualityRow } from "./researchFlags";
import { buildCodebookCSVText, buildCodebookMarkdownText } from "../data/studyGuideData";
import {
  DEFAULT_IGT_DCCA_SCALES,
  computeParticipantIntraindividualDCCA,
  computeCohortDMC2,
  type IGTSeriesKey,
} from "./dccaMath";

export type DelimiterOption = "," | ";";
export type MissingTokenOption = "" | "NA";
export type BooleanFormatOption = "native" | "numeric01";

export interface DelimitedExportOptions {
  delimiter: DelimiterOption;
  missingToken: MissingTokenOption;
  booleanFormat: BooleanFormatOption;
  bom: boolean;
}

export type ServicePresetId = "jasp_jamovi" | "r_studio" | "spss_excel" | "osf_zenodo" | "dcca_dpcca";

export const LAST_EXPORT_KEY = "cyberstudy_last_export_at";

export const SERVICE_PRESETS: Record<
  ServicePresetId,
  {
    id: ServicePresetId;
    name: string;
    subtitle: string;
    format: DelimitedExportOptions;
    excludeTechnicalLocked: boolean;
    steps: string[];
    caution: string;
  }
> = {
  jasp_jamovi: {
    id: "jasp_jamovi",
    name: "JASP & jamovi",
    subtitle: "Ômega de McDonald, Spearman, parciais e moderação visual",
    format: { delimiter: ",", missingToken: "", booleanFormat: "native", bom: true },
    excludeTechnicalLocked: true,
    steps: [
      "Baixe e descompacte o pacote .zip.",
      "No JASP ou jamovi, abra escalas_itens.csv para calcular Ômega de McDonald (CSS-33 0-4, GAD-7 0-3, GSE 1-4).",
      "Abra participantes_largo.csv para análises principais filtrando flag_elegivel_analise = TRUE.",
    ],
    caution: "Células vazias são reconhecidas automaticamente como valores ausentes pelo JASP e pelo jamovi.",
  },
  r_studio: {
    id: "r_studio",
    name: "R & RStudio",
    subtitle: "Regressão, bootstrap, modelo misto por blocos e ρDCCA intraindividual",
    format: { delimiter: ",", missingToken: "NA", booleanFormat: "native", bom: false },
    excludeTechnicalLocked: true,
    steps: [
      "Baixe e extraia o pacote .zip numa pasta do projeto no RStudio.",
      "Execute script_inicial_analise.R para carregar os três CSVs com NA explícito e sem BOM.",
      "Use igt_tentativas.csv para calcular o ρDCCA individual nas 100 tentativas por participante.",
    ],
    caution: "Não aplicar ρDCCA transversalmente entre participantes; usar exclusivamente na série longa de cada indivíduo.",
  },
  spss_excel: {
    id: "spss_excel",
    name: "SPSS & Excel (PT-BR)",
    subtitle: "Separador ponto e vírgula (;) e indicadores numéricos 1/0",
    format: { delimiter: ";", missingToken: "", booleanFormat: "numeric01", bom: true },
    excludeTechnicalLocked: true,
    steps: [
      "Extraia o pacote .zip.",
      "No Excel em português, dê duplo clique direto nos arquivos CSV (UTF-8 com BOM e ponto e vírgula já abrem nas colunas corretas).",
      "No SPSS, use File > Import Data > CSV Data com delimitador ponto e vírgula (;).",
    ],
    caution: "Flags booleanas saem como 1 (Sim) e 0 (Não) para facilitar filtros numéricos diretos no SPSS.",
  },
  osf_zenodo: {
    id: "osf_zenodo",
    name: "OSF, Zenodo & Figshare",
    subtitle: "Conjunto anonimizado com Codebook e README para ciência aberta",
    format: { delimiter: ",", missingToken: "NA", booleanFormat: "native", bom: false },
    excludeTechnicalLocked: true,
    steps: [
      "Confira antes se o TCLE e o parecer vigente do CEP autorizam o compartilhamento público de dados anonimizados.",
      "Revise campos abertos sociodemográficos (ocupação/medicação) para checar se há qualquer menção identificável.",
      "Suba os arquivos da pasta extraída no OSF, Zenodo ou Figshare junto com CODEBOOK.md e README_DATA_DEPOSIT.md.",
    ],
    caution: "IP, User-Agent, cidade/estado técnicos e contatos (opt-in) são bloqueados automaticamente neste pacote.",
  },
  dcca_dpcca: {
    id: "dcca_dpcca",
    name: "ρDCCA & DPCCA (R + Python)",
    subtitle: "Matriz calculada no navegador + séries alinhadas de 100 jogadas + scripts prontos",
    format: { delimiter: ",", missingToken: "NA", booleanFormat: "native", bom: false },
    excludeTechnicalLocked: true,
    steps: [
      "Baixe e extraia o pacote .zip.",
      "Abra dcca_intraindividual_resultados_*.csv direto no JASP, jamovi ou R para cruzar rhoDCCA e DPCCA com CSS-33, GSE e GAD-7.",
      "Rode script_inicial_analise.R (CRAN DCCA/DFA) ou script_dpcca_python.py sobre igt_tentativas_*.csv para p-valores por surrogates ou novas janelas.",
    ],
    caution: "Usa 100 tentativas alinhadas por participante (escalas s = 4..25); nunca misturar com rhoDCCA transversal.",
  },
};

export function formatDelimitedString(
  headers: string[],
  rows: any[][],
  options: DelimitedExportOptions
): string {
  const { delimiter, missingToken, booleanFormat, bom } = options;

  const formatCell = (val: any): string => {
    if (val === null || val === undefined || val === "") {
      return missingToken;
    }
    if (typeof val === "boolean") {
      if (booleanFormat === "numeric01") return val ? "1" : "0";
      return val ? "TRUE" : "FALSE";
    }
    let str = typeof val === "object" ? JSON.stringify(val) : String(val);
    // Texto começando com = + - @ vira fórmula no Excel; o apóstrofo neutraliza. Números não mudam.
    if (typeof val === "string" && /^[=+\-@\t\r]/.test(str) && !Number.isFinite(Number(str.replace(",", ".")))) str = "'" + str;
    const needsQuote = str.includes(delimiter) || str.includes('"') || str.includes("\n") || str.includes("\r");
    return needsQuote ? `"${str.replace(/"/g, '""')}"` : str;
  };

  const lines = [
    headers.join(delimiter),
    ...rows.map((r) => r.map(formatCell).join(delimiter)),
  ];
  return (bom ? "\ufeff" : "") + lines.join("\n");
}

export function triggerTextDownload(filename: string, content: string, mime = "text/csv;charset=utf-8;") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const CSS_ORIG_EXCESS = [1, 2, 11, 13, 18, 19, 21, 30];
const CSS_ORIG_COMPULSION = [3, 6, 8, 12, 14, 17, 24, 25];
const CSS_ORIG_DISTRESS = [5, 7, 10, 20, 22, 23, 29, 31];
const CSS_ORIG_REASSURANCE = [4, 15, 16, 26, 27, 32];
const CSS_ORIG_MISTRUST_REV = [9, 28, 33];
const CSS12_ITEMS = [1, 2, 4, 10, 12, 13, 14, 16, 17, 20, 22, 26];

export function computeLiteratureCSSScores(responses: Record<string, any> | undefined | null) {
  if (!responses || typeof responses !== "object") {
    return {
      css33_total_reverso: null,
      css30_sem_mistrust: null,
      css12_total: null,
      css_excess_orig: null,
      css_compulsion_orig: null,
      css_distress_orig: null,
      css_reassurance_orig: null,
      css_mistrust_orig_rev: null,
    };
  }
  const hasAll33 = Array.from({ length: 33 }, (_, i) => responses[`item_${i + 1}`]).every(
    (v) => v !== undefined && v !== null && !Number.isNaN(Number(v))
  );
  if (!hasAll33) {
    return {
      css33_total_reverso: null,
      css30_sem_mistrust: null,
      css12_total: null,
      css_excess_orig: null,
      css_compulsion_orig: null,
      css_distress_orig: null,
      css_reassurance_orig: null,
      css_mistrust_orig_rev: null,
    };
  }

  const getVal = (idx: number) => Number(responses[`item_${idx}`]);
  const sumItems = (indices: number[]) => indices.reduce((acc, idx) => acc + getVal(idx), 0);

  const css_excess_orig = sumItems(CSS_ORIG_EXCESS);
  const css_compulsion_orig = sumItems(CSS_ORIG_COMPULSION);
  const css_distress_orig = sumItems(CSS_ORIG_DISTRESS);
  const css_reassurance_orig = sumItems(CSS_ORIG_REASSURANCE);
  const css_mistrust_orig_rev = CSS_ORIG_MISTRUST_REV.reduce((acc, idx) => acc + (4 - getVal(idx)), 0);

  const css30_sem_mistrust = css_excess_orig + css_compulsion_orig + css_distress_orig + css_reassurance_orig;
  const css33_total_reverso = css30_sem_mistrust + css_mistrust_orig_rev;
  const css12_total = sumItems(CSS12_ITEMS);

  return {
    css33_total_reverso,
    css30_sem_mistrust,
    css12_total,
    css_excess_orig,
    css_compulsion_orig,
    css_distress_orig,
    css_reassurance_orig,
    css_mistrust_orig_rev,
  };
}

export function buildWideExport(rows: ParticipantQualityRow[], excludeTechnical: boolean) {
  const headers = [
    "participant_id",
    "created_at",
    "status",
    "src",
    "duration_minutes",
    "igt_group",
    "device_type",
    "browser",
    "os",
    ...(excludeTechnical ? [] : ["ip_address", "country", "state", "city", "user_agent"]),
    "age",
    "fora_faixa_alvo",
    "gender",
    "race_color",
    "religion",
    "education",
    "occupation",
    "marital_status",
    "monthly_income",
    "internet_hours",
    "chronic_condition",
    "psychiatric_diagnosis",
    "medications",
    "health_search_frequency",
    "health_sources",
    "healthcare_access",
    "state_uf",
    "css33_total",
    "css33_compulsion",
    "css33_distress",
    "css33_excess",
    "css33_reassurance",
    "css33_distrust",
    "css33_total_reverso",
    "css30_sem_mistrust",
    "css12_total",
    "css_excess_orig",
    "css_compulsion_orig",
    "css_distress_orig",
    "css_reassurance_orig",
    "css_mistrust_orig_rev",
    "gad7_total",
    "gse_total",
    "igt_total_trials",
    "igt_final_balance",
    "igt_count_advantageous",
    "igt_count_disadvantageous",
    "igt_net_total",
    "igt_net1",
    "igt_net2",
    "igt_net3",
    "igt_net4",
    "igt_net5",
    "shared_link",
    "shared_image",
    "share_link_count",
    "share_image_count",
    "longstring_css33",
    "flag_tcle",
    "flag_idade_18_25",
    "flag_26_plus",
    "flag_escalas_completas",
    "flag_igt_100",
    "flag_tempo_atipico",
    "flag_longstring_alerta",
    "flag_atencao_ok",
    "flag_elegivel_analise",
  ];

  const csvRows = rows.map((r) => {
    const litCss = computeLiteratureCSSScores(r.css33?.responses);
    return [
      r.participant_id,
      r.participant.created_at,
      r.participant.status,
      r.participant.src || "direto",
      r.participant.duration_minutes,
      r.participant.igt_group,
      r.participant.device_type,
      r.participant.browser,
      r.participant.os,
      ...(excludeTechnical
        ? []
        : [
            r.participant.ip_address,
            r.participant.country,
            r.participant.state,
            r.participant.city,
            r.participant.user_agent,
          ]),
      r.socio?.age,
      r.socio?.fora_faixa_alvo,
      r.socio?.gender,
      r.socio?.race_color,
      r.socio?.religion,
      r.socio?.education,
      r.socio?.occupation,
      r.socio?.marital_status,
      r.socio?.monthly_income,
      r.socio?.internet_hours,
      r.socio?.chronic_condition,
      r.socio?.psychiatric_diagnosis,
      r.socio?.medications,
      r.socio?.health_search_frequency,
      r.socio?.health_sources,
      r.socio?.healthcare_access,
      r.socio?.state_uf,
      r.css33?.total_score,
      r.css33?.score_compulsion,
      r.css33?.score_distress,
      r.css33?.score_excess,
      r.css33?.score_reassurance,
      r.css33?.score_distrust,
      litCss.css33_total_reverso,
      litCss.css30_sem_mistrust,
      litCss.css12_total,
      litCss.css_excess_orig,
      litCss.css_compulsion_orig,
      litCss.css_distress_orig,
      litCss.css_reassurance_orig,
      litCss.css_mistrust_orig_rev,
      r.gad7?.total_score,
      r.gse?.total_score,
      r.igtSum?.total_trials,
      r.igtSum?.final_balance,
      r.igtSum?.count_advantageous,
      r.igtSum?.count_disadvantageous,
      r.igtSum?.net_total,
      r.igtSum?.net1,
      r.igtSum?.net2,
      r.igtSum?.net3,
      r.igtSum?.net4,
      r.igtSum?.net5,
      Boolean(r.participant.shared_link),
      Boolean(r.participant.shared_image),
      r.participant.share_link_count ?? 0,
      r.participant.share_image_count ?? 0,
      r.longstring_css33,
      r.flag_tcle,
      r.flag_idade_18_25,
      r.flag_26_plus,
      r.flag_escalas_completas,
      r.flag_igt_100,
      r.flag_tempo_atipico,
      r.flag_longstring_alerta,
      r.flag_atencao_ok,
      r.flag_elegivel_analise,
    ];
  });

  return { headers, rows: csvRows };
}

export function buildItemsExport(rows: ParticipantQualityRow[]) {
  const headers = [
    "participant_id",
    "flag_elegivel_analise",
    "css33_total",
    ...Array.from({ length: 33 }, (_, i) => `css33_item_${i + 1}`),
    "gad7_total",
    ...Array.from({ length: 7 }, (_, i) => `gad7_item_${i + 1}`),
    "gse_total",
    ...Array.from({ length: 10 }, (_, i) => `gse_item_${i + 1}`),
  ];
  const csvRows = rows.map((r) => [
    r.participant_id,
    r.flag_elegivel_analise,
    r.css33?.total_score,
    ...Array.from({ length: 33 }, (_, i) => r.css33?.responses?.[`item_${i + 1}`]),
    r.gad7?.total_score,
    ...Array.from({ length: 7 }, (_, i) => r.gad7?.responses?.[`item_${i + 1}`]),
    r.gse?.total_score,
    ...Array.from({ length: 10 }, (_, i) => r.gse?.responses?.[`item_${i + 1}`]),
  ]);
  return { headers, rows: csvRows };
}

// Pausas por jogada (vazio em jogadas gravadas antes de o app registrar isso)
function colunasPausa(t: any) {
  const n = (v: unknown) => (v == null || v === "" || !Number.isFinite(Number(v)) ? "" : Number(v));
  return [
    n(t.oculto_ms),
    n(t.oculto_resultado_ms),
    t.retomada == null ? "" : t.retomada ? 1 : 0,
    n(t.retomada_apos_ms),
    t.ts_escolha ? new Date(Number(t.ts_escolha)).toISOString() : "",
  ];
}

export function buildTrialsExport(
  rows: ParticipantQualityRow[],
  allTrials: any[]
) {
  const allowedIds = new Set(rows.map((r) => r.participant_id));
  const flagMap = new Map(rows.map((r) => [r.participant_id, r.flag_elegivel_analise]));
  const filtered = (allTrials || [])
    .filter((t: any) => allowedIds.has(t.participant_id))
    .filter((t: any) => (t.session_status ?? "complete") === "complete")
    .sort((a: any, b: any) =>
      a.participant_id === b.participant_id
        ? Number(a.trial_number) - Number(b.trial_number)
        : String(a.participant_id).localeCompare(String(b.participant_id))
    );

  const headers = [
    "participant_id",
    "flag_elegivel_analise",
    "block",
    "trial_in_block",
    "trial_number",
    "deck_chosen",
    "deck_position",
    "gain",
    "loss",
    "net_gain",
    "running_total",
    "response_time_ms",
    "advantageous",
    "hover_switches",
    "n_toques_tela",
    "n_toques_fora",
    "n_pontos_mouse",
    "input_type",
    "oculto_ms",
    "oculto_resultado_ms",
    "retomada",
    "retomada_apos_ms",
    "horario_escolha",
  ];

  const csvRows = filtered.map((t: any) => {
    const tn = Number(t.trial_number);
    return [
      t.participant_id,
      flagMap.get(t.participant_id) ?? false,
      Math.ceil(tn / 20),
      ((tn - 1) % 20) + 1,
      tn,
      t.deck_chosen,
      t.deck_position,
      t.gain,
      t.loss,
      t.net_gain,
      t.running_total,
      t.response_time_ms,
      t.advantageous ? 1 : 0,
      t.hover_switches ?? 0,
      Array.isArray(t.screen_taps) ? t.screen_taps.length : "",
      Array.isArray(t.screen_taps) ? t.screen_taps.filter((p: any) => p?.alvo === "fora").length : "",
      Array.isArray(t.mouse_trail) ? t.mouse_trail.length : "",
      t.input_type || "unknown",
      ...colunasPausa(t),
    ];
  });

  return { headers, rows: csvRows };
}

// Sessões parciais (interrompidas): arquivo separado, só para funil/abandono.
// Não usar nas análises principais (ρDCCA, modelos de desempenho).
export function buildIncompleteTrialsExport(allTrials: any[]) {
  const headers = [
    "participant_id",
    "session_status",
    "block",
    "trial_in_block",
    "trial_number",
    "deck_chosen",
    "deck_position",
    "gain",
    "loss",
    "net_gain",
    "running_total",
    "response_time_ms",
    "advantageous",
    "hover_switches",
    "n_toques_tela",
    "n_toques_fora",
    "n_pontos_mouse",
    "input_type",
    "oculto_ms",
    "oculto_resultado_ms",
    "retomada",
    "retomada_apos_ms",
    "horario_escolha",
  ];
  const filtered = (allTrials || [])
    .filter((t: any) => t.session_status === "partial")
    .sort((a: any, b: any) =>
      a.participant_id === b.participant_id
        ? Number(a.trial_number) - Number(b.trial_number)
        : String(a.participant_id).localeCompare(String(b.participant_id))
    );
  const csvRows = filtered.map((t: any) => {
    const tn = Number(t.trial_number);
    return [
      t.participant_id,
      "partial",
      Math.ceil(tn / 20),
      ((tn - 1) % 20) + 1,
      tn,
      t.deck_chosen,
      t.deck_position,
      t.gain,
      t.loss,
      t.net_gain,
      t.running_total,
      t.response_time_ms,
      t.advantageous ? 1 : 0,
      t.hover_switches ?? 0,
      Array.isArray(t.screen_taps) ? t.screen_taps.length : "",
      Array.isArray(t.screen_taps) ? t.screen_taps.filter((p: any) => p?.alvo === "fora").length : "",
      Array.isArray(t.mouse_trail) ? t.mouse_trail.length : "",
      t.input_type || "unknown",
      ...colunasPausa(t),
    ];
  });
  return { headers, rows: csvRows };
}

export function buildContactsExport(contacts: any[]) {
  const headers = ["created_at", "name", "email", "summary_optin", "future_optin"];
  const csvRows = (contacts || []).map((c: any) => [
    c.created_at,
    c.name,
    c.email,
    c.summary_optin,
    c.future_optin,
  ]);
  return { headers, rows: csvRows };
}

export function buildCondicoesSaudeExport(rows: any[]) {
  const headers = ["participant_id", "condicao_texto", "updated_at"];
  const csvRows = (rows || []).map((r: any) => [r.participant_id, r.condicao_texto, r.updated_at]);
  return { headers, rows: csvRows };
}

export function buildRStarterScript(dateStr: string): string {
  return `# Script inicial de importacao - CyberStudyUSP (${dateStr})
# Execute com os arquivos extraidos no mesmo diretorio de trabalho (setwd).

largo <- read.csv("participantes_largo_${dateStr}.csv", stringsAsFactors = FALSE)
itens <- read.csv("escalas_itens_${dateStr}.csv", stringsAsFactors = FALSE)
igt_trials <- read.csv("igt_tentativas_${dateStr}.csv", stringsAsFactors = FALSE)

# 1. Recorte principal nao destrutivo (18-25 completas e atencao OK)
principal <- subset(largo, flag_elegivel_analise == TRUE)
cat("Total registrado:", nrow(largo), "| Elegiveis (18-25):", nrow(principal), "\\n")

# 2. Centralizacao para testar moderacao (H2: CSS-33 x GSE -> IGT NET Total)
principal$css33_c <- scale(principal$css33_total, center = TRUE, scale = FALSE)
principal$gse_c   <- scale(principal$gse_total, center = TRUE, scale = FALSE)

# Exemplo com covariavel GAD-7:
# mod_fit <- lm(igt_net_total ~ css33_c * gse_c + gad7_total, data = principal)
# summary(mod_fit)

# 3. Rho-DCCA estritamente intraindividual (por participante nas 100 tentativas)
# Dividir igt_trials por participant_id antes de calcular rhoDCCA (nunca transversal!):
# trials_ok <- subset(igt_trials, flag_elegivel_analise == TRUE)
# por_participante <- split(trials_ok, trials_ok$participant_id)
#
# Opcao A - pacote CRAN 'DCCA': rhodcca(y1, y2, m = ..., nu = 0, overlap = TRUE)
# library(DCCA)
# janelas <- c(4, 6, 8, 12, 16, 20)
# dcca_por_pessoa <- lapply(por_participante, function(df) {
#   if (nrow(df) < 100) return(NULL)
#   df <- df[order(df$trial_number), ]
#   rhodcca(df$advantageous, df$response_time_ms, m = janelas, nu = 0, overlap = TRUE)
# })
#
# Opcao B - pacote CRAN 'DFA': rhoDCCA(file, file2, scale = 2^(1/8), box_size = 4, m = 1)
# library(DFA)
# res_dfa <- rhoDCCA(df$advantageous, df$response_time_ms, scale = 2^(1/8), box_size = 4, m = 1)
#
# Nota sobre DPCCA (parcial, controlando 3a serie como running_total):
# Para controlar saldo acumulado, use DPCCA (Yuan et al., 2015), disponivel em Python via 'FluctuationAnalysisTools' ou matriz inversa de covariancia DCCA em R.
`;
}

export function buildDCCAResultsExport(
  rows: ParticipantQualityRow[],
  allTrials: any[],
  xKey: IGTSeriesKey = "advantageous",
  yKey: IGTSeriesKey = "response_time_ms",
  zKey: IGTSeriesKey | null = "hover_switches",
  scales: readonly number[] = DEFAULT_IGT_DCCA_SCALES,
  dmcYKey: IGTSeriesKey = "advantageous",
  dmcXKeys: IGTSeriesKey[] = ["response_time_ms", "hover_switches"]
) {
  const trialsByPid = new Map<string, any[]>();
  for (const t of allTrials || []) {
    const pid = String(t?.participant_id || "");
    if (!pid) continue;
    const list = trialsByPid.get(pid);
    if (list) list.push(t);
    else trialsByPid.set(pid, [t]);
  }

  const eligibleCohort = rows
    .map((r) => ({ participant_id: r.participant_id, trials: trialsByPid.get(r.participant_id) || [] }))
    .filter((p) => p.trials.length >= 10);
  const dmcCohort = computeCohortDMC2(eligibleCohort, dmcYKey, dmcXKeys, scales);

  const headers = [
    "participant_id",
    "flag_elegivel_analise",
    "flag_idade_18_25",
    "css33_total",
    "gse_total",
    "gad7_total",
    "igt_net_total",
    "igt_trials",
    "serie_x",
    "serie_y",
    "controle_z",
    "rho_media",
    ...scales.map((s) => `rho_s${s}`),
    ...(zKey ? ["dpcca_media", ...scales.map((s) => `dpcca_s${s}`)] : []),
    "dmc2_y",
    "dmc2_preditores",
    "dmc2_media",
    "dmc2_mse",
    ...scales.map((s) => `dmc2_s${s}`),
    ...scales.map((s) => `dmc2_diff_s${s}`),
  ];

  const csvRows: any[][] = [];
  for (const r of rows) {
    const trials = trialsByPid.get(r.participant_id) || [];
    if (trials.length < 10) continue;
    const res = computeParticipantIntraindividualDCCA(r.participant_id, trials, xKey, yKey, zKey, scales);
    const dmc = dmcCohort.byParticipant.get(r.participant_id);
    csvRows.push([
      r.participant_id,
      r.flag_elegivel_analise,
      r.flag_idade_18_25,
      r.css33?.total_score,
      r.gse?.total_score,
      r.gad7?.total_score,
      r.igtSum?.net_total,
      res.trialCount,
      xKey,
      yKey,
      zKey ?? "nenhum",
      res.rhoMean,
      ...res.scales.map((sp) => sp.rho),
      ...(zKey ? [res.dpccaMean, ...res.scales.map((sp) => sp.dpcca)] : []),
      dmcYKey,
      dmcXKeys.filter((k) => k !== dmcYKey).join("+"),
      dmc?.dmc2Mean ?? null,
      dmc?.mse ?? null,
      ...(dmc ? dmc.scales.map((sp) => sp.dmc2) : scales.map(() => null)),
      ...(dmc ? dmc.scales.map((sp) => sp.diff) : scales.map(() => null)),
    ]);
  }

  return { headers, rows: csvRows };
}

export function buildPythonDPCCAScript(
  dateStr: string,
  xKey: IGTSeriesKey = "advantageous",
  yKey: IGTSeriesKey = "response_time_ms",
  zKey: IGTSeriesKey = "hover_switches"
): string {
  return `"""
Script Python - rhoDCCA e DPCCA intraindividual (Zebende 2011; Yuan et al., 2015)
Base: igt_tentativas_${dateStr}.csv (exportado do CyberStudyUSP).
Dependencias opcionais externas: pandas, numpy (para DPCCA direto), ou pip install dcca / FluctuationAnalysisTools.
"""

import numpy as np
import pandas as pd

SCALES = [4, 6, 8, 10, 12, 16, 20, 25]

def detrend(seg: np.ndarray) -> np.ndarray:
    x = np.arange(len(seg), dtype=float)
    coef = np.polyfit(x, seg, 1)
    return seg - (coef[0] * x + coef[1])

def rho_dcca(x: np.ndarray, y: np.ndarray, s: int):
    n = len(x)
    if n < s + 2:
        return np.nan
    xp = np.concatenate([[0.0], np.cumsum(x - np.mean(x))])
    yp = np.concatenate([[0.0], np.cumsum(y - np.mean(y))])
    sxy = sx2 = sy2 = 0.0
    for v in range(n - s):
        ex = detrend(xp[v : v + s + 1])
        ey = detrend(yp[v : v + s + 1])
        sxy += float(np.sum(ex * ey))
        sx2 += float(np.sum(ex * ex))
        sy2 += float(np.sum(ey * ey))
    denom = np.sqrt(sx2 * sy2)
    return sxy / denom if denom > 1e-12 else np.nan

def dpcca_xy_given_z(x: np.ndarray, y: np.ndarray, z: np.ndarray, s: int):
    r_xy = rho_dcca(x, y, s)
    r_xz = rho_dcca(x, z, s)
    r_yz = rho_dcca(y, z, s)
    if np.isnan(r_xy) or np.isnan(r_xz) or np.isnan(r_yz):
        return np.nan
    mat = np.array([[1.0, r_xy, r_xz], [r_xy, 1.0, r_yz], [r_xz, r_yz, 1.0]])
    if abs(np.linalg.det(mat)) <= 1e-9:
        return np.nan
    inv = np.linalg.inv(mat)
    return float(-inv[0, 1] / np.sqrt(inv[0, 0] * inv[1, 1]))

if __name__ == "__main__":
    df = pd.read_csv("igt_tentativas_${dateStr}.csv")
    out = []
    for pid, g in df.groupby("participant_id"):
        g = g.sort_values("trial_number")
        if len(g) < 30:
            continue
        x = g["${xKey}"].to_numpy(dtype=float)
        y = g["${yKey}"].to_numpy(dtype=float)
        z = g["${zKey}"].to_numpy(dtype=float)
        row = {"participant_id": pid, "trials": len(g)}
        for s in SCALES:
            row[f"rho_s{s}"] = rho_dcca(x, y, s)
            row[f"dpcca_s{s}"] = dpcca_xy_given_z(x, y, z, s)
        out.append(row)
    res = pd.DataFrame(out)
    res.to_csv("dpcca_python_${dateStr}.csv", index=False)
    print("Salvo dpcca_python_${dateStr}.csv com", len(res), "participantes.")
`;
}

export function buildServiceReadme(service: ServicePresetId, dateStr: string, totalRows: number, eligibleRows: number): string {
  const baseInfo = `Estudo: Cybercondria e Tomada de Decisao (FFCLRP-USP)\nProtocolo: CEP CAAE 02213126.2.0000.5407 (Parecer 8.941.642)\nExtraido em: ${dateStr}\nRegistros no recorte: ${totalRows} (elegiveis 18-25 completas: ${eligibleRows})\n`;
  if (service === "osf_zenodo") {
    return `# Deposito de Dados - CyberStudyUSP\n\n${baseInfo}\n## Arquivos incluidos\n- \`participantes_largo_${dateStr}.csv\`\n- \`escalas_itens_${dateStr}.csv\`\n- \`igt_tentativas_${dateStr}.csv\`\n- \`CODEBOOK.csv\` e \`CODEBOOK.md\`\n\n## Privacidade e Etica\n- Este pacote exclui por desenho IP, User-Agent, geolocalizacao tecnica e tabela \`study_contacts\`.\n- Antes de publicar em repositorio aberto (OSF, Zenodo ou Figshare), confirme autorizacao no TCLE/CEP vigente e revise respostas abertas sociodemograficas.\n`;
  }
  return `${baseInfo}\nArquivos incluidos:\n- participantes_largo_${dateStr}.csv\n- escalas_itens_${dateStr}.csv\n- igt_tentativas_${dateStr}.csv\n- CODEBOOK.csv e CODEBOOK.md\n\nNotas metodologicas:\n- CSS-33 pontuada estritamente de 0 a 4 por item (escore total 0 a 132).\n- Subescala: Reasseguramento (5 itens compoem apenas o total global).\n- Use flag_elegivel_analise para selecionar a amostra primaria 18-25 sem descartar dados brutos.\n- rhoDCCA aplica-se exclusivamente em nivel intraindividual nas 100 tentativas do IGT.\n`;
}

// ── Minimal zero-dependency ZIP (PKZIP Store, UTF-8 filenames) ─────────────────
const CRC32_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export function createStoredZipBlob(files: { name: string; content: string | Uint8Array }[]): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const dataBytes = typeof file.content === "string" ? encoder.encode(file.content) : file.content;
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  let centralSize = 0;
  for (const part of centralParts) centralSize += part.length;

  const endRecord = new Uint8Array(22);
  const ev = new DataView(endRecord.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, endRecord], { type: "application/zip" });
}

export function triggerZipDownload(filename: string, files: { name: string; content: string | Uint8Array }[]) {
  const blob = createStoredZipBlob(files);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export { buildCodebookCSVText, buildCodebookMarkdownText };
