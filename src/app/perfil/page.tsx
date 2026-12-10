"use client";

import { useState } from "react";
import Link from "next/link";
import MuscleMap from "@/components/MuscleMap";

const usuario = {
  nome: "Julia Miggiorini",
  iniciais: "JM",
  genero: "f" as "m" | "f",
  nivel: "Intermediário",
  objetivo: "Hipertrofia",
  totalTreinos: 24,
  streak: 5,
  semanasAtivas: 11,
};

// Últimas 12 semanas de treino (horas por semana)
const dadosSemanas = [
  { label: "S1",  horas: 0,   volume: 0,    reps: 0    },
  { label: "S2",  horas: 2.5, volume: 4200, reps: 280  },
  { label: "S3",  horas: 1,   volume: 1800, reps: 120  },
  { label: "S4",  horas: 0,   volume: 0,    reps: 0    },
  { label: "S5",  horas: 4,   volume: 6800, reps: 420  },
  { label: "S6",  horas: 3.5, volume: 5800, reps: 380  },
  { label: "S7",  horas: 5,   volume: 8200, reps: 520  },
  { label: "S8",  horas: 3,   volume: 5000, reps: 340  },
  { label: "S9",  horas: 4,   volume: 6500, reps: 410  },
  { label: "S10", horas: 2,   volume: 3400, reps: 220  },
  { label: "S11", horas: 5,   volume: 8000, reps: 510  },
  { label: "S12", horas: 1,   volume: 1600, reps: 105  },
];

const historico = [
  { data: "Hoje",   treino: "LOWER A — Posterior e Glúteo",  duracao: "52min", exercicios: 6, grupos: ["Posterior de coxa", "Glúteo máximo", "Glúteo médio", "Panturrilha"] },
  { data: "Ontem",  treino: "UPPER A — Costas e Ombros",     duracao: "48min", exercicios: 5, grupos: ["Latíssimo", "Upper back", "Deltóide"] },
  { data: "Quinta", treino: "LOWER B — Quads e Glúteo",      duracao: "55min", exercicios: 7, grupos: ["Quadríceps", "Glúteo máximo", "Posterior de coxa", "Panturrilha"] },
  { data: "Terça",  treino: "UPPER B — Costas e Braços",     duracao: "50min", exercicios: 6, grupos: ["Latíssimo", "Bíceps", "Tríceps"] },
  { data: "Dom",    treino: "LOWER A — Posterior e Glúteo",  duracao: "49min", exercicios: 6, grupos: ["Posterior de coxa", "Glúteo máximo", "Glúteo médio"] },
];

// Todos os grupos trabalhados na semana atual (para o mapa muscular)
const gruposSemanais = Array.from(new Set(historico.slice(0, 3).flatMap(h => h.grupos)));

type Metrica = "horas" | "volume" | "reps";

const metricaLabel: Record<Metrica, string> = {
  horas:  "Duração",
  volume: "Volume",
  reps:   "Repetições",
};

const metricaSufixo: Record<Metrica, string> = {
  horas:  "h",
  volume: "kg",
  reps:   "rep",
};

function formatVal(val: number, metrica: Metrica) {
  if (metrica === "horas") return val === 0 ? "0" : val % 1 === 0 ? `${val}` : `${val}`;
  if (metrica === "volume") return val >= 1000 ? `${(val / 1000).toFixed(1)}k` : `${val}`;
  return `${val}`;
}

