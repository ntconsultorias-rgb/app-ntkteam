"use client";

import { useState } from "react";
import Link from "next/link";

type Notificacao = {
  id: number;
  origem: "manual" | "sistema";
  titulo: string;
  descricao: string;
  destinatarios: string;
  resultado: { enviados: number; total: number };
  data: string;
  agendada?: string;
};

const mockEnvios: Notificacao[] = [
  {
    id: 1,
    origem: "manual",
    titulo: "Lembrete de treino 💪",
    descricao: "Não esqueça do seu treino hoje! Você está na streak de 5 dias.",
    destinatarios: "Todos os alunos",
    resultado: { enviados: 8, total: 8 },
    data: "27/10/2026",
  },
  {
    id: 2,
    origem: "manual",
    titulo: "Ficha atualizada",
    descricao: "Sua ficha de treino foi atualizada com novos exercícios.",
    destinatarios: "Glenda Oliveira Silva",
    resultado: { enviados: 1, total: 1 },
    data: "20/10/2026",
  },
  {
    id: 3,
    origem: "sistema",
    titulo: "Plano vencendo em 7 dias",
    descricao: "Seu plano vence em 7 dias. Entre em contato com seu personal.",
    destinatarios: "Marcos Antônio Pereira",
    resultado: { enviados: 1, total: 1 },
    data: "15/10/2026",
  },
];

const mockAgendados: Notificacao[] = [
  {
    id: 4,
    origem: "manual",
    titulo: "Check-in semanal",
    descricao: "Como foi sua semana de treinos? Responda e ganhe pontos!",
    destinatarios: "Todos os alunos",
    resultado: { enviados: 0, total: 8 },
    data: "28/10/2026",
    agendada: "Segunda, 08:00",
  },
];

type Tab = "envios" | "agendados";

export default function NotificacoesPage() {
  const [tab, setTab]         = useState<Tab>("envios");
  const [dataInicio, setDi]   = useState("");
  const [dataFim, setDf]      = useState("");
  const [menuAberto, setMenu] = useState<number | null>(null);

  const lista = tab === "envios" ? mockEnvios : mockAgendados;

  const filtrado = lista.filter(n => {
    if (!dataInicio && !dataFim) return true;
    const [d, m, y] = n.data.split("/");
    const d8 = `${y}-${m}-${d}`;
    if (dataInicio && d8 < dataInicio) return false;
    if (dataFim   && d8 > dataFim)    return false;
    return true;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-foreground">Notificações</h1>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted cursor-pointer hover:text-foreground transition-colors">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <p className="text-sm text-muted mt-0.5">Comunicações enviadas aos seus alunos</p>
        </div>
        <Link
          href="/admin/notificacoes/nova"
          className="flex items-center gap-2 px-4 h-10 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Nova notificação
        </Link>
      </div>

      {/* Tabs + Filtro de data */}
      <div className="flex items-center justify-between">
        <div className="flex border-b border-border">
          {(["envios", "agendados"] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-3 text-sm font-medium capitalize border-b-2 -mb-px transition-colors ${
                tab === t ? "border-primary text-primary" : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              {t === "envios" ? "Envios" : "Agendados"}
              {t === "agendados" && mockAgendados.length > 0 && (
                <span className="ml-2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold">
                  {mockAgendados.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Filtro de data */}
        <div className="flex items-center gap-2 bg-surface border border-border rounded-lg px-3 py-2">
          <input
            type="date"
            value={dataInicio}
            onChange={e => setDi(e.target.value)}
            className="bg-transparent text-sm text-foreground focus:outline-none cursor-pointer"
            placeholder="Data início"
          />
          <span className="text-muted">→</span>
          <input
            type="date"
            value={dataFim}
            onChange={e => setDf(e.target.value)}
            className="bg-transparent text-sm text-foreground focus:outline-none cursor-pointer"
            placeholder="Data fim"
          />
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
            <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
        </div>
      </div>

      {/* Tabela */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-6 py-3 text-muted font-semibold">Origem</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Título</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Destinatários</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Resultado</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">
                  {tab === "agendados" ? "Agendado para" : "Data"}
                </th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtrado.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-muted text-sm">
                    Nenhum registro encontrado
                  </td>
                </tr>
              )}
              {filtrado.map(n => (
                <tr key={n.id} className="border-b border-border last:border-0 hover:bg-surface-light transition-colors">
                  <td className="px-6 py-4">
                    {n.origem === "manual" ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                        Manual
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-semibold">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
                        Sistema
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-foreground font-medium">{n.titulo}</p>
                    <p className="text-muted text-xs mt-0.5 line-clamp-1 max-w-xs">{n.descricao}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      n.destinatarios === "Todos os alunos" ? "text-green-400" : "text-foreground"
                    }`}>
                      {n.destinatarios === "Todos os alunos" ? (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                      ) : (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                      )}
                      {n.destinatarios}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-1.5 rounded-full bg-border overflow-hidden">
                        <div
                          className="h-full rounded-full bg-green-500"
                          style={{ width: `${(n.resultado.enviados / n.resultado.total) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted">{n.resultado.enviados}/{n.resultado.total}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-foreground">
                    {tab === "agendados" ? (
                      <span className="text-yellow-400 text-xs font-medium">{n.agendada}</span>
                    ) : n.data}
                  </td>
                  <td className="px-6 py-4 relative">
                    <button
                      onClick={() => setMenu(menuAberto === n.id ? null : n.id)}
                      className="w-7 h-7 flex items-center justify-center rounded hover:bg-surface text-muted hover:text-foreground transition-colors"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>
                      </svg>
                    </button>
                    {menuAberto === n.id && (
                      <div
                        className="absolute right-6 top-10 z-20 bg-surface border border-border rounded-xl shadow-xl py-1 min-w-40"
                        onMouseLeave={() => setMenu(null)}
                      >
                        <button className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-surface-light transition-colors" onClick={() => setMenu(null)}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                          Ver detalhes
                        </button>
                        {tab === "envios" && (
                          <button className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-surface-light transition-colors" onClick={() => setMenu(null)}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.51"/></svg>
                            Reenviar
                          </button>
                        )}
                        {tab === "agendados" && (
                          <button className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors" onClick={() => setMenu(null)}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                            Cancelar envio
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
