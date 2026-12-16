import React, { useEffect, useMemo, useRef, useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { adminApi } from "../../utils/api";
import { useNavigate } from "react-router";
import { Download, Flame, RefreshCw, Search } from "lucide-react";

// Mapa de calor do IGT: onde o dedo tocou (celular) e por onde o mouse passou antes da escolha (PC).
// As posições usam bx/by: 0 a 1 em relação à mesa dos baralhos, para juntar telas de tamanhos diferentes.

type Fonte = "toques" | "mouse";
type Modo = "onde" | "tempo";
type Aparelho = "todos" | "celular" | "computador" | "tablet";
type InfoPessoa = {
  chave: "celular" | "computador" | "tablet" | "outro";
  deviceLabel: string;
  deviceType: string | null;
  os: string | null;
  browser: string | null;
  status: string | null;
  lastStage: string | null;
};
// dt: ms desde o evento anterior da mesma jogada (toques) ou duração da parada do mouse naquele ponto
type Ponto = { bx: number; by: number; dt: number };

const rotuloAparelho = (deviceType?: string | null, inputType?: string | null) => {
  const d = String(deviceType || "").toLowerCase();
  if (d === "mobile") return "Celular";
  if (d === "tablet") return "Tablet";
  if (d === "desktop") return "Computador";
  if (inputType === "touch") return "Celular";
  if (inputType === "mouse" || inputType === "keyboard") return "Computador";
  return "Aparelho ?";
};

const chaveAparelho = (deviceType?: string | null, inputType?: string | null): InfoPessoa["chave"] => {
  const label = rotuloAparelho(deviceType, inputType);
  if (label === "Celular") return "celular";
  if (label === "Tablet") return "tablet";
  if (label === "Computador") return "computador";
  return "outro";
};

const ROTULO_CHAVE: Record<string, string> = {
  celular: "celular",
  computador: "computador",
  tablet: "tablet",
  outro: "aparelho não identificado",
};

// Faixas de tempo do modo "tempo" (toques: intervalo desde o toque anterior; mouse: quanto tempo ficou parado ali)
const FAIXAS = [
  { ate: 300, cor: "#dc2626", rotulo: "menos de 0,3 s" },
  { ate: 1000, cor: "#f59e0b", rotulo: "0,3 a 1 s" },
  { ate: 3000, cor: "#16a34a", rotulo: "1 a 3 s" },
  { ate: Infinity, cor: "#2563eb", rotulo: "mais de 3 s" },
];
const corDoTempo = (dt: number) => (FAIXAS.find((f) => dt < f.ate) || FAIXAS[FAIXAS.length - 1]).cor;

const VIEW = { x0: -0.1, x1: 1.1, y0: -0.6, y1: 2.0 }; // área mostrada, em unidades da mesa
const W = 360;
const H = Math.round((W * (VIEW.y1 - VIEW.y0)) / (VIEW.x1 - VIEW.x0));
const SIGMA = 9; // px do mapa

const COR: Record<Fonte, [number, number, number]> = {
  toques: [59, 94, 235],
  mouse: [217, 107, 13],
};

function blocoDe(trial: any) {
  return Math.ceil(Number(trial.trial_number || 0) / 20);
}

export default function IGTHeatmapPage() {
  const [trials, setTrials] = useState<any[]>([]);
  const [participantes, setParticipantes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [pessoa, setPessoa] = useState("todas");
  const [aparelho, setAparelho] = useState<Aparelho>("todos");
  const [bloco, setBloco] = useState(0);
  const [fonte, setFonte] = useState<Fonte>("toques");
  const [soEscolha, setSoEscolha] = useState(false);
  const [modo, setModo] = useState<Modo>("onde");
  const [codigo, setCodigo] = useState("");
  const [busca, setBusca] = useState<{ erro?: string; matches?: any[] } | null>(null);
  const navigate = useNavigate();

  const buscarCodigo = () => {
    setBusca(null);
    adminApi
      .findCode(codigo)
      .then((r) => setBusca({ matches: r.matches || [] }))
      .catch((e) => setBusca({ erro: e instanceof Error ? e.message : "Erro na busca." }));
  };
  const [gerado, setGerado] = useState<{
    pontos: Ponto[];
    jogadas: number;
    fora: number;
    total: number;
    semPosicao: number;
    pessoas: number;
    aparelhos: Record<string, number>;
  } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const load = () => {
    setLoading(true);
    setErro("");
    Promise.all([adminApi.igtTrials(), adminApi.participants().catch(() => [])])
      .then(([rows, parts]) => {
        setTrials(Array.isArray(rows) ? rows : []);
        setParticipantes(Array.isArray(parts) ? parts : []);
      })
      .catch(() => setErro("Não foi possível carregar as jogadas."))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const infoPorId = useMemo(() => {
    const map: Record<string, InfoPessoa> = {};
    const inputPorId: Record<string, string> = {};
    trials.forEach((t) => {
      if (t.input_type && !inputPorId[t.participant_id]) inputPorId[t.participant_id] = t.input_type;
    });
    participantes.forEach((p) => {
      const id = p.participant_id;
      const deviceType = p.device_type || null;
      const chave = chaveAparelho(deviceType, inputPorId[id]);
      map[id] = {
        chave,
        deviceLabel: rotuloAparelho(deviceType, inputPorId[id]),
        deviceType,
        os: p.os || null,
        browser: p.browser || null,
        status: p.status || null,
        lastStage: p.last_stage || null,
      };
    });
    trials.forEach((t) => {
      const id = t.participant_id;
      if (!id || map[id]) return;
      const chave = chaveAparelho(null, inputPorId[id]);
      map[id] = {
        chave,
        deviceLabel: rotuloAparelho(null, inputPorId[id]),
        deviceType: null,
        os: null,
        browser: null,
        status: null,
        lastStage: null,
      };
    });
    return map;
  }, [trials, participantes]);

  const pessoas = useMemo(() => {
    const ids = new Set<string>();
    trials.forEach((t) => {
      if ((t.screen_taps?.length || 0) + (t.mouse_trail?.length || 0) > 0) ids.add(t.participant_id);
    });
    if (pessoa !== "todas") ids.add(pessoa);
    const ordem: Record<string, number> = { celular: 0, computador: 1, tablet: 2, outro: 3 };
    return [...ids]
      .filter((id) => aparelho === "todos" || infoPorId[id]?.chave === aparelho)
      .sort((a, b) => {
        const oa = ordem[infoPorId[a]?.chave || "outro"] ?? 3;
        const ob = ordem[infoPorId[b]?.chave || "outro"] ?? 3;
        return oa !== ob ? oa - ob : a.localeCompare(b);
      });
  }, [trials, pessoa, aparelho, infoPorId]);

  const pessoasPorAparelho = useMemo(() => {
    const grupos: Record<string, string[]> = { celular: [], computador: [], tablet: [], outro: [] };
    pessoas.forEach((id) => {
      const chave = infoPorId[id]?.chave || "outro";
      grupos[chave].push(id);
    });
    return grupos;
  }, [pessoas, infoPorId]);

  const aplicarPessoa = (id: string) => {
    setPessoa(id);
    if (id !== "todas" && infoPorId[id]?.chave === "celular" && fonte === "mouse") setFonte("toques");
  };

  const aplicarAparelho = (v: Aparelho) => {
    setAparelho(v);
    if (v !== "todos" && pessoa !== "todas" && infoPorId[pessoa]?.chave !== v) setPessoa("todas");
    if ((v === "celular" || v === "tablet") && fonte === "mouse") setFonte("toques");
  };

  const gerar = () => {
    const sel = trials.filter(
      (t) =>
        (pessoa === "todas" || t.participant_id === pessoa) &&
        (aparelho === "todos" || infoPorId[t.participant_id]?.chave === aparelho) &&
        (bloco === 0 || blocoDe(t) === bloco)
    );
    const pontos: Ponto[] = [];
    let fora = 0;
    let total = 0;
    let semPosicao = 0;
    const idsSel = new Set<string>();
    sel.forEach((t) => {
      const lista: any[] = fonte === "toques" ? t.screen_taps || [] : t.mouse_trail || [];
      if (lista.length > 0 && t.participant_id) idsSel.add(t.participant_id);
      lista.forEach((p, i) => {
        if (fonte === "toques" && soEscolha && p.fase !== "escolha") return;
        total += 1;
        if (p.alvo === "fora") fora += 1;
        let dt: number;
        if (fonte === "toques") {
          const ant = lista[i - 1];
          dt = ant && ant.fase === p.fase ? Number(p.t_ms) - Number(ant.t_ms) : Number(p.t_ms);
        } else {
          // o mouse grava um ponto a cada 50 ms enquanto se move; um intervalo maior até o próximo é uma parada
          const prox = lista[i + 1];
          dt = prox ? Number(prox.t_ms) - Number(p.t_ms) : 0;
        }
        if (typeof p.bx === "number" && typeof p.by === "number") pontos.push({ bx: p.bx, by: p.by, dt: Math.max(0, dt || 0) });
        else semPosicao += 1;
      });
    });
    const aparelhos: Record<string, number> = {};
    idsSel.forEach((id) => {
      const chave = infoPorId[id]?.chave || "outro";
      aparelhos[chave] = (aparelhos[chave] || 0) + 1;
    });
    setGerado({ pontos, jogadas: sel.length, fora, total, semPosicao, pessoas: idsSel.size, aparelhos });
  };

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !gerado) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const toPx = (bx: number, by: number) => [
      ((bx - VIEW.x0) / (VIEW.x1 - VIEW.x0)) * W,
      ((by - VIEW.y0) / (VIEW.y1 - VIEW.y0)) * H,
    ];

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, W, H);

    // Mesa e baralhos (posições aproximadas: 4 colunas iguais dentro da mesa)
    const [mx0, my0] = toPx(0, 0);
    const [mx1, my1] = toPx(1, 1);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.strokeRect(mx0, my0, mx1 - mx0, my1 - my0);
    ctx.fillStyle = "#64748b";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    for (let i = 0; i < 4; i += 1) {
      const [a, b] = toPx(i / 4 + 0.03, 0.06);
      const [c, d] = toPx((i + 1) / 4 - 0.03, 0.82);
      ctx.strokeRect(a, b, c - a, d - b);
      ctx.fillText(`Baralho ${i + 1}`, (a + c) / 2, d + 14);
    }
    ctx.fillText("mesa dos baralhos", (mx0 + mx1) / 2, my0 - 6);
    ctx.fillText("abaixo da mesa: resultado e botão Coletar", (mx0 + mx1) / 2, my1 + 34);

    if (modo === "tempo") {
      // Pontos coloridos pela faixa de tempo; no mouse, o tamanho cresce com a parada
      gerado.pontos.forEach(({ bx, by, dt }) => {
        if (fonte === "mouse" && dt < 300) return;
        const [px, py] = toPx(bx, by);
        const r = fonte === "mouse" ? Math.min(14, 3 + dt / 250) : 4;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = corDoTempo(dt);
        ctx.globalAlpha = 0.55;
        ctx.fill();
        ctx.globalAlpha = 1;
      });
      return;
    }

    // Densidade: soma de manchas gaussianas, normalizada ao máximo
    const dens = new Float32Array(W * H);
    const r = Math.ceil(SIGMA * 3);
    gerado.pontos.forEach(({ bx, by }) => {
      const [px, py] = toPx(bx, by);
      const cx = Math.round(px);
      const cy = Math.round(py);
      for (let y = Math.max(0, cy - r); y < Math.min(H, cy + r); y += 1) {
        for (let x = Math.max(0, cx - r); x < Math.min(W, cx + r); x += 1) {
          const d2 = (x - px) ** 2 + (y - py) ** 2;
          dens[y * W + x] += Math.exp(-d2 / (2 * SIGMA * SIGMA));
        }
      }
    });
    let max = 0;
    for (let i = 0; i < dens.length; i += 1) if (dens[i] > max) max = dens[i];
    if (max > 0) {
      const img = ctx.getImageData(0, 0, W, H);
      const [cr, cg, cb] = COR[fonte];
      for (let i = 0; i < dens.length; i += 1) {
        const a = Math.min(1, dens[i] / max) * 0.9;
        if (a < 0.02) continue;
        const k = i * 4;
        img.data[k] = Math.round(img.data[k] * (1 - a) + cr * a);
        img.data[k + 1] = Math.round(img.data[k + 1] * (1 - a) + cg * a);
        img.data[k + 2] = Math.round(img.data[k + 2] * (1 - a) + cb * a);
      }
      ctx.putImageData(img, 0, 0);
    }
  }, [gerado, fonte, modo]);

  const baixar = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    const a = document.createElement("a");
    a.href = cv.toDataURL("image/png");
    a.download = `mapa-calor-igt-${fonte}-${pessoa === "todas" ? "conjunto" : pessoa.slice(0, 8)}-${bloco ? `bloco${bloco}` : "todos"}.png`;
    a.click();
  };

  const sel = "px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm";

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">IGT · Mapa de calor</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Onde o dedo tocou no celular e por onde o mouse passou no PC, por pessoa, por bloco de 20 jogadas ou no conjunto.
            </p>
          </div>
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
          >
            <RefreshCw className="w-4 h-4" />
            Atualizar
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <label className="text-xs font-semibold text-slate-600 flex flex-col gap-1">
            Buscar por código pessoal
            <div className="flex gap-2">
              <input
                className={sel + " flex-1 font-mono uppercase"}
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && buscarCodigo()}
                placeholder="ex.: MAR0703-48"
                autoComplete="off"
              />
              <button
                type="button"
                onClick={buscarCodigo}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold"
              >
                <Search className="w-4 h-4" />
                Buscar
              </button>
            </div>
          </label>
          {busca?.erro && <p className="text-sm text-red-600">{busca.erro}</p>}
          {busca?.matches && busca.matches.length === 0 && <p className="text-sm text-slate-500">Nenhuma sessão com esse código.</p>}
          {busca?.matches?.map((m) => (
            <div key={m.participant_id} className="text-sm text-slate-700 border border-slate-100 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="font-mono text-xs">ID {m.participant_id}</p>
                <p>
                  {m.device_type || "aparelho ?"} · {m.os || "?"} · {m.browser || "?"} · início{" "}
                  {m.created_at ? new Date(m.created_at).toLocaleString("pt-BR") : "?"} · última atividade{" "}
                  {m.last_activity_at ? new Date(m.last_activity_at).toLocaleString("pt-BR") : "?"} · etapa {m.last_stage || "?"}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAparelho("todos");
                    aplicarPessoa(m.participant_id);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 text-white text-xs font-bold"
                >
                  Ver mapa
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/admin/participante/${m.participant_id}`)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold"
                >
                  Dossiê
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold text-slate-600 flex flex-col gap-1">
            Aparelho
            <select className={sel} value={aparelho} onChange={(e) => aplicarAparelho(e.target.value as Aparelho)}>
              <option value="todos">Todos os aparelhos</option>
              <option value="celular">Celular (toque)</option>
              <option value="computador">Computador (mouse/teclado)</option>
              <option value="tablet">Tablet</option>
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600 flex flex-col gap-1">
            Pessoa
            <select className={sel} value={pessoa} onChange={(e) => aplicarPessoa(e.target.value)}>
              <option value="todas">Conjunto ({pessoas.length} pessoas)</option>
              {(["celular", "computador", "tablet", "outro"] as const).map((chave) =>
                pessoasPorAparelho[chave]?.length ? (
                  <optgroup
                    key={chave}
                    label={`${chave === "outro" ? "Aparelho não identificado" : rotuloAparelho(
                      chave === "celular" ? "mobile" : chave === "computador" ? "desktop" : "tablet"
                    )} (${pessoasPorAparelho[chave].length})`}
                  >
                    {pessoasPorAparelho[chave].map((id) => (
                      <option key={id} value={id}>
                        ID {id.slice(0, 8)}
                        {infoPorId[id]?.os ? ` · ${infoPorId[id].os}` : ""}
                        {infoPorId[id]?.browser ? ` · ${infoPorId[id].browser}` : ""}
                      </option>
                    ))}
                  </optgroup>
                ) : null
              )}
            </select>
          </label>
          {pessoa !== "todas" && infoPorId[pessoa] && (
            <div className="sm:col-span-2 text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2">
              <strong className="text-slate-800">{infoPorId[pessoa].deviceLabel}</strong>
              {infoPorId[pessoa].os ? ` · ${infoPorId[pessoa].os}` : ""}
              {infoPorId[pessoa].browser ? ` · ${infoPorId[pessoa].browser}` : ""} · ID completo{" "}
              <span className="font-mono">{pessoa}</span>
              {infoPorId[pessoa].status ? ` · status ${infoPorId[pessoa].status}` : ""}
              {infoPorId[pessoa].lastStage ? ` · etapa ${infoPorId[pessoa].lastStage}` : ""}
            </div>
          )}
          <label className="text-xs font-semibold text-slate-600 flex flex-col gap-1">
            Bloco
            <select className={sel} value={bloco} onChange={(e) => setBloco(Number(e.target.value))}>
              <option value={0}>Todas as 100 jogadas</option>
              {[1, 2, 3, 4, 5].map((b) => (
                <option key={b} value={b}>
                  Bloco {b} (jogadas {(b - 1) * 20 + 1}–{b * 20})
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600 flex flex-col gap-1">
            O que mostrar
            <select className={sel} value={fonte} onChange={(e) => setFonte(e.target.value as Fonte)}>
              <option value="toques">Toques na tela (celular e cliques no PC)</option>
              <option value="mouse" disabled={aparelho === "celular" || aparelho === "tablet"}>
                Trilha do mouse antes da escolha (PC)
              </option>
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600 flex flex-col gap-1">
            Pintar por
            <select className={sel} value={modo} onChange={(e) => setModo(e.target.value as Modo)}>
              <option value="onde">Onde (mancha de calor)</option>
              <option value="tempo">{fonte === "toques" ? "Rapidez entre toques" : "Paradas do mouse"}</option>
            </select>
          </label>
          {fonte === "toques" && (
            <label className="text-xs font-semibold text-slate-600 flex items-center gap-2 mt-5">
              <input type="checkbox" checked={soEscolha} onChange={(e) => setSoEscolha(e.target.checked)} />
              Só toques antes da escolha (sem a tela de resultado)
            </label>
          )}
          <div className="sm:col-span-2 flex gap-2">
            <button
              type="button"
              disabled={loading || trials.length === 0}
              onClick={gerar}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white text-sm font-bold"
            >
              <Flame className="w-4 h-4" />
              {loading ? "Carregando jogadas..." : "Gerar mapa"}
            </button>
            {gerado && (
              <button
                type="button"
                onClick={baixar}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold"
              >
                <Download className="w-4 h-4" />
                Baixar PNG
              </button>
            )}
          </div>
          {erro && <p className="sm:col-span-2 text-sm text-red-600">{erro}</p>}
        </div>

        {gerado && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <canvas ref={canvasRef} width={W} height={H} className="rounded-xl border border-slate-100 max-w-full" />
              <div className="text-sm text-slate-700 space-y-1.5">
                <p>
                  <strong>{gerado.jogadas}</strong> jogadas selecionadas
                </p>
                <p>
                  <strong>{gerado.pessoas}</strong> pessoa{gerado.pessoas === 1 ? "" : "s"}
                  {gerado.pessoas > 0 && (
                    <>
                      {" "}
                      ({Object.entries(gerado.aparelhos)
                        .map(([k, v]) => `${v} ${ROTULO_CHAVE[k] || k}`)
                        .join(", ")})
                    </>
                  )}
                </p>
                <p>
                  <strong>{gerado.total}</strong> {fonte === "toques" ? "toques" : "pontos de mouse"}
                  {gerado.total > 0 && (
                    <>
                      , <strong>{gerado.fora}</strong> fora de baralho ou botão ({Math.round((gerado.fora / gerado.total) * 100)}%)
                    </>
                  )}
                </p>
                {gerado.semPosicao > 0 && (
                  <p className="text-xs text-slate-500">{gerado.semPosicao} sem posição na tela (teclas do PC ou jogadas da versão antiga), fora do mapa.</p>
                )}
                {gerado.total === 0 && (
                  <p className="text-xs text-slate-500">
                    Nenhum ponto para essa seleção. Jogadas feitas antes de a plataforma gravar toques e mouse não entram.
                  </p>
                )}
                <p className="text-xs text-slate-500 pt-2">
                  Cada mapa é normalizado ao seu próprio máximo, então compare padrões, não intensidades entre mapas.
                </p>
              </div>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-600 space-y-2">
              <p className="font-bold text-slate-700">Legenda</p>
              {modo === "onde" ? (
                <>
                  <p className="flex items-center gap-2">
                    <span
                      className="inline-block w-3 h-3 rounded-full shrink-0"
                      style={{ background: `rgb(${COR[fonte].join(",")})` }}
                    />
                    {fonte === "toques"
                      ? "Azul: pontos onde o dedo tocou (celular) ou o clique (PC). Mais escuro = mais toques no mesmo lugar."
                      : "Laranja: por onde o mouse passou antes da escolha. Mais escuro = mais passagens no mesmo lugar."}
                  </p>
                  <p className="text-slate-500">
                    Para ver rapidez do toque ou tempo parado do mouse, mude "Pintar por" para{" "}
                    {fonte === "toques" ? "Rapidez entre toques" : "Paradas do mouse"}.
                  </p>
                </>
              ) : (
                <>
                  <div className="grid gap-1 sm:grid-cols-2">
                    {FAIXAS.filter((f) => !(fonte === "mouse" && f.ate <= 300)).map((f) => (
                      <p key={f.rotulo} className="flex items-center gap-1.5">
                        <span style={{ background: f.cor }} className="inline-block w-3 h-3 rounded-full shrink-0" />
                        {f.rotulo}
                      </p>
                    ))}
                  </div>
                  {fonte === "toques" ? (
                    <p>
                      <strong>Leitura:</strong> o tempo é o intervalo desde o toque anterior no mesmo momento da jogada.{" "}
                      <strong style={{ color: "#dc2626" }}>Vermelho (menos de 0,3 s)</strong> = toque muito rápido, sem tempo de
                      olhar o resultado (padrão de resposta "no tapa", muitas vezes com dois dedos alternando);{" "}
                      <strong style={{ color: "#f59e0b" }}>laranja (0,3 a 1 s)</strong> = rápido;{" "}
                      <strong style={{ color: "#16a34a" }}>verde (1 a 3 s)</strong> = leitura curta;{" "}
                      <strong style={{ color: "#2563eb" }}>azul (mais de 3 s)</strong> = resposta mais calma/demorada.
                    </p>
                  ) : (
                    <p>
                      <strong>Leitura:</strong> mostra só paradas do mouse acima de 0,3 s. A cor indica quanto tempo o mouse ficou
                      parado no ponto e o tamanho do ponto cresce com a duração. Laranja = 0,3 a 1 s; verde = 1 a 3 s; azul = mais de
                      3 s (hesitação mais longa sobre o baralho).
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
