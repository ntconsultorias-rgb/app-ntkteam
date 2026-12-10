"use client";

import { useState } from "react";

type Aluno = {
  nome: string;
  email: string;
  telefone: string;
  vencimento: string;
  diasRestantes: number; // negativo = vencido
};

const mockVencimentos: Aluno[] = [
  { nome: "Glenda Oliveira Silva",   email: "glendaoliveira2401@gmail.com", telefone: "+5534991254692", vencimento: "18/09/2026", diasRestantes: -39 },
  { nome: "Marcos Antônio Pereira",  email: "marcosap@gmail.com",           telefone: "+5511987654321", vencimento: "02/10/2026", diasRestantes: -25 },
  { nome: "Fernanda Souza Lima",     email: "fernanda.sl@hotmail.com",      telefone: "+5531996543210", vencimento: "15/11/2026", diasRestantes: 19  },
];

const mockSemAtualizacao: Aluno[] = [
  { nome: "Lucas Henrique Costa",    email: "lucash@gmail.com",             telefone: "+5521991234567", vencimento: "30/11/2026", diasRestantes: 34  },
  { nome: "Tatiana Rezende Alves",   email: "tati.rezende@gmail.com",       telefone: "+5562998765432", vencimento: "10/12/2026", diasRestantes: 44  },
];

const mockSemVigencia: Aluno[] = [
  { nome: "Pedro Henrique Matos",    email: "pedroh@gmail.com",             telefone: "+5541991111222", vencimento: "—",          diasRestantes: 0   },
  { nome: "Juliana Castro Neves",    email: "ju.castro@gmail.com",          telefone: "+5571992222333", vencimento: "—",          diasRestantes: 0   },
  { nome: "Rafael Barbosa Silva",    email: "rafaelb@hotmail.com",          telefone: "+5585993333444", vencimento: "—",          diasRestantes: 0   },
];

const mockSemProtocolo: Aluno[] = [
  { nome: "Amanda Ferreira Gomes",   email: "amandafg@gmail.com",           telefone: "+5548994444555", vencimento: "20/12/2026", diasRestantes: 54  },
];

const tabs = [
  { id: "vencimentos",      label: "Vencimentos",              badge: mockVencimentos.filter(a => a.diasRestantes < 0).length },
  { id: "sem-atualizacao",  label: "Sem atualização recente",  badge: null },
  { id: "sem-programada",   label: "Sem atualização programada", badge: 3 },
  { id: "sem-vigencia",     label: "Sem vigência",             badge: mockSemVigencia.length },
  { id: "sem-protocolo",    label: "Sem protocolo",            badge: mockSemProtocolo.length },
];

function BadgeDias({ dias }: { dias: number }) {
  if (dias < 0) {
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-lg bg-red-500/10 text-red-400 text-xs font-semibold border border-red-500/20">
        {Math.abs(dias)} dia(s) vencido(s)
      </span>
    );
  }
  if (dias <= 7) {
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-lg bg-yellow-500/10 text-yellow-400 text-xs font-semibold border border-yellow-500/20">
        Vence em {dias} dia(s)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-3 py-1 rounded-lg bg-surface-light text-foreground text-xs font-medium border border-border">
      Vence em {dias} dias
    </span>
  );
}

function TabelaAlunos({ alunos, semVigencia }: { alunos: Aluno[]; semVigencia?: boolean }) {
  if (alunos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted gap-2">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
        </svg>
        <p className="text-sm">Nenhum aluno nesta categoria</p>
      </div>
    );
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-border">
          <th className="text-left px-6 py-3 text-muted font-semibold">Nome</th>
          <th className="text-left px-6 py-3 text-muted font-semibold">Email</th>
          <th className="text-left px-6 py-3 text-muted font-semibold">Telefone</th>
          {!semVigencia && <th className="text-left px-6 py-3 text-muted font-semibold">Data de vencimento</th>}
          {!semVigencia && <th className="text-left px-6 py-3 text-muted font-semibold">Dias até vencimento ↕</th>}
        </tr>
      </thead>
      <tbody>
        {alunos.map((aluno) => (
          <tr key={aluno.email} className="border-b border-border last:border-0 hover:bg-surface-light transition-colors">
            <td className="px-6 py-4">
              <span className="text-primary font-medium cursor-pointer hover:underline">
                {aluno.nome}
              </span>
            </td>
            <td className="px-6 py-4 text-muted">{aluno.email}</td>
            <td className="px-6 py-4 text-muted">{aluno.telefone}</td>
            {!semVigencia && <td className="px-6 py-4 text-foreground">{aluno.vencimento}</td>}
            {!semVigencia && (
              <td className="px-6 py-4">
                <BadgeDias dias={aluno.diasRestantes} />
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function DashboardTabs() {
  const [activeTab, setActiveTab] = useState("vencimentos");

  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-border overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
              activeTab === tab.id
                ? "border-primary text-primary"
                : "border-transparent text-muted hover:text-foreground"
            }`}
          >
            {tab.label}
            {tab.badge !== null && tab.badge > 0 && (
              <span
                className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-xs font-bold ${
                  activeTab === tab.id
                    ? "bg-primary text-white"
                    : "bg-surface-light text-muted"
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Conteúdo */}
      <div className="overflow-x-auto">
        {activeTab === "vencimentos"     && <TabelaAlunos alunos={mockVencimentos} />}
        {activeTab === "sem-atualizacao" && <TabelaAlunos alunos={mockSemAtualizacao} />}
        {activeTab === "sem-programada"  && <TabelaAlunos alunos={[]} />}
        {activeTab === "sem-vigencia"    && <TabelaAlunos alunos={mockSemVigencia} semVigencia />}
        {activeTab === "sem-protocolo"   && <TabelaAlunos alunos={mockSemProtocolo} />}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-border text-xs text-muted text-center">
        Copyright © 2026 Team NTK. All rights reserved.
      </div>
    </div>
  );
}
