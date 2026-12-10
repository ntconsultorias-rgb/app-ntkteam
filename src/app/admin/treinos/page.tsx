"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Aluno = { id: string; nome: string };
type Ficha = { id: string; nome: string; aluno: string; alunoId: string; active: boolean };

export default function TreinosPage() {
  const router = useRouter();

  const [aba, setAba] = useState<"fichas" | "modelos">("fichas");
  const [fichas, setFichas] = useState<Ficha[]>([]);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [exibirInativas, setExibirInativas] = useState(false);
  const [menuAberto, setMenuAberto] = useState<string | null>(null);

  // Modal nova ficha
  const [modalNova, setModalNova] = useState(false);
  const [nomeFicha, setNomeFicha] = useState("");
  const [alunoId, setAlunoId] = useState("");
  const [criando, setCriando] = useState(false);

  useEffect(() => {
    carregarDados();
  }, []);

  async function carregarDados() {
    setCarregando(true);

    // Busca trainer_id do usuário logado
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setCarregando(false); return; }

    const { data: trainer } = await supabase
      .from("trainers").select("id").eq("user_id", user.id).single();

    if (!trainer) { setCarregando(false); return; }

    // Fichas de treino (workout_plans com aluno)
    const { data: plans } = await supabase
      .from("workout_plans")
      .select("id, name, active, student_id, students(name)")
      .eq("trainer_id", trainer.id)
      .order("created_at", { ascending: false });

    if (plans) {
      setFichas(plans.map(p => ({
        id: p.id,
        nome: p.name,
        active: p.active,
        alunoId: p.student_id,
        aluno: (p.students as unknown as { name: string } | null)?.name ?? "—",
      })));
    }

    // Alunos do trainer
    const { data: students } = await supabase
      .from("students")
      .select("id, name")
      .eq("trainer_id", trainer.id)
      .eq("active", true)
      .order("name");

    if (students) {
      setAlunos(students.map(s => ({ id: s.id, nome: s.name })));
    }

    setCarregando(false);
  }

  const fichasFiltradas = fichas.filter(f => exibirInativas || f.active);

  const abrirModal = () => {
    setNomeFicha("");
    setAlunoId("");
    setModalNova(true);
  };

  const criar = async () => {
    if (!nomeFicha.trim() || !alunoId) return;
    setCriando(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setCriando(false); return; }

    const { data: trainer } = await supabase
      .from("trainers").select("id").eq("user_id", user.id).single();

    if (!trainer) { setCriando(false); return; }

    const { data: novaFicha, error } = await supabase
      .from("workout_plans")
      .insert({ trainer_id: trainer.id, student_id: alunoId, name: nomeFicha.trim(), active: true })
      .select("id")
      .single();

    setCriando(false);
    setModalNova(false);

    if (error || !novaFicha) {
      alert("Erro ao criar ficha: " + error?.message);
      return;
    }

    router.push(`/admin/treinos/${novaFicha.id}`);
  };

  const inativarFicha = async (id: string, active: boolean) => {
    await supabase.from("workout_plans").update({ active: !active }).eq("id", id);
    setFichas(prev => prev.map(f => f.id === id ? { ...f, active: !f.active } : f));
    setMenuAberto(null);
  };

  const excluirFicha = async (id: string) => {
    await supabase.from("workout_plans").delete().eq("id", id);
    setFichas(prev => prev.filter(f => f.id !== id));
    setMenuAberto(null);
  };

  return (
    <div className="flex flex-col gap-6" onClick={() => setMenuAberto(null)}>
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-foreground">Fichas de treino</h1>
        <div className="flex items-center gap-4">
          {aba === "fichas" && (
            <label className="flex items-center gap-2 text-sm text-muted cursor-pointer">
              Exibir inativas
              <button
                onClick={() => setExibirInativas(!exibirInativas)}
                className={`relative w-11 h-6 rounded-full transition-colors ${exibirInativas ? "bg-primary" : "bg-border"}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${exibirInativas ? "translate-x-5" : ""}`} />
              </button>
            </label>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); abrirModal(); }}
            className="h-10 px-5 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors flex items-center gap-2"
          >
            + Novo
          </button>
        </div>
      </div>

      {/* Abas */}
      <div className="flex gap-1 border-b border-border">
        <button
          onClick={() => setAba("fichas")}
          className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${aba === "fichas" ? "border-primary text-primary" : "border-transparent text-muted hover:text-foreground"}`}
        >
          Fichas de alunos
          <span className="ml-2 px-1.5 py-0.5 rounded text-xs bg-surface-light text-muted">{fichas.filter(f => f.active).length}</span>
        </button>
        <button
          onClick={() => setAba("modelos")}
          className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${aba === "modelos" ? "border-primary text-primary" : "border-transparent text-muted hover:text-foreground"}`}
        >
          Modelos padrão
        </button>
      </div>

      {/* ── ABA: Fichas de alunos ── */}
      {aba === "fichas" && (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-light border-b border-border">
                  <th className="text-left px-6 py-3 text-muted font-semibold">Nome</th>
                  <th className="text-left px-6 py-3 text-muted font-semibold">Aluno</th>
                  <th className="text-left px-6 py-3 text-muted font-semibold">Status</th>
                  <th className="text-left px-6 py-3 text-muted font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {carregando ? (
                  <tr><td colSpan={4} className="px-6 py-16 text-center text-muted text-sm">Carregando...</td></tr>
                ) : fichasFiltradas.map((ficha) => (
                  <tr key={ficha.id} className="border-b border-border last:border-0 hover:bg-surface-light transition-colors">
                    <td className="px-6 py-4">
                      <Link href={`/admin/treinos/${ficha.id}`} className="text-primary font-medium hover:underline">{ficha.nome}</Link>
                    </td>
                    <td className="px-6 py-4">
                      <Link href={`/admin/alunos/${ficha.alunoId}`} className="text-primary hover:underline">{ficha.aluno}</Link>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${ficha.active ? "bg-green-500/10 text-green-500" : "bg-border text-muted"}`}>
                        {ficha.active ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="relative" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => setMenuAberto(menuAberto === ficha.id ? null : ficha.id)} className="text-muted hover:text-foreground transition-colors p-1 rounded hover:bg-surface-light">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" /></svg>
                        </button>
                        {menuAberto === ficha.id && (
                          <div className="absolute right-0 top-8 bg-surface border border-border rounded-xl shadow-xl z-10 py-1 min-w-[160px]">
                            <Link href={`/admin/treinos/${ficha.id}`} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-foreground hover:bg-surface-light transition-colors">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                              Editar ficha
                            </Link>
                            <button onClick={() => inativarFicha(ficha.id, ficha.active)} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-foreground hover:bg-surface-light transition-colors">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
                              {ficha.active ? "Inativar" : "Reativar"}
                            </button>
                            <div className="border-t border-border my-1" />
                            <button onClick={() => excluirFicha(ficha.id)} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 transition-colors">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>
                              Excluir
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!carregando && fichasFiltradas.length === 0 && (
                  <tr><td colSpan={4} className="px-6 py-16 text-center text-muted text-sm">
                    {fichas.length === 0 ? "Nenhuma ficha criada ainda" : "Nenhuma ficha ativa"}
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 border-t border-border">
            <span className="text-sm text-muted">{fichasFiltradas.length} ficha{fichasFiltradas.length !== 1 ? "s" : ""}</span>
          </div>
        </div>
      )}

      {/* ── ABA: Modelos ── */}
      {aba === "modelos" && (
        <div className="bg-surface border border-border rounded-xl p-8 flex flex-col items-center gap-3 text-center">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
            <rect x="2" y="3" width="20" height="18" rx="2" /><path d="M6.5 7h11M6.5 12h11M6.5 17h6" />
          </svg>
          <p className="text-sm font-medium text-foreground">Modelos padrão em breve</p>
          <p className="text-xs text-muted">Crie fichas para seus alunos pela aba "Fichas de alunos".</p>
        </div>
      )}

      {/* Modal nova ficha */}
      {modalNova && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setModalNova(false)}>
          <div className="bg-surface rounded-2xl w-full max-w-md shadow-2xl border border-border p-6 flex flex-col gap-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-foreground text-lg">Nova ficha de treino</h2>
              <button onClick={() => setModalNova(false)} className="text-muted hover:text-foreground transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-medium text-muted block mb-1.5">Nome da ficha *</label>
                <input
                  autoFocus
                  type="text"
                  value={nomeFicha}
                  onChange={(e) => setNomeFicha(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && criar()}
                  placeholder="Ex: Mesociclo 1 — Hipertrofia"
                  className="w-full h-10 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted block mb-1.5">Aluno *</label>
                <select
                  value={alunoId}
                  onChange={(e) => setAlunoId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                >
                  <option value="">Selecione o aluno</option>
                  {alunos.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button onClick={() => setModalNova(false)} className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:bg-surface-light transition-colors">
                Cancelar
              </button>
              <button
                onClick={criar}
                disabled={criando || !nomeFicha.trim() || !alunoId}
                className="flex-1 h-10 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {criando ? (
                  <>
                    <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                    </svg>
                    Criando...
                  </>
                ) : "Criar ficha"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
