import React, { useMemo, useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import {
  CODEBOOK_ENTRIES,
  downloadCodebookCSV,
  downloadCodebookMarkdown,
  type CodebookEntry,
} from "../../data/studyGuideData";
import { Download, Search, FileSpreadsheet, FileCode2, ShieldAlert } from "lucide-react";

const DATASETS: ("Todos" | CodebookEntry["dataset"])[] = [
  "Todos",
  "Participante",
  "Sociodemográfico",
  "CSS-33",
  "GAD-7",
  "GSE",
  "IGT (Resumo)",
  "IGT (Tentativas)",
  "Compartilhamento",
  "Qualidade (Flags)",
  "Contatos (Separado)",
];

export default function DictionaryPage() {
  const [search, setSearch] = useState("");
  const [selectedDataset, setSelectedDataset] = useState<"Todos" | CodebookEntry["dataset"]>("Todos");
  const [hideTechnical, setHideTechnical] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CODEBOOK_ENTRIES.filter((entry) => {
      if (selectedDataset !== "Todos" && entry.dataset !== selectedDataset) return false;
      if (hideTechnical && entry.isTechnicalOnly) return false;
      if (!q) return true;
      return (
        entry.variable.toLowerCase().includes(q) ||
        entry.label.toLowerCase().includes(q) ||
        entry.purpose.toLowerCase().includes(q) ||
        entry.howToUse.toLowerCase().includes(q) ||
        entry.caution.toLowerCase().includes(q)
      );
    });
  }, [search, selectedDataset, hideTechnical]);

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Dicionário de Variáveis (Codebook)</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Referência completa de cada coluna, faixa válida, motivo metodológico e cuidados para JASP, jamovi e R.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadCodebookCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors shadow-sm"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Baixar Codebook (.csv)
            </button>
            <button
              type="button"
              onClick={downloadCodebookMarkdown}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
            >
              <FileCode2 className="w-4 h-4" />
              Baixar Markdown (.md)
            </button>
          </div>
        </div>

        {/* Nota metodológica fixa da CSS-33 */}
        <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-4 py-3 text-xs text-indigo-900 leading-relaxed flex items-start gap-2.5">
          <Download className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
          <span>
            <strong>Regra das escalas no banco:</strong> CSS-33 pontua estritamente de <strong>0 a 4</strong> (escore total 0 a 132), com subescala <strong>Reasseguramento</strong>. O estudo brasileiro de da Silva et al. (2016) realizou adaptação semântica e cultural em 4 etapas sem publicar análise fatorial nem alfa próprios; por isso, a fidedignidade definitiva da amostra será relatada pelo <strong>Ômega de McDonald no JASP</strong>.
          </span>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar variável, escala, uso ou cuidado..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hideTechnical}
                onChange={(e) => setHideTechnical(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600"
              />
              Ocultar campos apenas técnicos (IP / UA / Geo)
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {DATASETS.map((ds) => (
              <button
                key={ds}
                type="button"
                onClick={() => setSelectedDataset(ds)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  selectedDataset === ds
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {ds}
              </button>
            ))}
          </div>
        </div>

        {/* Lista */}
        <div className="space-y-3">
          {filtered.map((entry) => (
            <div
              key={`${entry.dataset}-${entry.variable}`}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-indigo-200 transition-colors"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <code className="text-sm font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-lg">
                      {entry.variable}
                    </code>
                    <span className="text-sm font-bold text-slate-800">{entry.label}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {entry.dataset}
                  </span>
                  <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-100">
                    {entry.typeRange}
                  </span>
                  {entry.isTechnicalOnly && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      <ShieldAlert className="w-3 h-3" />
                      Técnico (não usar em análise)
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed">
                <div>
                  <div className="font-bold uppercase tracking-wider text-slate-400 mb-1">Por que é coletada</div>
                  <p className="text-slate-700">{entry.purpose}</p>
                </div>
                <div>
                  <div className="font-bold uppercase tracking-wider text-emerald-700 mb-1">Como usar</div>
                  <p className="text-slate-700">{entry.howToUse}</p>
                </div>
                <div>
                  <div className="font-bold uppercase tracking-wider text-amber-700 mb-1">Cuidados</div>
                  <p className="text-slate-700">{entry.caution}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
