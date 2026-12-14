/**
 * Motor matematico compartilhado para rhoDCCA (Zebende, 2011), DPCCA (Yuan et al., 2015)
 * e DMCx2 / diff_j / MSE(j) (Zebende & da Silva Filho, 2018; Ribeiro et al., 2025).
 * Usado tanto no calculo intraindividual tentativa-a-tentativa do IGT quanto no painel exploratorio.
 */

export const DEFAULT_IGT_DCCA_SCALES = [4, 6, 8, 10, 12, 16, 20, 25] as const;

export type IGTSeriesKey =
  | "advantageous"
  | "net_gain"
  | "response_time_ms"
  | "running_total"
  | "hover_switches";

export const IGT_SERIES_LABELS: Record<IGTSeriesKey, string> = {
  advantageous: "Escolha Vantajosa (0/1)",
  net_gain: "Ganho Liquido (R$)",
  response_time_ms: "Tempo de Resposta (ms)",
  running_total: "Saldo Acumulado (R$)",
  hover_switches: "Trocas de Foco (Hover)",
};

/** Remove tendencia linear de um segmento (OLS local) e devolve residuos */
export function detrendSegment(seg: number[]): number[] {
  const n = seg.length;
  if (n === 0) return [];
  const mx = (n - 1) / 2;
  const my = seg.reduce((s, v) => s + v, 0) / n;
  let sxy = 0;
  let sx2 = 0;
  for (let i = 0; i < n; i++) {
    const dx = i - mx;
    sxy += dx * (seg[i] - my);
    sx2 += dx * dx;
  }
  const b = sx2 !== 0 ? sxy / sx2 : 0;
  const a = my - b * mx;
  return seg.map((v, i) => v - (a + b * i));
}

/** Calcula perfil integrado (soma cumulativa centrada na media) */
function integratedProfile(arr: number[]): number[] {
  const n = arr.length;
  const mean = arr.reduce((a, b) => a + b, 0) / n;
  const prof = new Array<number>(n + 1);
  prof[0] = 0;
  for (let i = 0; i < n; i++) {
    prof[i + 1] = prof[i] + (arr[i] - mean);
  }
  return prof;
}

/** Calcula covariancia DCCA bruta (soma dos produtos residuais) em uma escala s */
function dccaCovarianceSums(X: number[], Y: number[], s: number) {
  const N = X.length;
  if (N < s + 2 || N !== Y.length || s < 2) return null;

  const Xp = integratedProfile(X);
  const Yp = integratedProfile(Y);
  const numWindows = N - s;

  let sumXY = 0;
  let sumX2 = 0;
  let sumY2 = 0;

  for (let v = 0; v < numWindows; v++) {
    const ex = detrendSegment(Xp.slice(v, v + s + 1));
    const ey = detrendSegment(Yp.slice(v, v + s + 1));
    for (let i = 0; i <= s; i++) {
      sumXY += ex[i] * ey[i];
      sumX2 += ex[i] * ex[i];
      sumY2 += ey[i] * ey[i];
    }
  }
  return { sumXY, sumX2, sumY2 };
}

/** rhoDCCA de Zebende (2011) em uma unica escala s */
export function dccaAtScale(X: number[], Y: number[], s: number): number | null {
  const sums = dccaCovarianceSums(X, Y, s);
  if (!sums) return null;
  const denom = Math.sqrt(sums.sumX2 * sums.sumY2);
  if (denom <= 1e-12) return null;
  const rho = sums.sumXY / denom;
  return Number.isNaN(rho) || !Number.isFinite(rho) ? null : Math.max(-1, Math.min(1, rho));
}

/** Curva completa rhoDCCA para intervalo continuo sMin..sMax */
export function dccaCurve(x: number[], y: number[], sMin: number, sMax: number) {
  const out: { s: number; rho: number }[] = [];
  for (let s = sMin; s <= sMax; s++) {
    const rho = dccaAtScale(x, y, s);
    if (rho !== null) out.push({ s, rho: +rho.toFixed(4) });
  }
  return out;
}

