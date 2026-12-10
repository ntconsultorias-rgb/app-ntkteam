"use client";

import { useState, useRef } from "react";
import Link from "next/link";

type Modelo = {
  id: number;
  nome: string;
  criadoPor: string;
  dataCriacao: string;
  nivel: "Iniciante" | "Intermediário" | "Avançado";
  dias: number;
  objetivo: string;
  ativo: boolean;
};

const mockModelos: Modelo[] = [
  { id: 3567, nome: "Mesociclo 1 Base - F",    criadoPor: "Benedito Luiz neto", dataCriacao: "31/03/2026", nivel: "Intermediário", dias: 4, objetivo: "Hipertrofia", ativo: true },
  { id: 3586, nome: "Mesociclo 1 Base - M",    criadoPor: "Benedito Luiz neto", dataCriacao: "01/04/2026", nivel: "Intermediário", dias: 4, objetivo: "Hipertrofia", ativo: true },
  { id: 3601, nome: "PPL Feminino 6 dias",     criadoPor: "Benedito Luiz neto", dataCriacao: "10/04/2026", nivel: "Avançado",      dias: 6, objetivo: "Hipertrofia", ativo: true },
  { id: 3615, nome: "Upper / Lower 4 dias",    criadoPor: "Benedito Luiz neto", dataCriacao: "15/04/2026", nivel: "Intermediário", dias: 4, objetivo: "Força",       ativo: true },
  { id: 3620, nome: "Full Body Iniciante",     criadoPor: "Benedito Luiz neto", dataCriacao: "20/04/2026", nivel: "Iniciante",     dias: 3, objetivo: "Condicionamento", ativo: false },
];

type Ordenacao = "nome-az" | "nome-za" | "data-nova" | "data-antiga";

