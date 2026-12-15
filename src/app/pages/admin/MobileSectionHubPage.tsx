import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  AdminLayout,
  GROUP_META,
  NAV_ITEMS,
  type AdminGroupKey,
} from "../../components/admin/AdminLayout";
import { adminApi } from "../../utils/api";
import { ChevronRight, Trophy } from "lucide-react";

export default function MobileSectionHubPage() {
  const navigate = useNavigate();
  const { group } = useParams<{ group: string }>();
  const validGroup: AdminGroupKey =
    group === "coleta" || group === "entender" || group === "conferir" || group === "analisar"
      ? group
      : "coleta";

  const [metrics, setMetrics] = useState<{ total: number; completed: number; completionRate: number } | null>(null);

  useEffect(() => {
    let active = true;
    adminApi
      .metrics()
      .then((m) => {
        if (!active) return;
        setMetrics({
          total: Number(m?.total ?? 0),
          completed: Number(m?.completed ?? 0),
          completionRate: Number(m?.completionRate ?? 0),
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const meta = GROUP_META[validGroup];
  const items = NAV_ITEMS.filter((i) => i.group === validGroup);

  return (
    <AdminLayout>
      <div className="max-w-lg mx-auto space-y-2.5 sm:space-y-4">
        {/* Card resumo estilo destaque arredondado (Mi Fitness) */}
        <div className="bg-white rounded-[18px] sm:rounded-[22px] p-3 sm:p-4 shadow-[0_1px_4px_rgba(15,23,42,0.05)] border border-slate-100 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-sky-50 text-[#0693e3] flex items-center justify-center flex-shrink-0">
              <Trophy size={19} />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm sm:text-[15px] text-slate-900 truncate">{meta.short} · Resumo</p>
              <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                {metrics
                  ? `${metrics.total} entradas · ${metrics.completed} concl. (${metrics.completionRate}%)`
                  : "Acompanhamento em tempo real"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(meta.defaultPath)}
            className="px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex-shrink-0 transition-colors"
          >
            Ver
          </button>
        </div>

        {/* Lista principal estilo Mi Fitness: cartao branco arredondado, icone circular colorido e seta */}
        <div className="bg-white rounded-[18px] sm:rounded-[22px] shadow-[0_1px_4px_rgba(15,23,42,0.05)] border border-slate-100 divide-y divide-slate-100 overflow-hidden">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3.5 flex items-center justify-between gap-2.5 text-left hover:bg-slate-50/80 active:bg-slate-100/70 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-white flex-shrink-0 shadow-xs"
                    style={{ backgroundColor: item.circleColor }}
                  >
                    <Icon size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] sm:text-[15px] font-semibold text-slate-900 leading-tight truncate">
                      {item.label}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-400 leading-tight truncate mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <ChevronRight size={16} className="text-slate-300 flex-shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    </AdminLayout>
  );
}