/**
 * DPCCA (Yuan et al., 2015) para 3 series: correlacao cruzada sem tendencia entre X e Y
 * removendo o efeito linear sem tendencia de uma 3a serie Z na escala s.
 * Baseado na inversao analitica da matriz 3x3 de correlacoes rhoDCCA(s).
 */
export function dpccaAtScale(X: number[], Y: number[], Z: number[], s: number): number | null {
  if (X.length !== Y.length || X.length !== Z.length) return null;
  const rXY = dccaAtScale(X, Y, s);
  const rXZ = dccaAtScale(X, Z, s);
  const rYZ = dccaAtScale(Y, Z, s);
  if (rXY === null || rXZ === null || rYZ === null) return null;

  // Matriz 3x3 simetrica P com 1 na diagonal:
  // [ 1,   rXY, rXZ ]
  // [ rXY, 1,   rYZ ]
  // [ rXZ, rYZ, 1   ]
  const det =
    1 +
    2 * rXY * rXZ * rYZ -
    rXY * rXY -
    rXZ * rXZ -
    rYZ * rYZ;

  if (!Number.isFinite(det) || Math.abs(det) <= 1e-9) {
    return null;
  }

  // Cofatores relevantes da inversa P^-1 (dividir por det cancela na formula parcial, desde que det > 0)
  const sign = det > 0 ? 1 : -1;
  const cXX = (1 - rYZ * rYZ) * sign;
  const cYY = (1 - rXZ * rXZ) * sign;
  const cXY = (rXZ * rYZ - rXY) * sign;

  if (cXX <= 1e-12 || cYY <= 1e-12) return null;
  const partial = -cXY / Math.sqrt(cXX * cYY);
  if (!Number.isFinite(partial)) return null;
  return Math.max(-1, Math.min(1, partial));
}

export function pearsonR(x: number[], y: number[]) {
  const n = x.length;
  if (n < 2 || n !== y.length) return null;
  const mx = x.reduce((a, b) => a + b, 0) / n;
  const my = y.reduce((a, b) => a + b, 0) / n;
  let sxy = 0;
  let sx2 = 0;
  let sy2 = 0;
  for (let i = 0; i < n; i++) {
    sxy += (x[i] - mx) * (y[i] - my);
    sx2 += (x[i] - mx) ** 2;
    sy2 += (y[i] - my) ** 2;
  }
  const denom = Math.sqrt(sx2 * sy2);
  if (denom === 0) return null;
  const r = sxy / denom;
  return Number.isNaN(r) ? null : +r.toFixed(4);
}

export function interpretRho(r: number) {
  const a = Math.abs(r);
  const d = r > 0 ? "positiva" : "negativa";
  if (a < 0.1) return { label: "negligenciavel", color: "text-slate-500", bar: "bg-slate-300" };
  if (a < 0.3) return { label: `fraca ${d}`, color: "text-amber-600", bar: "bg-amber-300" };
  if (a < 0.5) return { label: `moderada ${d}`, color: "text-orange-600", bar: "bg-orange-400" };
  if (a < 0.7) {
    return {
      label: `forte ${d}`,
      color: r > 0 ? "text-emerald-600" : "text-red-600",
      bar: r > 0 ? "bg-emerald-400" : "bg-red-400",
    };
  }
  return {
    label: `muito forte ${d}`,
    color: r > 0 ? "text-emerald-700" : "text-red-700",
    bar: r > 0 ? "bg-emerald-500" : "bg-red-500",
  };
}

export interface IntraindividualScalePoint {
  scale: number;
  rho: number | null;
  dpcca: number | null;
}

export interface ParticipantIntraindividualResult {
  participant_id: string;
  trialCount: number;
  scales: IntraindividualScalePoint[];
  rhoMean: number | null;
  dpccaMean: number | null;
}

