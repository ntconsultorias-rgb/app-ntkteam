"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

type NavChild = { label: string; href: string };
type NavItem =
  | { label: string; href: string;  icon: React.FC<{ active: boolean }>; children?: never }
  | { label: string; href?: never;  icon: React.FC<{ active: boolean }>; children: NavChild[] };

const navItems: NavItem[] = [
  { label: "Início",         href: "/admin",                   icon: DashboardIcon },
  {
    label: "Alunos",
    icon: AlunosIcon,
    children: [
      { label: "Lista de alunos",   href: "/admin/alunos" },
      { label: "Cadastrar aluno",   href: "/admin/alunos/novo" },
    ],
  },
  {
    label: "Treino",
    icon: TreinoIcon,
    children: [
      { label: "Fichas de treino",        href: "/admin/treinos" },
      { label: "Treinos pré-definidos",   href: "/admin/treinos/predefinidos" },
      { label: "Banco de exercícios",     href: "/admin/exercicios" },
    ],
  },
  {
    label: "Dieta",
    icon: DietaIcon,
    children: [
      { label: "Fichas de dieta",   href: "/admin/dietas" },
      { label: "Alimentos",         href: "/admin/alimentos" },
    ],
  },
  { label: "Notificações",   href: "/admin/notificacoes",      icon: NotifIcon },
  { label: "Configurações",  href: "/admin/configuracoes",     icon: ConfigIcon },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router   = useRouter();

  const sair = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  // seções expandidas por padrão se a rota atual está dentro delas
  const defaultOpen = navItems.reduce<Record<string, boolean>>((acc, item) => {
    if (item.children) {
      acc[item.label] = item.children.some((c) => pathname.startsWith(c.href));
    }
    return acc;
  }, {});

  const [open, setOpen] = useState<Record<string, boolean>>(defaultOpen);

  const toggle = (label: string) =>
    setOpen((prev) => ({ ...prev, [label]: !prev[label] }));

  return (
    <aside className="w-64 bg-sidebar-bg flex flex-col shrink-0 min-h-screen">
      {/* Logo */}
      <Link href="/admin" className="h-16 flex items-center px-5 border-b border-white/10 hover:opacity-80 transition-opacity">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <span className="text-lg font-bold text-white">N</span>
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-[10px] text-sidebar-text/60 font-medium uppercase tracking-widest">Team</span>
            <span className="text-xl font-bold text-white uppercase tracking-tight">NTK</span>
          </div>
        </div>
      </Link>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5">
        {navItems.map((item) => {
          // ── Item simples (sem filhos) ──
          if (!item.children) {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary text-white"
                    : "text-sidebar-text hover:bg-sidebar-hover hover:text-white"
                }`}
              >
                <item.icon active={active} />
                {item.label}
              </Link>
            );
          }

          // ── Item expansível (com filhos) ──
          const anyActive = item.children.some((c) => pathname.startsWith(c.href));
          const isOpen    = open[item.label] ?? false;

          return (
            <div key={item.label}>
              {/* Botão pai */}
              <button
                onClick={() => toggle(item.label)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  anyActive && !isOpen
                    ? "bg-primary/10 text-primary"
                    : "text-sidebar-text hover:bg-sidebar-hover hover:text-white"
                }`}
              >
                <item.icon active={anyActive} />
                <span className="flex-1 text-left">{item.label}</span>
                {/* Chevron */}
                <svg
                  width="14" height="14" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.5"
                  strokeLinecap="round" strokeLinejoin="round"
                  className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                >
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>

              {/* Sub-itens */}
              {isOpen && (
                <div className="mt-0.5 ml-4 pl-3 border-l border-white/10 flex flex-col gap-0.5">
                  {item.children.map((child) => {
                    const childActive = pathname === child.href || pathname.startsWith(child.href + "/");
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                          childActive
                            ? "bg-primary text-white font-semibold"
                            : "text-sidebar-text/70 hover:bg-sidebar-hover hover:text-white"
                        }`}
                      >
                        {child.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Usuário */}
      <div className="p-3 border-t border-white/10 flex flex-col gap-1">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-sidebar-hover transition-colors cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-white">B</span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">Benedito Luiz</p>
            <p className="text-xs text-sidebar-text/60">Personal Trainer</p>
          </div>
        </div>
        <button
          onClick={sair}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-sidebar-text/60 hover:bg-sidebar-hover hover:text-white transition-colors"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Sair
        </button>
      </div>
    </aside>
  );
}

function DashboardIcon({ active }: { active: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={active ? "text-white" : "text-sidebar-text/60"}>
      <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
    </svg>
  );
}
function AlunosIcon({ active }: { active: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={active ? "text-white" : "text-sidebar-text/60"}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
function TreinoIcon({ active }: { active: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={active ? "text-white" : "text-sidebar-text/60"}>
      <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z" />
    </svg>
  );
}
function DietaIcon({ active }: { active: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={active ? "text-white" : "text-sidebar-text/60"}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
function NotifIcon({ active }: { active: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={active ? "text-white" : "text-sidebar-text/60"}>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}
function ConfigIcon({ active }: { active: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={active ? "text-white" : "text-sidebar-text/60"}>
      <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}