export default function PerfilPage() {
  const [metrica, setMetrica] = useState<Metrica>("horas");

  const valores = dadosSemanas.map(s => s[metrica]);
  const maxVal  = Math.max(...valores, 1);
  const totalSemana = valores[valores.length - 1];

  // Bar chart SVG
  const CHART_W = 260;
  const CHART_H = 64;
  const barW    = 14;
  const gap     = (CHART_W - barW * 12) / 13;

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white pb-24">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-12 pb-4">
        <Link href="/" className="text-[#f97316] text-sm font-medium">← Início</Link>
        <span className="text-sm font-semibold text-white/60">perfil</span>
        <button className="text-white/50 hover:text-white transition-colors">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
        </button>
      </div>

      {/* Avatar + nome + stats */}
      <div className="px-5 py-4">
        <div className="flex items-center gap-5">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full bg-[#f97316] flex items-center justify-center shrink-0 text-2xl font-bold text-white shadow-lg shadow-orange-500/20">
            {usuario.iniciais}
          </div>

          {/* Nome + badges */}
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-white truncate">{usuario.nome}</h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-[#f97316]/20 text-[#f97316]">{usuario.nivel}</span>
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-white/10 text-white/60">{usuario.objetivo}</span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6 text-center">
          {[
            { valor: usuario.totalTreinos, label: "Treinos" },
            { valor: `${usuario.streak}🔥`, label: "Streak (dias)" },
            { valor: usuario.semanasAtivas, label: "Semanas ativas" },
          ].map(({ valor, label }) => (
            <div key={label} className="bg-[#1a1a1a] rounded-xl py-3 px-2">
              <p className="text-xl font-bold text-white">{valor}</p>
              <p className="text-[10px] text-white/40 mt-0.5 leading-tight">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Gráfico de evolução */}
      <div className="mx-5 mt-2 bg-[#141414] rounded-2xl p-5 border border-white/5">
        {/* Header do gráfico */}
        <div className="flex items-center justify-between mb-1">
          <div>
            <span className="text-white font-bold text-base">
              {formatVal(totalSemana, metrica)}
              <span className="text-white/40 text-sm font-normal ml-1">{metricaSufixo[metrica]}</span>
            </span>
            <span className="text-white/40 text-xs ml-2">essa semana</span>
          </div>
          <span className="text-[#f97316] text-xs font-medium">Últimas 12 semanas</span>
        </div>

        {/* Barras SVG */}
        <svg viewBox={`0 0 ${CHART_W} ${CHART_H + 20}`} className="w-full mt-3">
          {/* Linhas de referência */}
          {[0, 0.5, 1].map((pct) => (
            <line
              key={pct}
              x1={0} y1={CHART_H * (1 - pct)}
              x2={CHART_W} y2={CHART_H * (1 - pct)}
              stroke="#2a2a2a" strokeWidth="0.5"
            />
          ))}
          {/* Barras */}
          {valores.map((v, i) => {
            const x    = gap + i * (barW + gap);
            const pct  = maxVal > 0 ? v / maxVal : 0;
            const h    = pct * CHART_H;
            const y    = CHART_H - h;
            const isLast = i === valores.length - 1;
            return (
              <g key={i}>
                <rect
                  x={x} y={y} width={barW} height={Math.max(h, 1)}
                  rx="3"
                  fill={isLast ? "#f97316" : v > 0 ? "#f97316" : "#1e1e1e"}
                  opacity={isLast ? 1 : v > 0 ? 0.35 : 0.15}
                />
              </g>
            );
          })}
          {/* Labels x */}
          {["Ago", "Set", "Out", "Nov", "Dez", "Jan"].map((label, i) => {
            const idx = i * 2;
            const x   = gap + idx * (barW + gap) + barW / 2;
            return (
              <text key={label} x={x} y={CHART_H + 14} textAnchor="middle" fontSize="6.5" fill="#555" fontFamily="sans-serif">
                {label}
              </text>
            );
          })}
        </svg>

        {/* Toggle métrica */}
        <div className="flex gap-2 mt-3">
          {(["horas", "volume", "reps"] as Metrica[]).map((m) => (
            <button
              key={m}
              onClick={() => setMetrica(m)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                metrica === m
                  ? "bg-[#f97316] text-white"
                  : "bg-white/5 text-white/40 hover:text-white/70"
              }`}
            >
              {metricaLabel[m]}
            </button>
          ))}
        </div>
      </div>

      {/* Mapa muscular — grupos trabalhados esta semana */}
      <div className="mx-5 mt-4 bg-[#141414] rounded-2xl p-5 border border-white/5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-white text-sm">Músculos desta semana</h2>
          <span className="text-xs text-white/30">{gruposSemanais.length} grupos</span>
        </div>

        <MuscleMap
          genero={usuario.genero}
          gruposAtivos={gruposSemanais}
          className="w-full max-w-xs mx-auto"
        />

        {/* Legenda */}
        <div className="mt-4 flex flex-wrap gap-2">
          {gruposSemanais.map(g => (
            <span key={g} className="px-2 py-1 rounded-lg bg-[#f97316]/15 text-[#f97316] text-xs font-medium">
              {g}
            </span>
          ))}
        </div>
      </div>

      {/* Histórico de treinos */}
      <div className="mx-5 mt-4 bg-[#141414] rounded-2xl border border-white/5 overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5">
          <h2 className="font-bold text-white text-sm">Histórico de treinos</h2>
        </div>

        <div className="divide-y divide-white/5">
          {historico.map((item, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-4">
              {/* Ícone */}
              <div className="w-10 h-10 rounded-xl bg-[#f97316]/10 flex items-center justify-center shrink-0">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z"/>
                </svg>
              </div>
              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{item.treino}</p>
                <p className="text-xs text-white/40 mt-0.5">{item.data} · {item.duracao} · {item.exercicios} exercícios</p>
              </div>
              {/* Check */}
              <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center shrink-0">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#111] border-t border-white/5 flex">
        {[
          { label: "Início",  href: "/",       icon: <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>, sub: <polyline points="9 22 9 12 15 12 15 22"/> },
          { label: "Treino",  href: "/treino", icon: <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z"/> },
          { label: "Dieta",   href: "/dieta",  icon: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></> },
          { label: "Perfil",  href: "/perfil", active: true, icon: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></> },
        ].map(({ label, href, icon, sub, active }) => (
          <Link key={label} href={href} className={`flex-1 flex flex-col items-center py-3 gap-1 text-[10px] font-medium transition-colors ${active ? "text-[#f97316]" : "text-white/30 hover:text-white/60"}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {icon}{sub}
            </svg>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
