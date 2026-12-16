"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Topbar() {
  const router = useRouter();
  const [nome, setNome] = useState("Usuário");
  const [inicial, setInicial] = useState("U");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const email = data.user?.email ?? "";
      const displayName = data.user?.user_metadata?.full_name ?? email.split("@")[0] ?? "Usuário";
      setNome(displayName);
      setInicial(displayName.charAt(0).toUpperCase());
    });
  }, []);

  const sair = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <header className="h-16 bg-surface border-b border-border flex items-center justify-end px-8 shrink-0 gap-4">
      {/* Notificações */}
      <Link
        href="/admin/notificacoes"
        className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-surface-light transition-colors text-muted hover:text-foreground"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
      </Link>

      <div className="w-px h-6 bg-border" />

      {/* Usuário */}
      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-sm font-semibold text-foreground leading-none">{nome}</p>
          <button
            onClick={sair}
            className="text-xs text-muted mt-0.5 hover:text-primary transition-colors"
          >
            Sair
          </button>
        </div>
        <Link
          href="/admin/perfil"
          className="w-9 h-9 rounded-full bg-primary flex items-center justify-center hover:opacity-80 transition-opacity"
        >
          <span className="text-sm font-bold text-white">{inicial}</span>
        </Link>
      </div>
    </header>
  );
}
