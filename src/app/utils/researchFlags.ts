export interface ParticipantQualityRow {
  participant_id: string;
  participant: any;
  socio: any | null;
  css33: any | null;
  gad7: any | null;
  gse: any | null;
  igtSum: any | null;
  age: number | null;
  longstring_css33: number;
  flag_tcle: boolean;
  flag_idade_18_25: boolean;
  flag_26_plus: boolean;
  flag_escalas_completas: boolean;
  flag_igt_100: boolean;
  flag_tempo_atipico: boolean;
  flag_longstring_alerta: boolean;
  flag_atencao_ok: boolean;
  flag_elegivel_analise: boolean;
}

export interface BlockCurvePoint {
  block: string;
  label: string;
  vantajosoPct: number;
  desvantajosoPct: number;
  net: number;
}

/** Longest run of identical values across a scale response object (items 1..N) */
export function computeMaxLongstring(responses: Record<string, number> | undefined, count: number): number {
  if (!responses) return 0;
  let maxRun = 0;
  let curRun = 0;
  let prev: number | null = null;
  for (let i = 1; i <= count; i++) {
    const val = responses[`item_${i}`];
    if (val === undefined || val === null) {
      curRun = 0;
      prev = null;
      continue;
    }
    if (val === prev) {
      curRun += 1;
    } else {
      curRun = 1;
      prev = val;
    }
    if (curRun > maxRun) maxRun = curRun;
  }
  return maxRun;
}

/** Joins all endpoints by participant_id and derives non-destructive research flags */
export function buildUnifiedQualityRows(
  participants: any[],
  socioList: any[],
  css33List: any[],
  gad7List: any[],
  gseList: any[],
  igtSummaries: any[]
): ParticipantQualityRow[] {
  const byId = (arr: any[]) => {
    const m = new Map<string, any>();
    arr.forEach((r) => {
      if (r?.participant_id) m.set(r.participant_id, r);
    });
    return m;
  };
  const socioMap = byId(socioList);
  const cssMap = byId(css33List);
  const gadMap = byId(gad7List);
  const gseMap = byId(gseList);
  const igtMap = byId(igtSummaries);

  return participants.map((p) => {
    const pid = p.participant_id;
    const socio = socioMap.get(pid) ?? null;
    const css33 = cssMap.get(pid) ?? null;
    const gad7 = gadMap.get(pid) ?? null;
    const gse = gseMap.get(pid) ?? null;
    const igtSum = igtMap.get(pid) ?? null;

    const ageNum = socio?.age != null && !isNaN(Number(socio.age)) ? Number(socio.age) : null;
    const longstring_css33 = computeMaxLongstring(css33?.responses, 33);
    const dur = p.duration_minutes != null ? Number(p.duration_minutes) : null;

    const flag_tcle = Boolean(p.consent_at);
    const flag_idade_18_25 = ageNum !== null && ageNum >= 18 && ageNum <= 25;
    const flag_26_plus = ageNum !== null && ageNum > 25;
    const flag_escalas_completas = Boolean(css33 && gad7 && gse);
    const flag_igt_100 = Boolean(igtSum && Number(igtSum.total_trials) === 100);
    const flag_tempo_atipico = dur !== null && (dur < 5 || dur > 120);
    const flag_longstring_alerta = longstring_css33 >= 12;
    const flag_atencao_ok = !(dur !== null && dur < 5) && !flag_longstring_alerta;
    const flag_elegivel_analise =
      flag_tcle && flag_idade_18_25 && flag_escalas_completas && flag_igt_100 && flag_atencao_ok;

    return {
      participant_id: pid,
      participant: p,
      socio,
      css33,
      gad7,
      gse,
      igtSum,
      age: ageNum,
      longstring_css33,
      flag_tcle,
      flag_idade_18_25,
      flag_26_plus,
      flag_escalas_completas,
      flag_igt_100,
      flag_tempo_atipico,
      flag_longstring_alerta,
      flag_atencao_ok,
      flag_elegivel_analise,
    };
  });
}

/**
 * Converts block net scores (net1..net5, where each block has 20 choices and net = adv - disadv)
 * into % advantageous (C+D) vs % disadvantageous (A+B) for the green vs red learning curve.
 */
export function computeSummaryBlockCurves(summary: {
  net1: number;
  net2: number;
  net3: number;
  net4: number;
  net5: number;
} | null | undefined): BlockCurvePoint[] {
  if (!summary) return [];
  const nets = [summary.net1, summary.net2, summary.net3, summary.net4, summary.net5];
  const labels = ["1-20", "21-40", "41-60", "61-80", "81-100"];
  return nets.map((rawNet, idx) => {
    const net = Number(rawNet ?? 0);
    const advPct = Math.max(0, Math.min(100, Math.round((20 + net) * 2.5 * 10) / 10));
    const disadvPct = Math.round((100 - advPct) * 10) / 10;
    return {
      block: `Bloco ${idx + 1}`,
      label: `B${idx + 1} (${labels[idx]})`,
      vantajosoPct: advPct,
      desvantajosoPct: disadvPct,
      net,
    };
  });
}

/** Computes average green vs red % across all completed IGT summaries */
export function computeCohortBlockCurves(summaries: any[]): BlockCurvePoint[] {
  if (!summaries || summaries.length === 0) return [];
  const labels = ["1-20", "21-40", "41-60", "61-80", "81-100"];
  const keys = ["net1", "net2", "net3", "net4", "net5"] as const;
  return keys.map((k, idx) => {
    const avgNet =
      summaries.reduce((acc, s) => acc + Number(s?.[k] ?? 0), 0) / summaries.length;
    const advPct = Math.max(0, Math.min(100, Math.round((20 + avgNet) * 2.5 * 10) / 10));
    const disadvPct = Math.round((100 - advPct) * 10) / 10;
    return {
      block: `Bloco ${idx + 1}`,
      label: `B${idx + 1} (${labels[idx]})`,
      vantajosoPct: advPct,
      desvantajosoPct: disadvPct,
      net: Math.round(avgNet * 10) / 10,
    };
  });
}