function extractSeries(sortedTrials: any[], key: IGTSeriesKey): number[] {
  return sortedTrials.map((t) => {
    if (key === "advantageous") {
      if (typeof t.advantageous === "boolean") return t.advantageous ? 1 : 0;
      if (t.advantageous === 1 || t.advantageous === "1") return 1;
      return t.deck_chosen === "C" || t.deck_chosen === "D" ? 1 : 0;
    }
    return Number(t?.[key] ?? 0);
  });
}

/** Calcula rhoDCCA e DPCCA intraindividual sobre a serie temporal de 1 participante no IGT */
export function computeParticipantIntraindividualDCCA(
  participantId: string,
  trials: any[],
  xKey: IGTSeriesKey,
  yKey: IGTSeriesKey,
  zKey: IGTSeriesKey | null,
  scales: readonly number[] = DEFAULT_IGT_DCCA_SCALES
): ParticipantIntraindividualResult {
  const sorted = [...(trials || [])].sort((a, b) => Number(a.trial_number) - Number(b.trial_number));
  const X = extractSeries(sorted, xKey);
  const Y = extractSeries(sorted, yKey);
  const Z = zKey ? extractSeries(sorted, zKey) : null;

  const scalePoints: IntraindividualScalePoint[] = scales.map((s) => {
    const rho = dccaAtScale(X, Y, s);
    const dpcca = Z ? dpccaAtScale(X, Y, Z, s) : null;
    return {
      scale: s,
      rho: rho !== null ? +rho.toFixed(4) : null,
      dpcca: dpcca !== null ? +dpcca.toFixed(4) : null,
    };
  });

  const validRho = scalePoints.map((p) => p.rho).filter((v): v is number => v !== null);
  const validDpcca = scalePoints.map((p) => p.dpcca).filter((v): v is number => v !== null);

  return {
    participant_id: participantId,
    trialCount: sorted.length,
    scales: scalePoints,
    rhoMean: validRho.length > 0 ? +(validRho.reduce((a, b) => a + b, 0) / validRho.length).toFixed(4) : null,
    dpccaMean:
      validDpcca.length > 0 ? +(validDpcca.reduce((a, b) => a + b, 0) / validDpcca.length).toFixed(4) : null,
  };
}

/** Resolve sistema linear A * w = b via eliminacao gaussiana com pivoteamento parcial */
function solveLinearSystem(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  if (n === 0 || A.length !== n) return null;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let maxRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const val = Math.abs(M[r][col]);
      if (val > maxVal) {
        maxVal = val;
        maxRow = r;
      }
    }
    if (!Number.isFinite(maxVal) || maxVal <= 1e-9) return null;
    if (maxRow !== col) {
      const tmp = M[col];
      M[col] = M[maxRow];
      M[maxRow] = tmp;
    }

    const pivot = M[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / pivot;
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  const w = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= M[i][j] * w[j];
    }
    if (Math.abs(M[i][i]) <= 1e-9) return null;
    w[i] = sum / M[i][i];
    if (!Number.isFinite(w[i])) return null;
  }
  return w;
}

/**
 * DMCx2 (Zebende & da Silva Filho, 2018; Ribeiro et al., 2025, Eq. 1-3):
 * Coeficiente de correlacao cruzada multipla sem tendencia entre 1 serie dependente Y
 * e k series independentes X_1..X_k na escala s. Retorna valor em [0, 1].
 */
