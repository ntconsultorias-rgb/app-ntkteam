"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Template = { id: string; nome: string; active: boolean; created_at: string };
type Aluno    = { id: string; nome: string };

export default function TreinosPredefinidos() {
  const router = useRouter();

  const [templates, setTemplates] = useState<Template[]>([]);
  const [alunos, setAlunos]       = useState<Aluno[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [menuAberto, setMenuAberto] = useState<string | null>(null);

  // Modal: novo template
  const [modalNovo, setModalNovo]   = useState(false);
  const [novoNome, setNovoNome]     = useState("");
  const [criando, setCriando]       = useState(false);

  // Modal: importar para aluno
  const [modalImportar, setModalImportar]   = useState(false);
  const [templateAlvo, setTemplateAlvo]     = useState<Template | null>(null);
  const [alunoSelecionado, setAlunoSelecionado] = useState("");
  const [importando, setImportando]         = useState(false);

  // Modal: confirmar exclusão
  const [confirmarExcluir, setConfirmarExcluir] = useState<Template | null>(null);

  useEffect(() => { carregar(); }, []);

  async function carregar() {
    setCarregando(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setCarregando(false); return; }

    const { data: trainer } = await supabase
      .from("trainers").select("id").eq("user_id", user.id).single();
    if (!trainer) { setCarregando(false); return; }

    const [{ data: plans }, { data: students }] = await Promise.all([
      supabase
        .from("workout_plans")
        .select("id, name, active, created_at")
        .eq("trainer_id", trainer.id)
        .is("student_id", null)
        .order("created_at", { ascending: false }),
      supabase
        .from("students")
        .select("id, name")
        .eq("trainer_id", trainer.id)
        .eq("active", true)
        .order("name"),
    ]);

    setTemplates((plans ?? []).map(p => ({ id: p.id, nome: p.name, active: p.active, created_at: p.created_at })));
    setAlunos((students ?? []).map(s => ({ id: s.id, nome: s.name })));
    setCarregando(false);
  }

  async function criarTemplate() {
    if (!novoNome.trim()) return;
    setCriando(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setCriando(false); return; }

    const { data: trainer } = await supabase
      .from("trainers").select("id").eq("user_id", user.id).single();
    if (!trainer) { setCriando(false); return; }

    const { data: novo, error } = await supabase
      .from("workout_plans")
      .insert({ trainer_id: trainer.id, student_id: null, name: novoNome.trim(), active: true })
      .select("id").single();

    setCriando(false);
    setModalNovo(false);
    setNovoNome("");

    if (error || !novo) { alert("Erro ao criar: " + error?.message); return; }
    router.push(`/admin/treinos/${novo.id}`);
  }

  async function importarParaAluno() {
    if (!templateAlvo || !alunoSelecionado) return;
    setImportando(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setImportando(false); return; }

    const { data: trainer } = await supabase
      .from("trainers").select("id").eq("user_id", user.id).single();
    if (!trainer) { setImportando(false); return; }

    // 1. Cria nova ficha para o aluno
    const { data: novaFicha, error: errFicha } = await supabase
      .from("workout_plans")
      .insert({ trainer_id: trainer.id, student_id: alunoSelecionado, name: templateAlvo.nome, active: true })
      .select("id").single();

    if (errFicha || !novaFicha) {
      alert("Erro ao criar ficha: " + errFicha?.message);
      setImportando(false);
      return;
    }

    // 2. Copia os dias do template
    const { data: dias, error: errDias } = await supabase
      .from("workout_days")
      .select("id, name, order_index")
      .eq("plan_id", templateAlvo.id)
      .order("order_index");

    console.log("[import] dias do template:", dias, "erro:", errDias);

    for (const dia of (dias ?? [])) {
      const { data: novoDia } = await supabase
        .from("workout_days")
        .insert({ plan_id: novaFicha.id, name: dia.name, order_index: dia.order_index })
        .select("id").single();

      if (!novoDia) continue;

      // 3. Copia os exercícios de cada dia
      const { data: exs, error: errExs } = await supabase
        .from("workout_day_exercises")
        .select("*")
        .eq("workout_day_id", dia.id)
        .order("order_index");

      console.log(`[import] dia "${dia.name}" exercícios:`, exs, "erro:", errExs);

      if (exs && exs.length > 0) {
        const { error: errInsert } = await supabase.from("workout_day_exercises").insert(
          exs.map(ex => ({
            workout_day_id: novoDia.id,
            exercise_name:  ex.exercise_name,
            muscle_group:   ex.muscle_group,
            warmup_sets:    ex.warmup_sets,
            prep_sets:      ex.prep_sets,
            work_sets:      ex.work_sets,
            reps_work:      ex.reps_work,
            reps_prep:      ex.reps_prep,
            rest_seconds:   ex.rest_seconds,
            technique:      ex.technique,
            notes:          ex.notes,
            youtube_url:    ex.youtube_url,
            order_index:    ex.order_index,
          }))
        );
        console.log(`[import] insert exercícios dia "${dia.name}":`, errInsert ?? "OK");
      }
    }

    setImportando(false);
    setModalImportar(false);
    setTemplateAlvo(null);
    setAlunoSelecionado("");

    router.push(`/admin/treinos/${novaFicha.id}`);
  }

  async function toggleAtivo(t: Template) {
    await supabase.from("workout_plans").update({ active: !t.active }).eq("id", t.id);
    setTemplates(prev => prev.map(x => x.id === t.id ? { ...x, active: !x.active } : x));
    setMenuAberto(null);
  }

  async function excluir(t: Template) {
    await supabase.from("workout_plans").delete().eq("id", t.id);
    setTemplates(prev => prev.filter(x => x.id !== t.id));
    setConfirmarExcluir(null);
  }

  function abrirImportar(t: Template) {
    setTemplateAlvo(t);
    setAlunoSelecionado("");
    setModalImportar(true);
    setMenuAberto(null);
  }

  function formatDate(iso: string) {
    const d = new Date(iso);
    return `${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")}/${d.getFullYear()}`;
  }

  return (
    <div className="flex flex-col gap-6" onClick={() => setMenuAberto(null)}>

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Treinos pré-definidos</h1>
          <p className="text-sm text-muted mt-0.5">Crie ciclos prontos e importe para qualquer aluno com um clique.</p>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); setNovoNome(""); setModalNovo(true); }}
          className="flex items-center gap-2 h-10 px-5 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Novo ciclo
        </button>
      </div>

      {/* Lista */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-light border-b border-border">
                <th className="text-left px-6 py-3 text-muted font-semibold">Nome</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Criado em</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Status</th>
                <th className="text-left px-6 py-3 text-muted font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {carregando ? (
                <tr><td colSpan={4} className="px-6 py-16 text-center text-muted text-sm">Carregando...</td></tr>
              ) : templates.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-16 text-center">
                    <p className="text-sm font-medium text-foreground mb-1">Nenhum ciclo criado ainda</p>
                    <p className="text-xs text-muted">Clique em "Novo ciclo" para criar seu primeiro template.</p>
                  </td>
                </tr>
              ) : templates.map(t => (
                <tr key={t.id} className={`border-b border-border last:border-0 hover:bg-surface-light transition-colors ${!t.active ? "opacity-50" : ""}`}>
                  <td className="px-6 py-4">
                    <Link href={`/admin/treinos/${t.id}`} className="text-primary font-medium hover:underline">
                      {t.nome}
                    </Link>
                    {!t.active && <span className="ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-muted/20 text-muted uppercase">Inativo</span>}
                  </td>
                  <td className="px-6 py-4 text-muted">{formatDate(t.created_at)}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${t.active ? "bg-green-500/10 text-green-500" : "bg-border text-muted"}`}>
                      {t.active ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                      {/* Importar */}
                      <button
                        onClick={() => abrirImportar(t)}
                        className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-primary/10 text-primary text-xs font-semibold hover:bg-primary/20 transition-colors border border-primary/20"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                          <line x1="12" y1="14" x2="12" y2="20"/><line x1="9" y1="17" x2="15" y2="17"/>
                        </svg>
                        Importar para aluno
                      </button>

                      {/* Menu 3 pontos */}
                      <div className="relative">
                        <button
                          onClick={() => setMenuAberto(menuAberto === t.id ? null : t.id)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface text-muted hover:text-foreground transition-colors"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>
                          </svg>
                        </button>
                        {menuAberto === t.id && (
                          <div className="absolute right-0 top-9 z-20 bg-surface border border-border rounded-xl shadow-xl py-1 min-w-44">
                            <Link href={`/admin/treinos/${t.id}`} className="flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-surface-light transition-colors">
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                              Editar ciclo
                            </Link>
                            <button onClick={() => toggleAtivo(t)} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-surface-light transition-colors">
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
                              {t.active ? "Inativar" : "Reativar"}
                            </button>
                            <div className="border-t border-border my-1"/>
                            <button onClick={() => { setConfirmarExcluir(t); setMenuAberto(null); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/></svg>
                              Excluir
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!carregando && (
          <div className="px-6 py-3 border-t border-border">
            <span className="text-xs text-muted">{templates.length} ciclo{templates.length !== 1 ? "s" : ""}</span>
          </div>
        )}
      </div>

      {/* ── Modal: Novo ciclo ── */}
      {modalNovo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setModalNovo(false)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"/>
          <div className="relative bg-surface border border-border rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="font-bold text-foreground">Novo ciclo pré-definido</h2>
              <button onClick={() => setModalNovo(false)} className="text-muted hover:text-foreground transition-colors">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="px-6 py-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted uppercase tracking-wide">Nome do ciclo *</label>
                <input
                  autoFocus
                  type="text"
                  value={novoNome}
                  onChange={e => setNovoNome(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && criarTemplate()}
                  placeholder="Ex: Mesociclo 1 — Hipertrofia Base"
                  className="h-10 px-3 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors"
                />
                <p className="text-xs text-muted">Após criar, você será direcionado para o editor de exercícios.</p>
              </div>
            </div>
            <div className="flex gap-3 px-6 pb-6">
              <button onClick={() => setModalNovo(false)} className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:bg-surface-light transition-colors">Cancelar</button>
              <button
                onClick={criarTemplate}
                disabled={criando || !novoNome.trim()}
                className="flex-1 h-10 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {criando ? (
                  <><svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Criando...</>
                ) : "Criar e editar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Importar para aluno ── */}
      {modalImportar && templateAlvo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setModalImportar(false)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"/>
          <div className="relative bg-surface border border-border rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="font-bold text-foreground">Importar para aluno</h2>
              <button onClick={() => setModalImportar(false)} className="text-muted hover:text-foreground transition-colors">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="px-6 py-5 flex flex-col gap-4">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/5 border border-primary/20 text-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary shrink-0">
                  <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z"/>
                </svg>
                <span className="text-foreground font-medium">{templateAlvo.nome}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted uppercase tracking-wide">Selecionar aluno *</label>
                <select
                  value={alunoSelecionado}
                  onChange={e => setAlunoSelecionado(e.target.value)}
                  className="h-10 px-3 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                >
                  <option value="">Escolha o aluno...</option>
                  {alunos.map(a => <option key={a.id} value={a.id}>{a.nome}</option>)}
                </select>
              </div>
              <p className="text-xs text-muted">Uma cópia completa do ciclo (todos os dias e exercícios) será criada para o aluno selecionado. O ciclo original não será alterado.</p>
            </div>
            <div className="flex gap-3 px-6 pb-6">
              <button onClick={() => setModalImportar(false)} className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:bg-surface-light transition-colors">Cancelar</button>
              <button
                onClick={importarParaAluno}
                disabled={importando || !alunoSelecionado}
                className="flex-1 h-10 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {importando ? (
                  <><svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Importando...</>
                ) : "Importar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Confirmar exclusão ── */}
      {confirmarExcluir && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setConfirmarExcluir(null)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"/>
          <div className="relative bg-surface border border-border rounded-2xl w-full max-w-sm shadow-2xl p-6 flex flex-col gap-4" onClick={e => e.stopPropagation()}>
            <h2 className="font-bold text-foreground">Excluir ciclo?</h2>
            <p className="text-sm text-muted">
              Você está prestes a excluir <span className="text-foreground font-semibold">{confirmarExcluir.nome}</span>. Os treinos já importados para alunos não serão afetados.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmarExcluir(null)} className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:bg-surface-light transition-colors">Cancelar</button>
              <button onClick={() => excluir(confirmarExcluir)} className="flex-1 h-10 rounded-lg bg-red-500 text-white text-sm font-bold hover:bg-red-600 transition-colors">Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
