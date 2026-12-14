import React, { useEffect, useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { adminApi } from "../../utils/api";

interface ContactRow {
  id: string;
  name: string | null;
  email: string;
  summary_optin: boolean;
  future_optin: boolean;
  created_at: string;
}

// Contatos opt-in da tela de conclusão. Ficam numa tabela separada
// (study_contacts), sem código/ID de participante: impossível cruzar
// esta lista com as respostas da pesquisa.
export default function ContactsAdminPage() {
  const [rows, setRows] = useState<ContactRow[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .contacts()
      .then(setRows)
      .catch((e: any) =>
        setError(`Não foi possível carregar os contatos: ${e?.message || "erro desconhecido"}`)
      );
  }, []);

  return (
    <AdminLayout>
      <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-lg px-4 py-3 text-sm mb-4">
        Contatos guardados <strong>separados das respostas</strong>: esta lista não tem
        código nem ID de participante — não é possível ligar um contato às respostas.
      </div>

      {error && (
        <p role="alert" className="text-red-600 text-sm mb-4">{error}</p>
      )}

      {!rows && !error && (
        <p className="text-slate-500 text-sm">Carregando contatos...</p>
      )}

      {rows && rows.length === 0 && (
        <p className="text-slate-500 text-sm">Nenhum contato registrado ainda.</p>
      )}

      {rows && rows.length > 0 && (
        <div className="overflow-x-auto bg-white rounded-lg border border-slate-200">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="px-4 py-3 font-medium">Data</th>
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">E-mail</th>
                <th className="px-4 py-3 font-medium">Resumo dos resultados</th>
                <th className="px-4 py-3 font-medium">Pesquisas futuras</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 whitespace-nowrap">
                    {row.created_at ? new Date(row.created_at).toLocaleString("pt-BR") : "—"}
                  </td>
                  <td className="px-4 py-3">{row.name || "—"}</td>
                  <td className="px-4 py-3">{row.email}</td>
                  <td className="px-4 py-3">{row.summary_optin ? "Sim" : "Não"}</td>
                  <td className="px-4 py-3">{row.future_optin ? "Sim" : "Não"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