export function dmc2AtScale(Y: number[], Xs: number[][], s: number): number | null {
  const k = Xs.length;
  if (k === 0) return null;
  for (let i = 0; i < k; i++) {
    if (Xs[i].length !== Y.length) return null;
  }

  const rVec: number[] = [];
  for (let i = 0; i < k; i++) {
    const r = dccaAtScale(Y, Xs[i], s);
    if (r === null) return null;
    rVec.push(r);
  }

  const P: number[][] = Array.from({ length: k }, () => new Array<number>(k).fill(1));
  for (let i = 0; i < k; i++) {
    for (let j = i + 1; j < k; j++) {
      const rij = dccaAtScale(Xs[i], Xs[j], s);
      if (rij === null) return null;
      P[i][j] = rij;
      P[j][i] = rij;
    }
  }

  const w = solveLinearSystem(P, rVec);
  if (!w) return null;

  let dmc2 = 0;
  for (let i = 0; i < k; i++) {
    dmc2 += rVec[i] * w[i];
  }
  if (!Number.isFinite(dmc2) || dmc2 < -1e-4 || dmc2 > 1 + 1e-4) return null;
  return Math.max(0, Math.min(1, dmc2));
}

export interface DMC2ScalePoint {
  scale: number;
  dmc2: number | null;
}

export interface ParticipantDMC2Result {
  participant_id: string;
  trialCount: number;
  scales: { scale: number; dmc2: number | null; diff: number | null }[];
  dmc2Mean: number | null;
  mse: number | null;
}

/**
 * Calcula DMCx2 intraindividual por participante e os indices de assinatura da coorte
 * diff_j(n) e MSE(j) conforme Ribeiro et al. (2025), Eqs. 4-7.
 */
export function computeCohortDMC2(
  participants: { participant_id: string; trials: any[] }[],
  yKey: IGTSeriesKey,
  xKeys: IGTSeriesKey[],
  scales: readonly number[] = DEFAULT_IGT_DCCA_SCALES
): {
  byParticipant: Map<string, ParticipantDMC2Result>;
  cohortMeanByScale: { scale: number; dmc2Mean: number | null; nValid: number }[];
} {
  const cleanXKeys = xKeys.filter((k, idx) => k !== yKey && xKeys.indexOf(k) === idx);
  const rawResults = participants.map((p) => {
    const sorted = [...(p.trials || [])].sort((a, b) => Number(a.trial_number) - Number(b.trial_number));
    const Y = extractSeries(sorted, yKey);
    const Xs = cleanXKeys.map((k) => extractSeries(sorted, k));
    const scalePoints: DMC2ScalePoint[] = scales.map((s) => {
      const val = dmc2AtScale(Y, Xs, s);
      return { scale: s, dmc2: val !== null ? +val.toFixed(4) : null };
    });
    return { participant_id: p.participant_id, trialCount: sorted.length, scalePoints };
  });

  const cohortMeanByScale = scales.map((s, idx) => {
    const vals = rawResults
      .map((r) => r.scalePoints[idx]?.dmc2)
      .filter((v): v is number => v !== null);
    return {
      scale: s,
      dmc2Mean: vals.length > 0 ? +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(4) : null,
      nValid: vals.length,
    };
  });

  const byParticipant = new Map<string, ParticipantDMC2Result>();
  for (const r of rawResults) {
    const scalesWithDiff = r.scalePoints.map((sp, idx) => {
      const cohortMean = cohortMeanByScale[idx]?.dmc2Mean ?? null;
      const diff =
        sp.dmc2 !== null && cohortMean !== null ? +(sp.dmc2 - cohortMean).toFixed(4) : null;
      return { scale: sp.scale, dmc2: sp.dmc2, diff };
    });

    const validDmc2 = scalesWithDiff.map((s) => s.dmc2).filter((v): v is number => v !== null);
    const validDiffs = scalesWithDiff.map((s) => s.diff).filter((v): v is number => v !== null);
    const dmc2Mean =
      validDmc2.length > 0 ? +(validDmc2.reduce((a, b) => a + b, 0) / validDmc2.length).toFixed(4) : null;
    const mse =
      validDiffs.length > 0
        ? +(validDiffs.reduce((a, d) => a + d * d, 0) / validDiffs.length).toFixed(6)
        : null;

    byParticipant.set(r.participant_id, {
      participant_id: r.participant_id,
      trialCount: r.trialCount,
      scales: scalesWithDiff,
      dmc2Mean,
      mse,
    });
  }

  return { byParticipant, cohortMeanByScale };
}
