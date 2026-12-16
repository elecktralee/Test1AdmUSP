import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { adminApi } from "../../utils/api";
import { Download, Flame, RefreshCw, Search, Smartphone, Monitor } from "lucide-react";

// Mapa de calor do IGT, separado por aparelho: no celular, onde o dedo tocou; no PC, por onde o mouse passou.
// As posições usam bx/by: 0 a 1 em relação à mesa dos baralhos, para juntar telas de tamanhos diferentes.

type Aparelho = "celular" | "pc";
type Aba = Aparelho | "todos";
type Fonte = "toques" | "mouse";
type Modo = "onde" | "tempo";
type Ponto = { bx: number; by: number; dt: number; dev: Aparelho };

const VIEW = { x0: -0.1, x1: 1.1, y0: -0.6, y1: 2.0 };
const W = 360;
const H = Math.round((W * (VIEW.y1 - VIEW.y0)) / (VIEW.x1 - VIEW.x0));
const SIGMA = 9;
const COR_MANCHA: Record<Fonte, [number, number, number]> = { toques: [59, 94, 235], mouse: [217, 107, 13] };
// Na aba "Todos": cada aparelho com sua cor, cada um na sua própria escala
const COR_APARELHO: Record<Aparelho, [number, number, number]> = { celular: [59, 94, 235], pc: [217, 107, 13] };

// Faixas de tempo e como ler cada uma (regra prática, não é ponto de corte validado para o IGT)
const FAIXAS = [
  { ate: 300, cor: "#dc2626", rotulo: "menos de 0,3 s", leitura: "rápido demais para ler o resultado: toque no automático ou \"no tapa\"" },
  { ate: 1000, cor: "#f59e0b", rotulo: "0,3 a 1 s", leitura: "rápido, com pouca leitura" },
  { ate: 3000, cor: "#16a34a", rotulo: "1 a 3 s", leitura: "ritmo de quem olha o resultado e decide" },
  { ate: Infinity, cor: "#2563eb", rotulo: "mais de 3 s", leitura: "pausa: hesitação, dúvida ou distração" },
];
const corDoTempo = (dt: number) => (FAIXAS.find((f) => dt < f.ate) || FAIXAS[FAIXAS.length - 1]).cor;

