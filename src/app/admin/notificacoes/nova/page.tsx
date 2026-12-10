"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const alunos = [
  { id: 1, nome: "Glenda Oliveira Silva",   email: "glendaoliveira2401@gmail.com" },
  { id: 2, nome: "Julia Miggiorini Crespo", email: "crespojulia913@gmail.com" },
  { id: 3, nome: "Piter Moreira Violim",    email: "pitermoreiraviolim@gmail.com" },
  { id: 4, nome: "Marcos Antônio Pereira",  email: "marcosap@gmail.com" },
  { id: 5, nome: "Fernanda Souza Lima",     email: "fernanda.sl@hotmail.com" },
  { id: 6, nome: "Lucas Henrique Costa",    email: "lucash@gmail.com" },
  { id: 7, nome: "Tatiana Rezende Alves",   email: "tati.rezende@gmail.com" },
  { id: 8, nome: "Amanda Ferreira Gomes",   email: "amandafg@gmail.com" },
];

type QuandoEnviar = "agora" | "unico" | "recorrente";

export default function NovNotificacaoPage() {
  const router = useRouter();

  const [titulo, setTitulo]       = useState("");
  const [descricao, setDescricao] = useState("");
  const [quando, setQuando]       = useState<QuandoEnviar>("agora");
  const [dataAgendada, setDataAg] = useState("");
  const [horaAgendada, setHoraAg] = useState("08:00");

  // Destinatários
  const [destinatario, setDestinatario] = useState<"todos" | "individual">("todos");
  const [alunoSelecionado, setAluno]    = useState<number | null>(null);
  const [dropdownOpen, setDropdown]     = useState(false);

  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado]   = useState(false);

  const alunoAtual = alunos.find(a => a.id === alunoSelecionado);

  const podeSalvar =
    titulo.trim().length > 0 &&
    descricao.trim().length > 0 &&
    (destinatario === "todos" || alunoSelecionado !== null) &&
    (quando === "agora" || dataAgendada !== "");

  const enviar = () => {
    if (!podeSalvar) return;
    setEnviando(true);
    setTimeout(() => {
      setEnviando(false);
      setEnviado(true);
      setTimeout(() => router.push("/admin/notificacoes"), 1200);
    }, 1500);
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/notificacoes"
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-border text-muted hover:text-foreground hover:bg-surface-light transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </Link>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-foreground">Cadastro de notificação</h1>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
      </div>

      {/* Formulário */}
      <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-6">

        {/* Título */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-primary">* Título</label>
            <span className="text-xs text-muted">{titulo.length} / 30</span>
          </div>
          <input
            type="text"
            maxLength={30}
            value={titulo}
            onChange={e => setTitulo(e.target.value)}
            placeholder="Digite o título da notificação"
            className="h-11 px-4 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors"
          />
        </div>

        {/* Descrição */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-primary">* Descrição</label>
            <span className="text-xs text-muted">{descricao.length} / 150</span>
          </div>
          <textarea
            maxLength={150}
            value={descricao}
            onChange={e => setDescricao(e.target.value)}
            placeholder="Digite a descrição da notificação"
            rows={4}
            className="px-4 py-3 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors resize-none"
          />
        </div>

        {/* Destinatários */}
        <div className="flex flex-col gap-3">
          <label className="text-sm font-semibold text-primary">* Destinatários</label>

          {/* Toggle Todos / Aluno específico */}
          <div className="flex gap-2 p-1 bg-background border border-border rounded-xl w-fit">
            <button
              onClick={() => { setDestinatario("todos"); setAluno(null); }}
              className={`px-4 h-8 rounded-lg text-sm font-medium transition-colors ${
                destinatario === "todos"
                  ? "bg-primary text-white"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <span className="flex items-center gap-2">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
                Todos os alunos
              </span>
            </button>
            <button
              onClick={() => setDestinatario("individual")}
              className={`px-4 h-8 rounded-lg text-sm font-medium transition-colors ${
                destinatario === "individual"
                  ? "bg-primary text-white"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <span className="flex items-center gap-2">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
                Aluno específico
              </span>
            </button>
          </div>

          {/* Seletor de aluno */}
          {destinatario === "individual" && (
            <div className="relative">
              <button
                onClick={() => setDropdown(v => !v)}
                className="w-full flex items-center justify-between h-11 px-4 rounded-lg bg-background border border-border text-sm transition-colors hover:border-primary focus:outline-none"
              >
                {alunoAtual ? (
                  <span className="flex items-center gap-2 text-foreground">
                    <span className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-[10px] font-bold text-white">
                      {alunoAtual.nome.charAt(0)}
                    </span>
                    {alunoAtual.nome}
                  </span>
                ) : (
                  <span className="text-muted">Selecione um aluno...</span>
                )}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={`text-muted transition-transform ${dropdownOpen ? "rotate-180" : ""}`}>
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>

              {dropdownOpen && (
                <div className="absolute top-12 left-0 right-0 z-20 bg-surface border border-border rounded-xl shadow-2xl py-1 max-h-56 overflow-y-auto">
                  {alunos.map(a => (
                    <button
                      key={a.id}
                      onClick={() => { setAluno(a.id); setDropdown(false); }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors hover:bg-surface-light ${
                        alunoSelecionado === a.id ? "bg-primary/10 text-primary" : "text-foreground"
                      }`}
                    >
                      <span className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                        {a.nome.charAt(0)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium truncate">{a.nome}</p>
                        <p className="text-xs text-muted truncate">{a.email}</p>
                      </div>
                      {alunoSelecionado === a.id && (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="ml-auto shrink-0 text-primary">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Preview destinatários */}
          {destinatario === "todos" && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-green-500/5 border border-green-500/20 text-sm text-green-400">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              A notificação será enviada para todos os <strong>8 alunos ativos</strong>
            </div>
          )}
        </div>

        {/* Quando enviar */}
        <div className="flex flex-col gap-3">
          <label className="text-sm font-semibold text-foreground">Quando enviar</label>
          <div className="flex flex-col gap-2">
            {[
              { value: "agora",      label: "Enviar agora" },
              { value: "unico",      label: "Agendar disparo único" },
              { value: "recorrente", label: "Agendar disparos recorrentes" },
            ].map(op => (
              <label key={op.value} className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                  quando === op.value ? "border-primary" : "border-border group-hover:border-muted"
                }`}>
                  {quando === op.value && <div className="w-2.5 h-2.5 rounded-full bg-primary"/>}
                </div>
                <input
                  type="radio"
                  name="quando"
                  value={op.value}
                  checked={quando === op.value}
                  onChange={() => setQuando(op.value as QuandoEnviar)}
                  className="sr-only"
                />
                <span className="text-sm text-foreground">{op.label}</span>
              </label>
            ))}
          </div>

          {/* Campos de agendamento */}
          {(quando === "unico" || quando === "recorrente") && (
            <div className="flex gap-3 mt-1 pl-8">
              <div className="flex flex-col gap-1.5 flex-1">
                <label className="text-xs text-muted">Data</label>
                <input
                  type="date"
                  value={dataAgendada}
                  onChange={e => setDataAg(e.target.value)}
                  className="h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-muted">Hora</label>
                <input
                  type="time"
                  value={horaAgendada}
                  onChange={e => setHoraAg(e.target.value)}
                  className="h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              {quando === "recorrente" && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-muted">Repetir</label>
                  <select className="h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground focus:outline-none focus:border-primary transition-colors">
                    <option>Diariamente</option>
                    <option>Semanalmente</option>
                    <option>Mensalmente</option>
                  </select>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Botão enviar */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/notificacoes"
          className="px-6 h-11 rounded-lg border border-border text-sm text-muted hover:text-foreground hover:bg-surface-light transition-colors flex items-center"
        >
          Cancelar
        </Link>
        <button
          onClick={enviar}
          disabled={!podeSalvar || enviando || enviado}
          className="flex items-center gap-2 px-6 h-11 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-all disabled:opacity-50"
        >
          {enviado ? (
            <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Enviado!
            </>
          ) : enviando ? (
            <>
              <svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
              Enviando...
            </>
          ) : (
            <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
              {quando === "agora" ? "Criar e enviar notificação" : "Criar e agendar notificação"}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
