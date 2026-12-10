"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

// ── Helpers ──────────────────────────────────────────────────────────────────
const PLANOS_CONTRATO = [
  { id: "mensal",     label: "Mensal",     meses: 1  },
  { id: "trimestral", label: "Trimestral", meses: 3  },
  { id: "semestral",  label: "Semestral",  meses: 6  },
  { id: "anual",      label: "Anual",      meses: 12 },
];

const VIGENCIAS_FICHA = [
  { id: "4s",  label: "4 semanas",  dias: 28 },
  { id: "6s",  label: "6 semanas",  dias: 42 },
  { id: "8s",  label: "8 semanas",  dias: 56 },
  { id: "12s", label: "3 meses",    dias: 90 },
];

function addDias(dataStr: string, dias: number): string {
  if (!dataStr) return "";
  const d = new Date(dataStr + "T00:00:00");
  d.setDate(d.getDate() + dias);
  return d.toISOString().split("T")[0];
}

function addMeses(dataStr: string, meses: number): string {
  if (!dataStr) return "";
  const d = new Date(dataStr + "T00:00:00");
  d.setMonth(d.getMonth() + meses);
  return d.toISOString().split("T")[0];
}

function formatDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

// ── Componente principal ─────────────────────────────────────────────────────
export default function NovoAlunoPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    // Dados pessoais
    nome: "", email: "", whatsapp: "", dataNascimento: "", genero: "",
    // Dados físicos
    altura: "", peso: "", objetivo: "", nivelCondicionamento: "",
    // Contrato
    tipoContrato: "",
    contratoInicio: "",
    contratoFim: "",
    avisoDias: "7",
    // Ficha de treino
    planoTreino: true,
    fichatreinoInicio: "",
    fichatreinoVigencia: "",
    fichatreinoFim: "",
    // Ficha de dieta
    planoDieta: false,
    fichadietaInicio: "",
    fichadietaVigencia: "",
    fichadietaFim: "",
    // Observações
    observacoes: "",
  });

  const [salvando, setSalvando] = useState(false);
  const [sucesso, setSucesso]   = useState(false);

  const set = (campo: string, valor: string | boolean) =>
    setForm(prev => ({ ...prev, [campo]: valor }));

  // Contrato: ao selecionar tipo, recalcula fim
  const selecionarContrato = (id: string) => {
    const p = PLANOS_CONTRATO.find(x => x.id === id);
    setForm(prev => ({
      ...prev,
      tipoContrato: id,
      contratoFim: p && prev.contratoInicio ? addMeses(prev.contratoInicio, p.meses) : prev.contratoFim,
    }));
  };

  const aoAlterarContratoInicio = (data: string) => {
    const p = PLANOS_CONTRATO.find(x => x.id === form.tipoContrato);
    setForm(prev => ({
      ...prev,
      contratoInicio: data,
      contratoFim: p && data ? addMeses(data, p.meses) : prev.contratoFim,
    }));
  };

  // Ficha treino: ao selecionar vigência, recalcula fim
  const selecionarVigenciaTreino = (id: string) => {
    const v = VIGENCIAS_FICHA.find(x => x.id === id);
    setForm(prev => ({
      ...prev,
      fichatreinoVigencia: id,
      fichatreinoFim: v && prev.fichatreinoInicio ? addDias(prev.fichatreinoInicio, v.dias) : prev.fichatreinoFim,
    }));
  };

  const aoAlterarTreinoInicio = (data: string) => {
    const v = VIGENCIAS_FICHA.find(x => x.id === form.fichatreinoVigencia);
    setForm(prev => ({
      ...prev,
      fichatreinoInicio: data,
      fichatreinoFim: v && data ? addDias(data, v.dias) : prev.fichatreinoFim,
    }));
  };

  // Ficha dieta
  const selecionarVigenciaDieta = (id: string) => {
    const v = VIGENCIAS_FICHA.find(x => x.id === id);
    setForm(prev => ({
      ...prev,
      fichadietaVigencia: id,
      fichadietaFim: v && prev.fichadietaInicio ? addDias(prev.fichadietaInicio, v.dias) : prev.fichadietaFim,
    }));
  };

  const aoAlterarDietaInicio = (data: string) => {
    const v = VIGENCIAS_FICHA.find(x => x.id === form.fichadietaVigencia);
    setForm(prev => ({
      ...prev,
      fichadietaInicio: data,
      fichadietaFim: v && data ? addDias(data, v.dias) : prev.fichadietaFim,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalvando(true);

    // Busca o trainer_id do usuário logado
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSalvando(false); return; }

    const { data: trainer } = await supabase
      .from("trainers")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (!trainer) { setSalvando(false); return; }

    const { data: aluno, error } = await supabase.from("students").insert({
      trainer_id:              trainer.id,
      name:                    form.nome,
      email:                   form.email || null,
      phone:                   form.whatsapp || null,
      data_nascimento:         form.dataNascimento || null,
      genero:                  form.genero || null,
      altura:                  form.altura ? parseFloat(form.altura) : null,
      peso:                    form.peso   ? parseFloat(form.peso)   : null,
      objetivo:                form.objetivo || null,
      nivel_condicionamento:   form.nivelCondicionamento || null,
      observacoes:             form.observacoes || null,
      contrato_tipo:           form.tipoContrato || null,
      contrato_inicio:         form.contratoInicio || null,
      contrato_fim:            form.contratoFim || null,
      contrato_aviso_dias:     parseInt(form.avisoDias) || 7,
      plano_treino:            form.planoTreino,
      treino_inicio:           form.fichatreinoInicio || null,
      treino_fim:              form.fichatreinoFim || null,
      treino_vigencia:         form.fichatreinoVigencia || null,
      plano_dieta:             form.planoDieta,
      dieta_inicio:            form.fichadietaInicio || null,
      dieta_fim:               form.fichadietaFim || null,
      dieta_vigencia:          form.fichadietaVigencia || null,
      active:                  true,
    }).select("id").single();

    setSalvando(false);

    if (error) {
      alert("Erro ao cadastrar aluno: " + error.message);
      return;
    }

    router.push(`/admin/alunos/${aluno.id}`);
  };

  const resetForm = () => {
    setForm({
      nome: "", email: "", whatsapp: "", dataNascimento: "", genero: "",
      altura: "", peso: "", objetivo: "", nivelCondicionamento: "",
      tipoContrato: "", contratoInicio: "", contratoFim: "", avisoDias: "7",
      planoTreino: true, fichatreinoInicio: "", fichatreinoVigencia: "", fichatreinoFim: "",
      planoDieta: false, fichadietaInicio: "", fichadietaVigencia: "", fichadietaFim: "",
      observacoes: "",
    });
    setSucesso(false);
  };

  // ── Tela de sucesso ─────────────────────────────────────────────────────────
  if (sucesso) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold text-foreground">Aluno cadastrado!</h2>
          <p className="text-muted text-sm mt-1">{form.nome} foi adicionado com sucesso.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/alunos" className="h-10 px-5 rounded-lg border border-border text-sm text-muted hover:bg-surface-light transition-colors flex items-center">
            Ver lista de alunos
          </Link>
          <button onClick={resetForm} className="h-10 px-5 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors">
            Cadastrar outro
          </button>
        </div>
      </div>
    );
  }

  // ── Formulário ──────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/admin/alunos" className="text-muted hover:text-foreground transition-colors">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Novo aluno</h1>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">

        {/* ── Dados pessoais ── */}
        <Section titulo="Dados pessoais">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Campo label="Nome completo *">
              <input type="text" value={form.nome} onChange={e => set("nome", e.target.value)} placeholder="Ex: Julia Miggiorini Crespo" required className={inputClass}/>
            </Campo>
            <Campo label="E-mail *">
              <input type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="aluno@email.com" required className={inputClass}/>
            </Campo>
            <Campo label="WhatsApp *">
              <input type="tel" value={form.whatsapp} onChange={e => set("whatsapp", e.target.value)} placeholder="+55 34 99999-9999" required className={inputClass}/>
            </Campo>
            <Campo label="Data de nascimento">
              <input type="date" value={form.dataNascimento} onChange={e => set("dataNascimento", e.target.value)} className={inputClass}/>
            </Campo>
            <Campo label="Gênero">
              <select value={form.genero} onChange={e => set("genero", e.target.value)} className={inputClass}>
                <option value="">Selecione</option>
                <option value="f">Feminino</option>
                <option value="m">Masculino</option>
              </select>
            </Campo>
          </div>
        </Section>

        {/* ── Dados físicos ── */}
        <Section titulo="Dados físicos">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Campo label="Altura (cm)">
              <input type="number" value={form.altura} onChange={e => set("altura", e.target.value)} placeholder="168" className={inputClass}/>
            </Campo>
            <Campo label="Peso (kg)">
              <input type="number" value={form.peso} onChange={e => set("peso", e.target.value)} placeholder="65" className={inputClass}/>
            </Campo>
            <Campo label="Objetivo" className="col-span-2">
              <select value={form.objetivo} onChange={e => set("objetivo", e.target.value)} className={inputClass}>
                <option value="">Selecione</option>
                <option value="hipertrofia">Hipertrofia</option>
                <option value="emagrecimento">Emagrecimento</option>
                <option value="condicionamento">Condicionamento</option>
                <option value="saude">Saúde e bem-estar</option>
                <option value="forca">Ganho de força</option>
                <option value="definicao">Definição muscular</option>
              </select>
            </Campo>
            <Campo label="Nível de condicionamento" className="col-span-2 md:col-span-4">
              <div className="flex gap-2 flex-wrap">
                {["Iniciante", "Intermediário", "Avançado"].map(nivel => (
                  <button key={nivel} type="button" onClick={() => set("nivelCondicionamento", nivel)}
                    className={`h-9 px-4 rounded-lg border text-sm font-medium transition-colors ${
                      form.nivelCondicionamento === nivel ? "bg-primary border-primary text-white" : "border-border text-muted hover:border-primary hover:text-primary"
                    }`}>
                    {nivel}
                  </button>
                ))}
              </div>
            </Campo>
          </div>
        </Section>

        {/* ── Contrato / Plano financeiro ── */}
        <Section titulo="Contrato">
          <p className="text-xs text-muted -mt-1">Plano de pagamento e vencimento da assinatura</p>
          <div className="flex flex-col gap-4">
            {/* Tipo */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PLANOS_CONTRATO.map(p => (
                <button key={p.id} type="button" onClick={() => selecionarContrato(p.id)}
                  className={`flex flex-col items-center py-3 px-2 rounded-xl border text-sm font-semibold transition-colors ${
                    form.tipoContrato === p.id ? "bg-primary border-primary text-white" : "border-border text-muted hover:border-primary hover:text-primary"
                  }`}>
                  <span>{p.label}</span>
                  <span className={`text-[10px] font-normal mt-0.5 ${form.tipoContrato === p.id ? "text-white/70" : "text-muted/60"}`}>
                    {p.meses} {p.meses === 1 ? "mês" : "meses"}
                  </span>
                </button>
              ))}
            </div>

            {/* Datas */}
            <div className="grid grid-cols-2 gap-4">
              <Campo label="Início do contrato">
                <input type="date" value={form.contratoInicio} onChange={e => aoAlterarContratoInicio(e.target.value)} className={inputClass}/>
              </Campo>
              <Campo label="Vencimento do contrato">
                <div className="relative">
                  <input type="date" value={form.contratoFim} onChange={e => set("contratoFim", e.target.value)} className={inputClass}/>
                  {form.tipoContrato && form.contratoFim && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-primary font-bold pointer-events-none">Auto</span>
                  )}
                </div>
              </Campo>
            </div>

            {/* Aviso de renovação */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-muted">Aviso de renovação — notificar o aluno</span>
              <div className="flex items-center gap-2 flex-wrap">
                {["3", "7", "14", "30"].map(d => (
                  <button key={d} type="button" onClick={() => set("avisoDias", d)}
                    className={`h-8 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                      form.avisoDias === d ? "bg-primary border-primary text-white" : "border-border text-muted hover:border-primary hover:text-primary"
                    }`}>
                    {d} dias antes
                  </button>
                ))}
              </div>
            </div>

            {/* Resumo contrato */}
            {form.tipoContrato && form.contratoInicio && form.contratoFim && (
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/5 border border-primary/20 text-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary shrink-0">
                  <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                <span className="text-foreground">
                  Plano <strong>{PLANOS_CONTRATO.find(p => p.id === form.tipoContrato)?.label}</strong> · {formatDate(form.contratoInicio)} até {formatDate(form.contratoFim)} · aviso {form.avisoDias} dias antes
                </span>
              </div>
            )}
          </div>
        </Section>

        {/* ── Ficha de Treino ── */}
        <Section titulo="Ficha de treino">
          <p className="text-xs text-muted -mt-1">Período de validade da prescrição de treino — independente do contrato</p>
          <div className="flex flex-col gap-4">
            <label className="flex items-center gap-3 cursor-pointer w-fit">
              <button type="button" onClick={() => set("planoTreino", !form.planoTreino)}
                className={`relative w-11 h-6 rounded-full transition-colors ${form.planoTreino ? "bg-primary" : "bg-border"}`}>
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.planoTreino ? "translate-x-5" : ""}`}/>
              </button>
              <span className="text-sm text-foreground font-medium">Incluir ficha de treino</span>
            </label>

            {form.planoTreino && (
              <>
                {/* Vigência da ficha */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-muted">Duração da ficha</span>
                  <div className="flex gap-2 flex-wrap">
                    {VIGENCIAS_FICHA.map(v => (
                      <button key={v.id} type="button" onClick={() => selecionarVigenciaTreino(v.id)}
                        className={`h-8 px-4 rounded-lg border text-xs font-semibold transition-colors ${
                          form.fichatreinoVigencia === v.id ? "bg-primary border-primary text-white" : "border-border text-muted hover:border-primary hover:text-primary"
                        }`}>
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Campo label="Início da ficha">
                    <input type="date" value={form.fichatreinoInicio} onChange={e => aoAlterarTreinoInicio(e.target.value)} className={inputClass}/>
                  </Campo>
                  <Campo label="Próxima atualização">
                    <div className="relative">
                      <input type="date" value={form.fichatreinoFim} onChange={e => set("fichatreinoFim", e.target.value)} className={inputClass}/>
                      {form.fichatreinoVigencia && form.fichatreinoFim && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-primary font-bold pointer-events-none">Auto</span>
                      )}
                    </div>
                  </Campo>
                </div>

                {form.fichatreinoInicio && form.fichatreinoFim && (
                  <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-500/5 border border-blue-500/20 text-sm">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                      <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z"/>
                    </svg>
                    <span className="text-foreground">
                      Ficha válida de <strong>{formatDate(form.fichatreinoInicio)}</strong> até <strong>{formatDate(form.fichatreinoFim)}</strong> — atualizar em {VIGENCIAS_FICHA.find(v => v.id === form.fichatreinoVigencia)?.label ?? "data manual"}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </Section>

        {/* ── Ficha de Dieta ── */}
        <Section titulo="Ficha de dieta">
          <p className="text-xs text-muted -mt-1">Período de validade da prescrição alimentar — independente do contrato</p>
          <div className="flex flex-col gap-4">
            <label className="flex items-center gap-3 cursor-pointer w-fit">
              <button type="button" onClick={() => set("planoDieta", !form.planoDieta)}
                className={`relative w-11 h-6 rounded-full transition-colors ${form.planoDieta ? "bg-primary" : "bg-border"}`}>
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.planoDieta ? "translate-x-5" : ""}`}/>
              </button>
              <span className="text-sm text-foreground font-medium">Incluir ficha de dieta</span>
            </label>

            {form.planoDieta && (
              <>
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-muted">Duração da ficha</span>
                  <div className="flex gap-2 flex-wrap">
                    {VIGENCIAS_FICHA.map(v => (
                      <button key={v.id} type="button" onClick={() => selecionarVigenciaDieta(v.id)}
                        className={`h-8 px-4 rounded-lg border text-xs font-semibold transition-colors ${
                          form.fichadietaVigencia === v.id ? "bg-primary border-primary text-white" : "border-border text-muted hover:border-primary hover:text-primary"
                        }`}>
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Campo label="Início da ficha">
                    <input type="date" value={form.fichadietaInicio} onChange={e => aoAlterarDietaInicio(e.target.value)} className={inputClass}/>
                  </Campo>
                  <Campo label="Próxima atualização">
                    <div className="relative">
                      <input type="date" value={form.fichadietaFim} onChange={e => set("fichadietaFim", e.target.value)} className={inputClass}/>
                      {form.fichadietaVigencia && form.fichadietaFim && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-primary font-bold pointer-events-none">Auto</span>
                      )}
                    </div>
                  </Campo>
                </div>

                {form.fichadietaInicio && form.fichadietaFim && (
                  <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-green-500/5 border border-green-500/20 text-sm">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    </svg>
                    <span className="text-foreground">
                      Dieta válida de <strong>{formatDate(form.fichadietaInicio)}</strong> até <strong>{formatDate(form.fichadietaFim)}</strong>
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </Section>

        {/* ── Observações ── */}
        <Section titulo="Observações">
          <textarea value={form.observacoes} onChange={e => set("observacoes", e.target.value)}
            placeholder="Lesões, restrições, histórico relevante..." rows={3}
            className="w-full px-3 py-2.5 rounded-lg border border-border bg-surface-light text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors resize-none"/>
        </Section>

        {/* ── Botões ── */}
        <div className="flex items-center gap-3 pt-2">
          <Link href="/admin/alunos" className="h-11 px-6 rounded-lg border border-border text-sm text-muted hover:bg-surface-light transition-colors flex items-center">
            Cancelar
          </Link>
          <button type="submit" disabled={salvando}
            className="h-11 px-8 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors disabled:opacity-60 flex items-center gap-2">
            {salvando ? (
              <>
                <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                </svg>
                Salvando...
              </>
            ) : "Cadastrar aluno"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ── Helpers de UI ─────────────────────────────────────────────────────────────
const inputClass = "w-full h-10 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors";

function Section({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-4">
      <h2 className="text-sm font-bold text-foreground uppercase tracking-wide">{titulo}</h2>
      {children}
    </div>
  );
}

function Campo({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <label className="text-xs font-medium text-muted">{label}</label>
      {children}
    </div>
  );
}
