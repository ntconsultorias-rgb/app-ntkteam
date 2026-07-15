"use client";

import { useState } from "react";
import Link from "next/link";

export default function LoginAluno() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCarregando(true);
    // Futuramente: autenticação via Supabase
    setTimeout(() => {
      window.location.href = "/";
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col items-center justify-center px-6">
      {/* Logo */}
      <div className="flex flex-col items-center gap-3 mb-10">
        <div className="w-16 h-16 rounded-2xl bg-orange-500 flex items-center justify-center">
          <span className="text-2xl font-bold text-white">N</span>
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white uppercase tracking-wide">
            Team <span className="text-orange-500">NTK</span>
          </h1>
          <p className="text-white/40 text-sm mt-0.5">Área do aluno</p>
        </div>
      </div>

      {/* Formulário */}
      <form onSubmit={handleLogin} className="w-full max-w-sm flex flex-col gap-4">
        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label className="text-white/60 text-sm">E-mail</label>
          <div className="relative">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />
            </svg>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
              className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#1a1a1a] border border-white/10 text-white placeholder:text-white/20 text-sm focus:outline-none focus:border-orange-500 transition-colors"
            />
          </div>
        </div>

        {/* Senha */}
        <div className="flex flex-col gap-1.5">
          <label className="text-white/60 text-sm">Senha</label>
          <div className="relative">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <input
              type={mostrarSenha ? "text" : "password"}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full h-12 pl-10 pr-12 rounded-xl bg-[#1a1a1a] border border-white/10 text-white placeholder:text-white/20 text-sm focus:outline-none focus:border-orange-500 transition-colors"
            />
            <button
              type="button"
              onClick={() => setMostrarSenha(!mostrarSenha)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
            >
              {mostrarSenha ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Botão entrar */}
        <button
          type="submit"
          disabled={carregando}
          className="w-full h-12 rounded-xl bg-orange-500 text-white font-bold text-base uppercase tracking-wide hover:bg-orange-600 active:scale-95 transition-all disabled:opacity-60 mt-2"
        >
          {carregando ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
              Entrando...
            </span>
          ) : "Entrar"}
        </button>

        {/* Esqueci senha */}
        <button type="button" className="text-white/30 text-sm text-center hover:text-white/60 transition-colors">
          Esqueci minha senha
        </button>
      </form>

      {/* Rodapé */}
      <p className="text-white/20 text-xs mt-12 text-center">
        Acesso exclusivo para alunos cadastrados.<br />
        Fale com seu personal trainer.
      </p>
    </div>
  );
}