export default function TreinosPredefinidos() {
  const [modelos, setModelos]         = useState<Modelo[]>(mockModelos);
  const [busca, setBusca]             = useState("");
  const [ordenacao, setOrdenacao]     = useState<Ordenacao>("nome-az");
  const [mostrarInativos, setInativos] = useState(false);
  const [menuAberto, setMenuAberto]   = useState<number | null>(null);
  const [modalNovo, setModalNovo]     = useState(false);
  const [confirmarExcluir, setConfirmarExcluir] = useState<Modelo | null>(null);

  // Novo modelo
  const [novoNome, setNovoNome]         = useState("");
  const [novoNivel, setNovoNivel]       = useState<Modelo["nivel"]>("Intermediário");
  const [novoDias, setNovoDias]         = useState(4);
  const [novoObjetivo, setNovoObjetivo] = useState("Hipertrofia");
  const nextId = useRef(4000);

  const criar = () => {
    if (!novoNome.trim()) return;
    const hoje = new Date();
    const data = `${String(hoje.getDate()).padStart(2,"0")}/${String(hoje.getMonth()+1).padStart(2,"0")}/${hoje.getFullYear()}`;
    setModelos(prev => [...prev, {
      id: nextId.current++,
      nome: novoNome.trim(),
      criadoPor: "Benedito Luiz neto",
      dataCriacao: data,
      nivel: novoNivel,
      dias: novoDias,
      objetivo: novoObjetivo,
      ativo: true,
    }]);
    setNovoNome(""); setNovoNivel("Intermediário"); setNovoDias(4); setNovoObjetivo("Hipertrofia");
    setModalNovo(false);
  };

  const toggleAtivo = (id: number) =>
    setModelos(prev => prev.map(m => m.id === id ? { ...m, ativo: !m.ativo } : m));

  const excluir = (id: number) => {
    setModelos(prev => prev.filter(m => m.id !== id));
    setConfirmarExcluir(null);
  };

  // Filtro + ordenação
  const filtered = modelos
    .filter(m => (mostrarInativos ? true : m.ativo))
    .filter(m => m.nome.toLowerCase().includes(busca.toLowerCase()))
    .sort((a, b) => {
      if (ordenacao === "nome-az")     return a.nome.localeCompare(b.nome);
      if (ordenacao === "nome-za")     return b.nome.localeCompare(a.nome);
      if (ordenacao === "data-nova")   return b.id - a.id;
      return a.id - b.id;
    });

  const nivelColor: Record<string, string> = {
    Iniciante:     "bg-green-500/10 text-green-400 border-green-500/20",
    Intermediário: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    Avançado:      "bg-purple-500/10 text-purple-400 border-purple-500/20",
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-foreground">Treinos pré-definidos</h1>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted cursor-pointer hover:text-foreground transition-colors">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 h-9 rounded-lg border border-border text-sm text-muted hover:text-foreground hover:bg-surface-light transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
            </svg>
            Gerenciar pastas
          </button>
          <button
            onClick={() => setModalNovo(true)}
            className="flex items-center gap-2 px-4 h-9 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Novo
          </button>
        </div>
      </div>

      {/* Tabela */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        {/* Filtros */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 border-b border-border">
          {/* Busca */}
          <div className="relative flex-1 max-w-sm">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              placeholder="Buscar por nome..."
              value={busca}
              onChange={e => setBusca(e.target.value)}
              className="w-full h-9 pl-9 pr-4 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {/* Ordenação */}
            <select
              value={ordenacao}
              onChange={e => setOrdenacao(e.target.value as Ordenacao)}
              className="h-9 px-3 rounded-lg bg-background border border-border text-sm text-foreground focus:outline-none focus:border-primary transition-colors cursor-pointer"
            >
              <option value="nome-az">Nome: A–Z</option>
              <option value="nome-za">Nome: Z–A</option>
              <option value="data-nova">Mais recentes</option>
              <option value="data-antiga">Mais antigos</option>
            </select>

            {/* Toggle inativos */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <span className="text-sm text-muted whitespace-nowrap">Mostrar inativos</span>
              <button
                role="switch"
                aria-checked={mostrarInativos}
                onClick={() => setInativos(v => !v)}
                className={`relative w-10 h-5 rounded-full transition-colors ${mostrarInativos ? "bg-primary" : "bg-border"}`}
              >
                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${mostrarInativos ? "translate-x-5" : "translate-x-0.5"}`}/>
              </button>
            </label>
          </div>
        </div>

        {/* Tabela */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-6 py-3 text-muted font-semibold w-20">Id</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Nome</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Nível</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Dias/sem</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Objetivo</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Criado por</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Data de criação</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center text-muted text-sm">
                    Nenhum modelo encontrado
                  </td>
                </tr>
              )}
              {filtered.map(modelo => (
                <tr
                  key={modelo.id}
                  className={`border-b border-border last:border-0 hover:bg-surface-light transition-colors ${!modelo.ativo ? "opacity-50" : ""}`}
                >
                  <td className="px-6 py-4 text-muted">{modelo.id}</td>
                  <td className="px-6 py-4">
                    <Link
                      href={`/admin/treinos/${modelo.id}`}
                      className="text-primary font-medium hover:underline"
                    >
                      {modelo.nome}
                    </Link>
                    {!modelo.ativo && (
                      <span className="ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-muted/20 text-muted uppercase">Inativo</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-semibold border ${nivelColor[modelo.nivel]}`}>
                      {modelo.nivel}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-foreground">{modelo.dias}x</td>
                  <td className="px-6 py-4 text-foreground">{modelo.objetivo}</td>
                  <td className="px-6 py-4 text-muted">{modelo.criadoPor}</td>
                  <td className="px-6 py-4 text-foreground">{modelo.dataCriacao}</td>
                  <td className="px-6 py-4 relative">
                    <button
                      onClick={() => setMenuAberto(menuAberto === modelo.id ? null : modelo.id)}
                      className="w-7 h-7 flex items-center justify-center rounded hover:bg-surface text-muted hover:text-foreground transition-colors"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>
                      </svg>
                    </button>

                    {menuAberto === modelo.id && (
                      <div
                        className="absolute right-6 top-10 z-20 bg-surface border border-border rounded-xl shadow-xl py-1 min-w-44"
                        onMouseLeave={() => setMenuAberto(null)}
                      >
                        <Link
                          href={`/admin/treinos/${modelo.id}`}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-surface-light transition-colors"
                          onClick={() => setMenuAberto(null)}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                          Editar
                        </Link>
                        <button
                          onClick={() => { toggleAtivo(modelo.id); setMenuAberto(null); }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-surface-light transition-colors"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>
                          {modelo.ativo ? "Inativar" : "Reativar"}
                        </button>
                        <div className="my-1 border-t border-border"/>
                        <button
                          onClick={() => { setConfirmarExcluir(modelo); setMenuAberto(null); }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                          Excluir
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer paginação */}
        <div className="px-6 py-4 border-t border-border flex items-center justify-between text-xs text-muted">
          <span>{filtered.length} de {modelos.length} itens</span>
          <div className="flex items-center gap-2">
            <button className="w-7 h-7 flex items-center justify-center rounded border border-border hover:bg-surface-light transition-colors disabled:opacity-30" disabled>‹</button>
            <span className="w-7 h-7 flex items-center justify-center rounded bg-primary text-white font-bold text-xs">1</span>
            <button className="w-7 h-7 flex items-center justify-center rounded border border-border hover:bg-surface-light transition-colors disabled:opacity-30" disabled>›</button>
          </div>
        </div>
      </div>

      {/* ── Modal: Novo modelo ── */}
      {modalNovo && (
        <>
          <div className="fixed inset-0 bg-black/60 z-40" onClick={() => setModalNovo(false)}/>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-surface border border-border rounded-2xl w-full max-w-md shadow-2xl">
              <div className="flex items-center justify-between px-6 py-5 border-b border-border">
                <h2 className="font-bold text-foreground">Novo treino pré-definido</h2>
                <button onClick={() => setModalNovo(false)} className="text-muted hover:text-foreground transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
              <div className="px-6 py-5 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm text-muted font-medium">Nome do modelo</label>
                  <input
                    type="text"
                    value={novoNome}
                    onChange={e => setNovoNome(e.target.value)}
                    placeholder="Ex: PPL Feminino 6 dias"
                    className="h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm text-muted font-medium">Nível</label>
                    <select
                      value={novoNivel}
                      onChange={e => setNovoNivel(e.target.value as Modelo["nivel"])}
                      className="h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                    >
                      <option>Iniciante</option>
                      <option>Intermediário</option>
                      <option>Avançado</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm text-muted font-medium">Dias/semana</label>
                    <input
                      type="number"
                      min={1} max={7}
                      value={novoDias}
                      onChange={e => setNovoDias(Number(e.target.value))}
                      className="h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm text-muted font-medium">Objetivo</label>
                  <select
                    value={novoObjetivo}
                    onChange={e => setNovoObjetivo(e.target.value)}
                    className="h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                  >
                    <option>Hipertrofia</option>
                    <option>Força</option>
                    <option>Emagrecimento</option>
                    <option>Condicionamento</option>
                    <option>Reabilitação</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 px-6 pb-6">
                <button
                  onClick={() => setModalNovo(false)}
                  className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:text-foreground hover:bg-surface-light transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={criar}
                  disabled={!novoNome.trim()}
                  className="flex-1 h-10 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-40"
                >
                  Criar modelo
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ── Modal: Confirmar exclusão ── */}
      {confirmarExcluir && (
        <>
          <div className="fixed inset-0 bg-black/60 z-40" onClick={() => setConfirmarExcluir(null)}/>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-surface border border-border rounded-2xl w-full max-w-sm shadow-2xl p-6 flex flex-col gap-4">
              <h2 className="font-bold text-foreground">Excluir modelo?</h2>
              <p className="text-sm text-muted">
                Você está prestes a excluir <span className="text-foreground font-semibold">{confirmarExcluir.nome}</span>. Esta ação não pode ser desfeita.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmarExcluir(null)}
                  className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:text-foreground hover:bg-surface-light transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => excluir(confirmarExcluir.id)}
                  className="flex-1 h-10 rounded-lg bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors"
                >
                  Excluir
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
