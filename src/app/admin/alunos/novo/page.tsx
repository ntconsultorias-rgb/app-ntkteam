"use client";

import { useState } from "react";
import Link from "next/link";

export default function NovoAlunoPage() {
  const [form, setForm] = useState({
    nome: "",
    email: "",
    whatsapp: "",
    dataNascimento: "",
    genero: "",
    altura: "",
    peso: "",
    objetivo: "",
    nivelCondicionamento: "",
    observacoes: "",
    planoTreino: true,
    planoDieta: false,
    vigenciaInicio: "",
    vigenciaFim: "",
  });
  const [salvando, setSalvando] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  const set = (campo: string, valor: string | boolean) =>
    setForm((prev) => ({ ...prev, [campo]: valor }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalvando(true);
    // Futuramente: salvar no Supabase
    setTimeout(() => {
      setSalvando(false);
      setSucesso(true);
    }, 1000);
  };

  if (sucesso) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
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
          <button
            onClick={() => { setForm({ nome: "", email: "", whatsapp: "", dataNascimento: "", genero: "", altura: "", peso: "", objetivo: "", nivelCondicionamento: "", observacoes: "", planoTreino: true, planoDieta: false, vigenciaInicio: "", vigenciaFim: "" }); setSucesso(false); }}
            className="h-10 px-5 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors"
          >
            Cadastrar outro
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/admin/alunos" className="text-muted hover:text-foreground transition-colors">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Novo aluno</h1>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">

        {/* Dados pessoais */}
        <Section titulo="Dados pessoais">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Campo label="Nome completo *" required>
              <input
                type="text"
                value={form.nome}
                onChange={(e) => set("nome", e.target.value)}
                placeholder="Ex: Julia Miggiorini Crespo"
                required
                className={inputClass}
              />
            </Campo>

            <Campo label="E-mail *" required>
              <input
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="aluno@email.com"
                required
                className={inputClass}
              />
            </Campo>

            <Campo label="WhatsApp *" required>
              <input
                type="tel"
                value={form.whatsapp}
                onChange={(e) => set("whatsapp", e.target.value)}
                placeholder="+55 34 99999-9999"
                required
                className={inputClass}
              />
            </Campo>

            <Campo label="Data de nascimento">
              <input
                type="date"
                value={form.dataNascimento}
                onChange={(e) => set("dataNascimento", e.target.value)}
                className={inputClass}
              />
            </Campo>

            <Campo label="Gênero">
              <select
                value={form.genero}
                onChange={(e) => set("genero", e.target.value)}
                className={inputClass}
              >
                <option value="">Selecione</option>
                <option value="f">Feminino</option>
                <option value="m">Masculino</option>
              </select>
            </Campo>
          </div>
        </Section>

        {/* Dados físicos */}
        <Section titulo="Dados físicos">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Campo label="Altura (cm)">
              <input
                type="number"
                value={form.altura}
                onChange={(e) => set("altura", e.target.value)}
                placeholder="168"
                className={inputClass}
              />
            </Campo>

            <Campo label="Peso (kg)">
              <input
                type="number"
                value={form.peso}
                onChange={(e) => set("peso", e.target.value)}
                placeholder="65"
                className={inputClass}
              />
            </Campo>

            <Campo label="Objetivo" className="col-span-2">
              <select
                value={form.objetivo}
                onChange={(e) => set("objetivo", e.target.value)}
                className={inputClass}
              >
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
                {["Iniciante", "Intermediário", "Avançado"].map((nivel) => (
                  <button
                    key={nivel}
                    type="button"
                    onClick={() => set("nivelCondicionamento", nivel)}
                    className={`h-9 px-4 rounded-lg border text-sm font-medium transition-colors ${
                      form.nivelCondicionamento === nivel
                        ? "bg-primary border-primary text-white"
                        : "border-border text-muted hover:border-primary hover:text-primary"
                    }`}
                  >
                    {nivel}
                  </button>
                ))}
              </div>
            </Campo>
          </div>
        </Section>

        {/* Planos e vigência */}
        <Section titulo="Planos e vigência">
          <div className="flex flex-col gap-4">
            <div className="flex gap-4 flex-wrap">
              <label className="flex items-center gap-3 cursor-pointer">
                <button
                  type="button"
                  onClick={() => set("planoTreino", !form.planoTreino)}
                  className={`relative w-11 h-6 rounded-full transition-colors ${form.planoTreino ? "bg-primary" : "bg-border"}`}
                >
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.planoTreino ? "translate-x-5" : ""}`} />
                </button>
                <span className="text-sm text-foreground font-medium">Plano de treino</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <button
                  type="button"
                  onClick={() => set("planoDieta", !form.planoDieta)}
                  className={`relative w-11 h-6 rounded-full transition-colors ${form.planoDieta ? "bg-primary" : "bg-border"}`}
                >
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.planoDieta ? "translate-x-5" : ""}`} />
                </button>
                <span className="text-sm text-foreground font-medium">Plano de dieta</span>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Campo label="Início da vigência">
                <input
                  type="date"
                  value={form.vigenciaInicio}
                  onChange={(e) => set("vigenciaInicio", e.target.value)}
                  className={inputClass}
                />
              </Campo>
              <Campo label="Fim da vigência">
                <input
                  type="date"
                  value={form.vigenciaFim}
                  onChange={(e) => set("vigenciaFim", e.target.value)}
                  className={inputClass}
                />
              </Campo>
            </div>
          </div>
        </Section>

        {/* Observações */}
        <Section titulo="Observações">
          <textarea
            value={form.observacoes}
            onChange={(e) => set("observacoes", e.target.value)}
            placeholder="Lesões, restrições, histórico relevante..."
            rows={3}
            className="w-full px-3 py-2.5 rounded-lg border border-border bg-surface-light text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors resize-none"
          />
        </Section>

        {/* Botões */}
        <div className="flex items-center gap-3 pt-2">
          <Link
            href="/admin/alunos"
            className="h-11 px-6 rounded-lg border border-border text-sm text-muted hover:bg-surface-light transition-colors flex items-center"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={salvando}
            className="h-11 px-8 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors disabled:opacity-60 flex items-center gap-2"
          >
            {salvando ? (
              <>
                <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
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

const inputClass = "w-full h-10 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors";

function Section({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-4">
      <h2 className="text-sm font-bold text-foreground">{titulo}</h2>
      {children}
    </div>
  );
}

function Campo({ label, children, className, required }: { label: string; children: React.ReactNode; className?: string; required?: boolean }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <label className="text-xs font-medium text-muted">{label}{required && " *"}</label>
      {children}
    </div>
  );
}
