"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Aluno = {
  id: string;
  nome: string;
  email: string;
  phone: string;
  active: boolean;
};

const avatarColors = ["bg-purple-500", "bg-blue-500", "bg-green-500", "bg-orange-500", "bg-pink-500"];

export default function AlunosPage() {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [search, setSearch] = useState("");
  const [menuAberto, setMenuAberto] = useState<string | null>(null);
  const [confirmarExclusao, setConfirmarExclusao] = useState<Aluno | null>(null);

  useEffect(() => {
    carregarAlunos();
  }, []);

  async function carregarAlunos() {
    setCarregando(true);
    const { data, error } = await supabase
      .from("students")
      .select("id, name, email, phone, active")
      .order("name");

    if (!error && data) {
      setAlunos(data.map(a => ({
        id: a.id,
        nome: a.name,
        email: a.email ?? "",
        phone: a.phone ?? "",
        active: a.active,
      })));
    }
    setCarregando(false);
  }

  const ativos   = alunos.filter(a => a.active).length;
  const inativos = alunos.filter(a => !a.active).length;

  const statCards = [
    { label: "Alunos ativos",   value: ativos,   color: "border-green-500",  textColor: "text-green-500" },
    { label: "Alunos inativos", value: inativos,  color: "border-border",     textColor: "text-muted" },
    { label: "Total de alunos", value: alunos.length, color: "border-primary", textColor: "text-primary" },
  ];

  const filtered = alunos.filter(
    (a) =>
      a.nome.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase())
  );

  const inativar = async (id: string) => {
    const aluno = alunos.find(a => a.id === id);
    if (!aluno) return;
    const { error } = await supabase
      .from("students")
      .update({ active: !aluno.active })
      .eq("id", id);
    if (!error) {
      setAlunos(prev => prev.map(a => a.id === id ? { ...a, active: !a.active } : a));
    }
    setMenuAberto(null);
  };

  const excluir = async (id: string) => {
    const { error } = await supabase.from("students").delete().eq("id", id);
    if (!error) {
      setAlunos(prev => prev.filter(a => a.id !== id));
    }
    setConfirmarExclusao(null);
    setMenuAberto(null);
  };

  return (
    <div className="flex flex-col gap-6" onClick={() => setMenuAberto(null)}>
      {/* Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={`rounded-xl border-t-4 ${card.color} border border-border bg-surface p-5 flex flex-col gap-3`}
          >
            <p className="text-sm text-muted leading-snug">{card.label}</p>
            <p className={`text-3xl font-bold ${card.textColor}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Cabeçalho */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-foreground">Alunos</h1>
        <Link href="/admin/alunos/novo" className="h-10 px-5 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors flex items-center gap-2">
          + Novo aluno
        </Link>
      </div>

      {/* Tabela */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <div className="relative max-w-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Buscar aluno..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 h-9 rounded-lg border border-border bg-surface-light text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-light border-b border-border">
                <th className="text-left px-6 py-3 text-muted font-semibold">Nome</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">E-mail</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">WhatsApp</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Status</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {carregando ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-muted text-sm">
                    Carregando...
                  </td>
                </tr>
              ) : filtered.map((aluno, i) => (
                <tr key={aluno.id} className="border-b border-border last:border-0 hover:bg-surface-light transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full ${avatarColors[i % avatarColors.length]} flex items-center justify-center shrink-0`}>
                        <span className="text-xs font-bold text-white">{aluno.nome.charAt(0)}</span>
                      </div>
                      <a href={`/admin/alunos/${aluno.id}`} className="text-primary font-medium hover:underline">
                        {aluno.nome}
                      </a>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted">{aluno.email}</td>
                  <td className="px-6 py-4">
                    {aluno.phone ? (
                      <a href={`https://wa.me/${aluno.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="text-green-500 hover:text-green-600 transition-colors">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                        </svg>
                      </a>
                    ) : <span className="text-muted">—</span>}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${aluno.active ? "bg-green-500/10 text-green-500" : "bg-border text-muted"}`}>
                      {aluno.active ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="relative" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setMenuAberto(menuAberto === aluno.id ? null : aluno.id)}
                        className="text-muted hover:text-foreground transition-colors p-1 rounded hover:bg-surface-light"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                          <circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" />
                        </svg>
                      </button>

                      {menuAberto === aluno.id && (
                        <div className="absolute right-0 top-8 bg-surface border border-border rounded-xl shadow-xl z-10 py-1 min-w-[160px]">
                          <a
                            href={`/admin/alunos/${aluno.id}`}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-foreground hover:bg-surface-light transition-colors"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                            </svg>
                            Ver perfil
                          </a>
                          <button
                            onClick={() => inativar(aluno.id)}
                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-foreground hover:bg-surface-light transition-colors"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="10" /><line x1="8" y1="12" x2="16" y2="12" />
                            </svg>
                            {aluno.active ? "Inativar" : "Reativar"}
                          </button>
                          <div className="border-t border-border my-1" />
                          <button
                            onClick={() => { setConfirmarExclusao(aluno); setMenuAberto(null); }}
                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 transition-colors"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                            </svg>
                            Excluir
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {!carregando && filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-muted text-sm">
                    {search ? "Nenhum aluno encontrado" : "Nenhum aluno cadastrado ainda"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 border-t border-border">
          <span className="text-sm text-muted">{filtered.length} aluno{filtered.length !== 1 ? "s" : ""}</span>
        </div>
      </div>

      {/* Modal confirmação de exclusão */}
      {confirmarExclusao && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-surface rounded-2xl w-full max-w-sm shadow-2xl border border-border p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-foreground">Excluir aluno</p>
                <p className="text-sm text-muted">Esta ação não pode ser desfeita.</p>
              </div>
            </div>
            <p className="text-sm text-foreground">
              Tem certeza que deseja excluir <strong>{confirmarExclusao.nome}</strong>? Todas as fichas de treino e dieta vinculadas também serão removidas.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmarExclusao(null)}
                className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:bg-surface-light transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => excluir(confirmarExclusao.id)}
                className="flex-1 h-10 rounded-lg bg-red-500 text-white text-sm font-bold hover:bg-red-600 transition-colors"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
