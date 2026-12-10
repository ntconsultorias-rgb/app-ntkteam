"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MuscleMap from "@/components/MuscleMap";

const usuarioLogado = {
  nome: "Julia Miggiorini",
  genero: "f" as "m" | "f",
};

const treinos = [
  {
    id: "upper-1",
    nome: "Upper 1",
    descricao: "Peito, costas, ombros e braços",
    series: 14,
    exercicios: 5,
    duracao: "~50min",
    cor: "#7f1d1d",
    imagem: { f: "/treinos/upper-1-f.jpg", m: "/treinos/upper-1-m.jpg" },
    grupos: ["Peito", "Latíssimo", "Upper back", "Deltóide", "Bíceps", "Tríceps"],
  },
  {
    id: "lower-2",
    nome: "Lower 2",
    descricao: "Quadríceps, posterior e glúteo",
    series: 11,
    exercicios: 6,
    duracao: "~55min",
    cor: "#1e3a8a",
    imagem: { f: "/treinos/lower-2-f.jpg", m: "/treinos/lower-2-m.jpg" },
    grupos: ["Quadríceps", "Posterior de coxa", "Glúteo máximo", "Panturrilha"],
  },
  {
    id: "lower-3",
    nome: "Lower 3",
    descricao: "Glúteo, abdutora e panturrilha",
    series: 9,
    exercicios: 5,
    duracao: "~45min",
    cor: "#78350f",
    imagem: { f: "/treinos/lower-3-f.jpg", m: "/treinos/lower-3-m.jpg" },
    grupos: ["Glúteo máximo", "Glúteo médio", "Posterior de coxa", "Panturrilha", "Abdômen"],
  },
];

type Treino = typeof treinos[0];

export default function SelecionarTreino() {
  const router = useRouter();
  const [preview, setPreview] = useState<Treino | null>(null);

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-12 pb-4">
        <h1 className="text-xl font-bold text-white uppercase tracking-wide">Meus Treinos</h1>
        <button className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
        </button>
      </div>

      {/* Cards de treino */}
      <div className="flex-1 px-4 pb-28 flex flex-col gap-4">
        {treinos.map((treino) => (
          <button
            key={treino.id}
            onClick={() => setPreview(treino)}
            className="relative rounded-2xl overflow-hidden min-h-48 flex flex-col justify-between p-5 active:scale-95 transition-transform text-left w-full"
            style={{ backgroundColor: treino.cor }}
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${treino.imagem[usuarioLogado.genero]})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20"/>

            <div className="relative z-10 flex items-start justify-between">
              <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm rounded-full px-3 py-1 text-white/90 text-xs font-semibold uppercase tracking-widest">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                </svg>
                {treino.series} séries válidas
              </span>
            </div>

            <div className="relative z-10">
              <h2 className="text-3xl font-bold text-white uppercase tracking-tight drop-shadow-lg">{treino.nome}</h2>
              <p className="text-white/70 text-sm mt-0.5">{treino.descricao}</p>
              <div className="mt-4 inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-4 py-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                </svg>
                <span className="text-white text-sm font-bold">{treino.duracao} · {treino.exercicios} exercícios</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Bottom nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#1a1a1a] border-t border-white/10 flex items-center justify-around px-6 py-3 pb-6">
        <NavBtn icon="home"     label="Início"   href="/" />
        <NavBtn icon="dumbbell" label="Treino"   href="/treino" active />
        <NavBtn icon="food"     label="Dieta"    href="/dieta" />
        <NavBtn icon="user"     label="Perfil"   href="/perfil" />
      </div>

      {/* ── Bottom sheet: Preview do treino ── */}
      {preview && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/70 z-40 backdrop-blur-sm"
            onClick={() => setPreview(null)}
          />

          {/* Sheet */}
          <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#141414] rounded-t-3xl max-h-[90vh] overflow-y-auto">
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-white/20"/>
            </div>

            {/* Header */}
            <div className="px-5 py-4 border-b border-white/5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white uppercase">{preview.nome}</h2>
                  <p className="text-white/50 text-sm mt-0.5">{preview.descricao}</p>
                </div>
                <button onClick={() => setPreview(null)} className="text-white/30 hover:text-white/60 transition-colors mt-1">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>

              {/* Stats rápidos */}
              <div className="flex gap-4 mt-4">
                {[
                  { label: "Exercícios",     valor: preview.exercicios },
                  { label: "Séries válidas", valor: preview.series },
                  { label: "Duração est.",   valor: preview.duracao },
                ].map(({ label, valor }) => (
                  <div key={label} className="flex-1 bg-white/5 rounded-xl py-3 px-3 text-center">
                    <p className="text-white font-bold text-lg">{valor}</p>
                    <p className="text-white/30 text-[10px] mt-0.5 leading-tight">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Mapa muscular */}
            <div className="px-5 py-5">
              <h3 className="text-white/60 text-xs font-semibold uppercase tracking-wider mb-4">Músculos trabalhados</h3>

              <MuscleMap
                genero={usuarioLogado.genero}
                gruposAtivos={preview.grupos}
                className="w-full max-w-xs mx-auto"
              />

              {/* Grupos em chips */}
              <div className="flex flex-wrap gap-2 mt-4">
                {preview.grupos.map(g => (
                  <span key={g} className="px-3 py-1 rounded-full bg-[#f97316]/15 text-[#f97316] text-xs font-semibold">
                    {g}
                  </span>
                ))}
              </div>
            </div>

            {/* Botão iniciar */}
            <div className="px-5 pb-10">
              <button
                onClick={() => { setPreview(null); router.push(`/treino/${preview.id}`); }}
                className="w-full h-14 rounded-2xl bg-[#f97316] text-white text-base font-bold hover:bg-orange-600 active:scale-98 transition-all flex items-center justify-center gap-3 shadow-lg shadow-orange-500/30"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3"/>
                </svg>
                Iniciar treino
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function NavBtn({ icon, label, active, href }: { icon: string; label: string; active?: boolean; href: string }) {
  const color = active ? "#f97316" : "#6b7280";
  return (
    <Link href={href} className="flex flex-col items-center gap-1">
      {icon === "home" && <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>}
      {icon === "dumbbell" && <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z"/></svg>}
      {icon === "food" && <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>}
      {icon === "user" && <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>}
      <span className="text-[10px] font-medium" style={{ color }}>{label}</span>
    </Link>
  );
}