function blocoDe(t: any) {
  return Math.ceil(Number(t.trial_number || 0) / 20);
}
function aparelhoDe(trials: any[]): Aparelho {
  const touch = trials.filter((t) => t.input_type === "touch").length;
  return touch >= trials.length / 2 ? "celular" : "pc";
}
// Jogada com pausa: página escondida por 5 s ou mais (tela apagada, outro app ou aba), volta ao jogo
// depois de sair, ou, nas jogadas antigas sem esse registro, 60 s ou mais para escolher
function teveParada(t: any) {
  return (
    Number(t.oculto_ms || 0) + Number(t.oculto_resultado_ms || 0) >= 5000 ||
    t.retomada === true ||
    Number(t.response_time_ms || 0) >= 60000
  );
}
function minSeg(ms: number) {
  const s = Math.round(ms / 1000);
  return s >= 60 ? `${Math.floor(s / 60)} min ${s % 60 ? `${s % 60} s` : ""}`.trim() : `${s} s`;
}
function mediana(v: number[]) {
  if (v.length === 0) return null;
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
interface Pessoa {
  id: string;
  aparelho: Aparelho;
  jogadas: number;
  toques: number;
  fora: number;
  medTR: number | null;
  rapidas: number; // jogadas com TR < 300 ms
  paradas: number; // jogadas com pausa ou retomada
  retomadas: number;
  ocultoTotal: number; // ms com a página escondida, somando as jogadas
}

export default function IGTHeatmapPageB() {
  const [trials, setTrials] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [aparelho, setAparelho] = useState<Aba>("celular");
  const [pessoa, setPessoa] = useState("todas");
  const [marcados, setMarcados] = useState<Set<string>>(new Set());
  const [bloco, setBloco] = useState(0);
  const [fonte, setFonte] = useState<Fonte>("toques");
  const [modo, setModo] = useState<Modo>("onde");
  const [soEscolha, setSoEscolha] = useState(false);
  const [soSuspeitos, setSoSuspeitos] = useState(false);
  const [soParadas, setSoParadas] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [busca, setBusca] = useState<{ erro?: string; matches?: any[] } | null>(null);
  const [gerado, setGerado] = useState<{ pontos: Ponto[]; jogadas: number; fora: number; total: number; semPosicao: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pendenteRef = useRef<string | null>(null);
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    setErro("");
    adminApi
      .igtTrials()
      .then((rows) => setTrials(Array.isArray(rows) ? rows : []))
      .catch(() => setErro("Não foi possível carregar as jogadas."))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  // Uma linha por pessoa com toques ou mouse gravados, com o aparelho e um resumo de rapidez
  const pessoas = useMemo<Pessoa[]>(() => {
    const porId = new Map<string, any[]>();
    trials.forEach((t) => {
      if ((t.screen_taps?.length || 0) + (t.mouse_trail?.length || 0) === 0) return;
      porId.set(t.participant_id, [...(porId.get(t.participant_id) || []), t]);
    });
    return [...porId.entries()].map(([id, ts]) => {
      const taps = ts.flatMap((t) => t.screen_taps || []);
      const trs = ts.map((t) => Number(t.response_time_ms)).filter((x) => Number.isFinite(x));
      return {
        id,
        aparelho: aparelhoDe(ts),
        jogadas: ts.length,
        toques: taps.length,
        fora: taps.filter((p: any) => p.alvo === "fora").length,
        medTR: mediana(trs),
        rapidas: trs.filter((x) => x < 300).length,
        paradas: ts.filter(teveParada).length,
        retomadas: ts.filter((t) => t.retomada === true).length,
        ocultoTotal: ts.reduce((a, t) => a + Number(t.oculto_ms || 0) + Number(t.oculto_resultado_ms || 0), 0),
      };
    });
  }, [trials]);

  const lista = useMemo(
    () =>
      pessoas
        .filter((p) => aparelho === "todos" || p.aparelho === aparelho)
        .filter((p) => !soSuspeitos || (p.jogadas > 0 && p.rapidas / p.jogadas >= 0.5))
        .filter((p) => !soParadas || p.paradas > 0)
        .sort((a, b) => b.rapidas / Math.max(1, b.jogadas) - a.rapidas / Math.max(1, a.jogadas)),
    [pessoas, aparelho, soSuspeitos, soParadas]
  );

  useEffect(() => {
    setFonte(aparelho === "pc" ? "mouse" : "toques");
    const pend = pendenteRef.current;
    pendenteRef.current = null;
    setPessoa(pend || "todas");
    setMarcados(new Set());
    setGerado(null);
  }, [aparelho]);

  const buscarCodigo = () => {
    setBusca(null);
    const q = codigo.trim().toLowerCase();
    const porId = /^[0-9a-f-]{4,}$/.test(q)
      ? pessoas
          .filter((p) => p.id.toLowerCase().includes(q))
          .map((p) => ({ participant_id: p.id, device_type: p.aparelho === "celular" ? "mobile" : "desktop" }))
      : [];
    adminApi
      .findCode(codigo)
      .then((r) => {
        const vistos = new Set(porId.map((m) => m.participant_id));
        setBusca({ matches: [...porId, ...(r.matches || []).filter((m: any) => !vistos.has(m.participant_id))] });
      })
      .catch((e) => setBusca(porId.length ? { matches: porId } : { erro: e instanceof Error ? e.message : "Erro na busca." }));
  };

  const abrirPessoa = (id: string) => {
    const p = pessoas.find((x) => x.id === id);
    if (p && aparelho !== "todos" && p.aparelho !== aparelho) {
      // troca de aba primeiro; a pessoa fica marcada e o mapa sai ao tocar em "Gerar mapa"
      pendenteRef.current = id;
      setAparelho(p.aparelho);
      return;
    }
    setPessoa(id);
    gerar(id);
  };

  const gerar = (quem = pessoa) => {
    const ids = new Set(quem === "todas" ? lista.map((p) => p.id) : quem === "marcadas" ? [...marcados] : [quem]);
    const sel = trials.filter((t) => ids.has(t.participant_id) && (bloco === 0 || blocoDe(t) === bloco));
    const pontos: Ponto[] = [];
    let fora = 0;
    let total = 0;
    let semPosicao = 0;
    const devDe = new Map(pessoas.map((p) => [p.id, p.aparelho]));
    sel.forEach((t) => {
      const dev = devDe.get(t.participant_id) || "celular";
      const l: any[] = fonte === "toques" ? t.screen_taps || [] : t.mouse_trail || [];
      l.forEach((p, i) => {
        if (fonte === "toques" && soEscolha && p.fase !== "escolha") return;
        total += 1;
        if (p.alvo === "fora") fora += 1;
        let dt: number;
        if (fonte === "toques") {
          const ant = l[i - 1];
          dt = ant && ant.fase === p.fase ? Number(p.t_ms) - Number(ant.t_ms) : Number(p.t_ms);
        } else {
          const prox = l[i + 1];
          dt = prox ? Number(prox.t_ms) - Number(p.t_ms) : 0;
        }
        if (typeof p.bx === "number" && typeof p.by === "number") pontos.push({ bx: p.bx, by: p.by, dt: Math.max(0, dt || 0), dev });
        else semPosicao += 1;
      });
    });
    setGerado({ pontos, jogadas: sel.length, fora, total, semPosicao });
  };

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !gerado) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const toPx = (bx: number, by: number) => [((bx - VIEW.x0) / (VIEW.x1 - VIEW.x0)) * W, ((by - VIEW.y0) / (VIEW.y1 - VIEW.y0)) * H];

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, W, H);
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
      gerado.pontos.forEach(({ bx, by, dt, dev }) => {
        if (fonte === "mouse" && dt < 300) return;
        const [px, py] = toPx(bx, by);
        const r = fonte === "mouse" ? Math.min(14, 3 + dt / 250) : 4;
        ctx.beginPath();
        if (aparelho === "todos" && dev === "pc") ctx.rect(px - r, py - r, 2 * r, 2 * r);
        else ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = corDoTempo(dt);
        ctx.globalAlpha = 0.55;
        ctx.fill();
        ctx.globalAlpha = 1;
      });
      return;
    }

    const camadas: [Ponto[], [number, number, number]][] =
      aparelho === "todos"
        ? (["celular", "pc"] as Aparelho[]).map((d) => [gerado.pontos.filter((q) => q.dev === d), COR_APARELHO[d]])
        : [[gerado.pontos, COR_MANCHA[fonte]]];
    const img = ctx.getImageData(0, 0, W, H);
    const r = Math.ceil(SIGMA * 3);
    camadas.forEach(([pts, [cr, cg, cb]]) => {
      const dens = new Float32Array(W * H);
      pts.forEach(({ bx, by }) => {
        const [px, py] = toPx(bx, by);
        const cx = Math.round(px);
        const cy = Math.round(py);
        for (let y = Math.max(0, cy - r); y < Math.min(H, cy + r); y += 1) {
          for (let x = Math.max(0, cx - r); x < Math.min(W, cx + r); x += 1) {
            dens[y * W + x] += Math.exp(-((x - px) ** 2 + (y - py) ** 2) / (2 * SIGMA * SIGMA));
          }
        }
      });
      let max = 0;
      for (let i = 0; i < dens.length; i += 1) if (dens[i] > max) max = dens[i];
      if (max === 0) return;
      for (let i = 0; i < dens.length; i += 1) {
        const a = Math.min(1, dens[i] / max) * (camadas.length > 1 ? 0.7 : 0.9);
        if (a < 0.02) continue;
        const k = i * 4;
        img.data[k] = Math.round(img.data[k] * (1 - a) + cr * a);
        img.data[k + 1] = Math.round(img.data[k + 1] * (1 - a) + cg * a);
        img.data[k + 2] = Math.round(img.data[k + 2] * (1 - a) + cb * a);
      }
    });
    ctx.putImageData(img, 0, 0);
  }, [gerado, fonte, modo, aparelho]);

  const baixar = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    const a = document.createElement("a");
    a.href = cv.toDataURL("image/png");
    a.download = `mapa-igt-${aparelho}-${fonte}-${pessoa === "todas" ? "todas" : pessoa === "marcadas" ? `grupo${marcados.size}` : pessoa.slice(0, 8)}-${bloco ? `bloco${bloco}` : "todos"}.png`;
    a.click();
  };

  const sel = "px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm";
  const nCel = pessoas.filter((p) => p.aparelho === "celular").length;
  const nPc = pessoas.length - nCel;
  const aba = (key: Aba, Icon: typeof Smartphone, rotulo: string, n: number) => (
    <button
      type="button"
      onClick={() => setAparelho(key)}
      className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border ${
        aparelho === key ? "bg-slate-800 text-white border-slate-800" : "bg-white text-slate-700 border-slate-200"
      }`}
    >
      <Icon className="w-4 h-4" />
      {rotulo} ({n} {n === 1 ? "pessoa" : "pessoas"})
    </button>
  );

  return (
    <AdminLayout>
      <div className="space-y-5 max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">IGT · Mapa de calor (versão B)</h2>
            <p className="text-sm text-slate-500 mt-0.5">Celular, PC ou os dois juntos. Veja uma pessoa, um grupo marcado ou todas.</p>
          </div>
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
          >
            <RefreshCw className="w-4 h-4" />
            {loading ? "Carregando..." : "Atualizar"}
          </button>
        </div>

        <div className="flex gap-2">
          {aba("celular", Smartphone, "Celular · toques", nCel)}
          {aba("pc", Monitor, "PC · mouse e teclado", nPc)}
          {aba("todos", Flame, "Todos · toques e cliques", pessoas.length)}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
          <div className="flex gap-2">
            <input
              className={sel + " flex-1 font-mono uppercase"}
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && buscarCodigo()}
              placeholder="Buscar por código pessoal (ex.: MAR0703-48) ou ID (ex.: 62fdc2f5)"
              autoComplete="off"
            />
            <button type="button" onClick={buscarCodigo} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold">
              <Search className="w-4 h-4" />
              Buscar
            </button>
          </div>
          {busca?.erro && <p className="text-sm text-red-600">{busca.erro}</p>}
          {busca?.matches && busca.matches.length === 0 && <p className="text-sm text-slate-500">Nenhuma sessão com esse código ou ID.</p>}
          {busca?.matches?.map((m) => (
            <div key={m.participant_id} className="text-sm text-slate-700 border border-slate-100 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="font-mono text-xs">ID {m.participant_id}</p>
                <p>
                  {[
                    m.device_type === "mobile" ? "Celular" : m.device_type === "desktop" ? "Computador" : m.device_type || "aparelho ?",
                    m.os,
                    m.browser,
                    m.created_at && `início ${new Date(m.created_at).toLocaleString("pt-BR")}`,
                    m.last_stage && `etapa ${m.last_stage}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => abrirPessoa(m.participant_id)} className="px-3 py-1.5 rounded-xl bg-slate-800 text-white text-xs font-bold">
                  Ver mapa
                </button>
                <button type="button" onClick={() => navigate(`/admin/participante/${m.participant_id}`)} className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold">
                  Dossiê
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-slate-700">Pessoas · {aparelho === "celular" ? "celular" : aparelho === "pc" ? "computador" : "celular e computador"}</p>
              <div className="flex flex-col items-end gap-1">
                <label className="text-xs text-slate-600 flex items-center gap-1.5">
                  <input type="checkbox" checked={soSuspeitos} onChange={(e) => setSoSuspeitos(e.target.checked)} />
                  só quem foi rápido demais
                </label>
                <label className="text-xs text-slate-600 flex items-center gap-1.5">
                  <input type="checkbox" checked={soParadas} onChange={(e) => setSoParadas(e.target.checked)} />
                  só quem parou ou saiu e voltou
                </label>
              </div>
            </div>
            <p className="text-xs text-slate-500">Ordem: quem teve mais jogadas abaixo de 0,3 s primeiro. Toque numa linha para ver o mapa de uma pessoa, ou marque várias para um mapa do grupo.</p>
            {marcados.size > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <span className="font-semibold text-slate-700">
                  {marcados.size} {marcados.size === 1 ? "marcada" : "marcadas"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPessoa("marcadas");
                    gerar("marcadas");
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 text-white text-xs font-bold"
                >
                  Gerar mapa do grupo
                </button>
                <button type="button" onClick={() => setMarcados(new Set())} className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold">
                  Limpar
                </button>
              </div>
            )}
            <div className="max-h-[420px] overflow-y-auto border border-slate-100 rounded-xl">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 sticky top-0">
                  <tr className="text-left text-slate-500">
                    <th className="p-2 w-6">
                      <input
                        type="checkbox"
                        aria-label="Marcar todas"
                        checked={lista.length > 0 && lista.every((p) => marcados.has(p.id))}
                        onChange={(e) => setMarcados(e.target.checked ? new Set(lista.map((p) => p.id)) : new Set())}
                      />
                    </th>
                    <th className="p-2">Pessoa</th>
                    {aparelho === "todos" && <th className="p-2">Aparelho</th>}
                    <th className="p-2">Jogadas</th>
                    <th className="p-2">TR mediano</th>
                    <th className="p-2">&lt; 0,3 s</th>
                    <th className="p-2">Fora</th>
                    <th className="p-2" title="Jogadas com tela escondida por 5 s ou mais, ou logo depois de a pessoa sair e voltar">
                      Pausas
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    onClick={() => {
                      setPessoa("todas");
                      gerar("todas");
                    }}
                    className={`cursor-pointer border-t border-slate-100 ${pessoa === "todas" ? "bg-slate-800 text-white" : "hover:bg-slate-50"}`}
                  >
                    <td className="p-2 font-bold" colSpan={8}>
                      Todas ({lista.length} {lista.length === 1 ? "pessoa" : "pessoas"})
                    </td>
                  </tr>
                  {lista.map((p) => {
                    const pct = Math.round((p.rapidas / Math.max(1, p.jogadas)) * 100);
                    return (
                      <tr
                        key={p.id}
                        onClick={() => abrirPessoa(p.id)}
                        className={`cursor-pointer border-t border-slate-100 ${pessoa === p.id ? "bg-slate-800 text-white" : "hover:bg-slate-50"}`}
                      >
                        <td className="p-2" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            aria-label={`Marcar ${p.id.slice(0, 8)}`}
                            checked={marcados.has(p.id)}
                            onChange={() =>
                              setMarcados((m) => {
                                const n = new Set(m);
                                n.has(p.id) ? n.delete(p.id) : n.add(p.id);
                                return n;
                              })
                            }
                          />
                        </td>
                        <td className="p-2 font-mono">{p.id.slice(0, 8)}</td>
                        {aparelho === "todos" && <td className="p-2">{p.aparelho === "celular" ? "Celular" : "PC"}</td>}
                        <td className="p-2">{p.jogadas}</td>
                        <td className="p-2">{p.medTR == null ? "—" : `${Math.round(p.medTR)} ms`}</td>
                        <td className="p-2">
                          <span style={{ color: pessoa === p.id ? undefined : pct >= 50 ? "#dc2626" : undefined }} className="font-bold">
                            {pct}%
                          </span>
                        </td>
                        <td className="p-2">{p.toques ? `${Math.round((p.fora / p.toques) * 100)}%` : "—"}</td>
                        <td
                          className="p-2"
                          title={
                            p.paradas
                              ? `${p.paradas} jogada(s) com pausa · ${minSeg(p.ocultoTotal)} com a tela escondida · ${p.retomadas} retomada(s)`
                              : "Sem pausas registradas"
                          }
                        >
                          {p.paradas ? (
                            <span className="font-bold" style={{ color: pessoa === p.id ? undefined : "#b45309" }}>
                              {p.paradas}
                              {p.retomadas ? ` · ${p.retomadas}↺` : ""}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {lista.length === 0 && (
                    <tr>
                      <td className="p-3 text-slate-500" colSpan={8}>
                        Ninguém com {aparelho === "pc" ? "mouse" : "toques"} gravado nessa seleção.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="grid gap-2 sm:grid-cols-3">
              <label className="text-xs font-semibold text-slate-600 flex flex-col gap-1">
                Bloco
                <select className={sel} value={bloco} onChange={(e) => setBloco(Number(e.target.value))}>
                  <option value={0}>Todas as 100</option>
                  {[1, 2, 3, 4, 5].map((b) => (
                    <option key={b} value={b}>
                      Bloco {b} ({(b - 1) * 20 + 1}–{b * 20})
                    </option>
                  ))}
                </select>
              </label>
              {aparelho === "pc" && (
                <label className="text-xs font-semibold text-slate-600 flex flex-col gap-1">
                  Mostrar
                  <select className={sel} value={fonte} onChange={(e) => setFonte(e.target.value as Fonte)}>
                    <option value="mouse">Trilha do mouse</option>
                    <option value="toques">Cliques</option>
                  </select>
                </label>
              )}
              <label className="text-xs font-semibold text-slate-600 flex flex-col gap-1">
                Pintar por
                <select className={sel} value={modo} onChange={(e) => setModo(e.target.value as Modo)}>
                  <option value="onde">Onde (mancha)</option>
                  <option value="tempo">{fonte === "toques" ? "Rapidez entre toques" : "Paradas do mouse"}</option>
                </select>
              </label>
            </div>
            {fonte === "toques" && (
              <label className="text-xs text-slate-600 flex items-center gap-2">
                <input type="checkbox" checked={soEscolha} onChange={(e) => setSoEscolha(e.target.checked)} />
                Só toques antes da escolha (sem a tela de resultado)
              </label>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                disabled={loading || trials.length === 0}
                onClick={() => gerar()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white text-sm font-bold"
              >
                <Flame className="w-4 h-4" />
                Gerar mapa
              </button>
              {gerado && (
                <button type="button" onClick={baixar} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold">
                  <Download className="w-4 h-4" />
                  Baixar PNG
                </button>
              )}
            </div>
            {erro && <p className="text-sm text-red-600">{erro}</p>}

            {gerado && (
              <>
                <p className="text-sm text-slate-700">
                  <strong>{pessoa === "todas" ? `Todas · ${lista.length} ${lista.length === 1 ? "pessoa" : "pessoas"}` : pessoa === "marcadas" ? `Grupo marcado · ${marcados.size} ${marcados.size === 1 ? "pessoa" : "pessoas"}` : `Pessoa ${pessoa.slice(0, 8)}`}</strong> · {aparelho === "celular" ? "celular" : aparelho === "pc" ? "computador" : "celular e computador"} · {gerado.jogadas} jogadas ·{" "}
                  {gerado.total} {fonte === "mouse" ? "pontos de mouse" : aparelho === "todos" ? "toques e cliques" : "toques"}
                  {gerado.total > 0 && fonte === "toques" && <> · {Math.round((gerado.fora / gerado.total) * 100)}% fora de baralho ou botão</>}
                </p>
                {aparelho === "todos" && (
                  <p className="text-xs text-slate-600">
                    <span style={{ color: "rgb(59,94,235)" }} className="font-bold">● Azul</span>: toques no celular ·{" "}
                    <span style={{ color: "rgb(217,107,13)" }} className="font-bold">■ Laranja</span>: cliques no PC. Cada cor na sua própria escala. Dedo e mouse têm velocidades
                    naturais diferentes: compare onde, e leia o tempo com o aparelho em mente. O rastro do mouse e as teclas 1–4 ficam só na aba Computador.
                  </p>
                )}
                <canvas ref={canvasRef} width={W} height={H} className="rounded-xl border border-slate-100 max-w-full" />
              </>
            )}
          </div>
        </div>

        {/* Legenda fixa: como ler cor, tempo e rapidez */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 text-sm text-slate-700 space-y-3">
          <p className="font-bold">Como ler o mapa</p>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <p className="font-semibold text-xs uppercase text-slate-500">Pintar por "Onde"</p>
              <p>
                Mancha mais escura = mais {fonte === "toques" ? "toques" : "passagens do mouse"} naquele lugar. Concentrada num baralho: a pessoa escolhe sempre
                o mesmo. Espalhada fora dos baralhos e do botão: toques sem alvo.
              </p>
              <p className="text-xs text-slate-500">
                Cada mapa é ajustado à sua própria escala: compare formas, não intensidades entre mapas.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="font-semibold text-xs uppercase text-slate-500">
                Pintar por "{fonte === "toques" ? "Rapidez entre toques" : "Paradas do mouse"}"
              </p>
              <p className="text-xs text-slate-500">
                {fonte === "toques" ? "Tempo desde o toque anterior na mesma jogada." : "Tempo que o mouse ficou parado naquele ponto (pontos maiores = parada mais longa)."}
              </p>
              {FAIXAS.map((f) => (
                <p key={f.rotulo} className="flex items-start gap-2">
                  <span style={{ background: f.cor }} className="inline-block w-3 h-3 rounded-full mt-1 shrink-0" />
                  <span>
                    <strong>{f.rotulo}</strong>: {f.leitura}
                  </span>
                </p>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-500">
            "Pausas" na lista: jogadas em que a tela ficou escondida por 5 s ou mais (tela apagada, outro app ou aba) ou que vieram logo depois de a pessoa sair e voltar (↺ = retomadas); passe o mouse para ver o tempo. Em jogadas antigas, sem esse registro, conta só quem levou 60 s ou mais para escolher. "TR mediano" na lista é o tempo do toque em Coletar até o próximo baralho. Faixas de tempo são regra prática (tempo de reação simples de adultos
            fica por volta de 0,2–0,3 s), não ponto de corte validado. A força do toque não é medida: a maioria dos celulares não informa pressão; "no tapa"
            aqui quer dizer rapidez e toques fora do alvo.
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}
