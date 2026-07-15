"use client";

import { useState } from "react";
import Link from "next/link";

const macros = {
  calorias: { consumido: 1240, total: 2100 },
  proteinas: { consumido: 95, total: 160, cor: "#ef4444" },
  carboidratos: { consumido: 130, total: 240, cor: "#f59e0b" },
  gorduras: { consumido: 38, total: 65, cor: "#3b82f6" },
};

type ItemDieta = {
  id: number;
  nome: string;
  qtd: string;
  kcal: number;
  feito: boolean;
  separador?: string; // título de seção ex: "Suplementos"
};

type Refeicao = {
  id: number;
  nome: string;
  horario: string;
  kcal: number;
  itens: ItemDieta[];
};

const refeicoes: Refeicao[] = [
  {
    id: 1,
    nome: "Café da manhã",
    horario: "07:00",
    kcal: 481,
    itens: [
      { id: 1, nome: "Ovos mexidos", qtd: "3 unidades", kcal: 210, feito: false },
      { id: 2, nome: "Pão integral", qtd: "2 fatias, 60g", kcal: 140, feito: false },
      { id: 3, nome: "Banana prata crua", qtd: "1 unidade, 100g", kcal: 91, feito: false },
      { id: 4, nome: "Café preto", qtd: "200ml", kcal: 5, feito: false },
      { id: 5, nome: "Creatina", qtd: "5 gramas", kcal: 0, feito: false, separador: "Suplementos" },
    ],
  },
  {
    id: 2,
    nome: "Lanche da manhã",
    horario: "10:00",
    kcal: 220,
    itens: [
      { id: 1, nome: "Whey protein", qtd: "1 scoop, 30g", kcal: 120, feito: false },
      { id: 2, nome: "Maçã fuji", qtd: "1 unidade média, 130g", kcal: 75, feito: false },
      { id: 3, nome: "Amendoim torrado", qtd: "20 gramas", kcal: 120, feito: false },
    ],
  },
  {
    id: 3,
    nome: "Almoço",
    horario: "12:30",
    kcal: 650,
    itens: [
      { id: 1, nome: "Arroz branco cozido", qtd: "4 colheres, 120g", kcal: 160, feito: false },
      { id: 2, nome: "Feijão cozido", qtd: "2 conchas, 120g", kcal: 130, feito: false },
      { id: 3, nome: "Frango grelhado", qtd: "150 gramas", kcal: 240, feito: false },
      { id: 4, nome: "Salada verde mista", qtd: "à vontade", kcal: 30, feito: false },
      { id: 5, nome: "Azeite extravirgem", qtd: "1 colher, 10ml", kcal: 90, feito: false },
    ],
  },
  {
    id: 4,
    nome: "Lanche da tarde",
    horario: "16:00",
    kcal: 310,
    itens: [
      { id: 1, nome: "Iogurte grego natural", qtd: "170 gramas", kcal: 130, feito: false },
      { id: 2, nome: "Granola sem açúcar", qtd: "30 gramas", kcal: 130, feito: false },
      { id: 3, nome: "Morango fresco", qtd: "100 gramas", kcal: 30, feito: false },
      { id: 4, nome: "Whey protein", qtd: "1 scoop, 30g", kcal: 120, feito: false, separador: "Suplementos" },
      { id: 5, nome: "Beta Alanina", qtd: "6 gramas", kcal: 0, feito: false },
    ],
  },
  {
    id: 5,
    nome: "Jantar",
    horario: "19:30",
    kcal: 445,
    itens: [
      { id: 1, nome: "Salmão grelhado", qtd: "150 gramas", kcal: 280, feito: false },
      { id: 2, nome: "Batata doce cozida", qtd: "150 gramas", kcal: 130, feito: false },
      { id: 3, nome: "Brócolis cozido", qtd: "100 gramas", kcal: 35, feito: false },
    ],
  },
];

type EstadoRefeicoes = Record<number, ItemDieta[]>;

function CirculoMacro({ label, consumido, total, unidade, cor }: {
  label: string; consumido: number; total: number; unidade: string; cor: string;
}) {
  const r = 26;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(consumido / total, 1) * circ);
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-[60px] h-[60px]">
        <svg width="60" height="60" viewBox="0 0 60 60" className="-rotate-90">
          <circle cx="30" cy="30" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
          <circle cx="30" cy="30" r={r} fill="none" stroke={cor} strokeWidth="5"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.5s ease" }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-white text-xs font-bold leading-none">{consumido}</span>
          <span className="text-white/30 text-[9px]">{unidade}</span>
        </div>
      </div>
      <p className="text-white/50 text-[10px] text-center">{label}</p>
      <p className="text-white/25 text-[9px]">/ {total}{unidade}</p>
    </div>
  );
}

export default function DietaPage() {
  const [estado, setEstado] = useState<EstadoRefeicoes>(
    Object.fromEntries(refeicoes.map((r) => [r.id, r.itens.map((i) => ({ ...i }))]))
  );

  const toggle = (refId: number, itemId: number) => {
    setEstado((prev) => ({
      ...prev,
      [refId]: prev[refId].map((i) => (i.id === itemId ? { ...i, feito: !i.feito } : i)),
    }));
  };

  const todosItens = Object.values(estado).flat();
  const kcalConsumidas = todosItens.filter((i) => i.feito).reduce((acc, i) => acc + i.kcal, 0);
  const kcalRestantes = macros.calorias.total - kcalConsumidas;

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col pb-28">

      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-12 pb-3 sticky top-0 bg-[#0f0f0f] z-10">
        <div>
          <h1 className="text-xl font-bold text-white uppercase tracking-wide">Minha Dieta</h1>
          <p className="text-white/30 text-xs capitalize">
            {new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })}
          </p>
        </div>
      </div>

      {/* Card de macros */}
      <div className="mx-4 mb-4 bg-[#1a1a1a] rounded-2xl p-4">
        {/* Calorias */}
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-white/40 text-xs uppercase tracking-wider">Calorias restantes</p>
            <p className="text-white text-2xl font-bold mt-0.5">
              {kcalRestantes} <span className="text-white/30 text-sm font-normal">kcal</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-white/40 text-xs">Consumido</p>
            <p className="text-orange-400 font-bold">{kcalConsumidas} kcal</p>
            <p className="text-white/20 text-xs">de {macros.calorias.total} kcal</p>
          </div>
        </div>

        {/* Barra de calorias */}
        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-orange-500 rounded-full transition-all duration-500"
            style={{ width: `${Math.min((kcalConsumidas / macros.calorias.total) * 100, 100)}%` }}
          />
        </div>

        {/* Círculos de macros */}
        <div className="flex items-center justify-around">
          <CirculoMacro label="Proteínas" consumido={macros.proteinas.consumido} total={macros.proteinas.total} unidade="g" cor={macros.proteinas.cor} />
          <CirculoMacro label="Carboidratos" consumido={macros.carboidratos.consumido} total={macros.carboidratos.total} unidade="g" cor={macros.carboidratos.cor} />
          <CirculoMacro label="Gorduras" consumido={macros.gorduras.consumido} total={macros.gorduras.total} unidade="g" cor={macros.gorduras.cor} />
        </div>
      </div>

      {/* Refeições — sempre abertas, estilo referência */}
      <div className="flex flex-col gap-4 px-4">
        {refeicoes.map((ref) => {
          const itens = estado[ref.id];
          const feitosNessa = itens.filter((i) => i.feito).length;
          const kcalNessa = itens.filter((i) => i.feito).reduce((acc, i) => acc + i.kcal, 0);

          return (
            <div key={ref.id} className="bg-[#1a1a1a] rounded-2xl overflow-hidden">
              {/* Cabeçalho da refeição */}
              <div className="flex items-center justify-between px-4 pt-4 pb-3">
                <div>
                  <h3 className="text-white font-bold text-base">{ref.nome}</h3>
                  <p className="text-white/30 text-xs mt-0.5">{ref.horario} · {feitosNessa}/{itens.length} itens</p>
                </div>
                <div className="text-right">
                  <p className="text-orange-400 font-bold text-sm">{ref.kcal} kcal</p>
                  {feitosNessa > 0 && (
                    <p className="text-white/30 text-xs">{kcalNessa} consumidas</p>
                  )}
                </div>
              </div>

              {/* Lista de itens */}
              <div className="flex flex-col px-3 pb-3 gap-1.5">
                {itens.map((item) => (
                  <div key={item.id}>
                    {/* Separador de seção */}
                    {item.separador && (
                      <p className="text-white/50 text-xs font-bold uppercase tracking-widest px-1 pt-2 pb-1">
                        {item.separador}
                      </p>
                    )}

                    {/* Item */}
                    <button
                      onClick={() => toggle(ref.id, item.id)}
                      className={`w-full flex items-center justify-between px-3 py-3 rounded-xl transition-all text-left ${
                        item.feito ? "bg-orange-500/10" : "bg-[#242424]"
                      }`}
                    >
                      <div className="flex-1 pr-3">
                        <p className={`text-sm font-semibold leading-tight ${item.feito ? "text-white/40 line-through" : "text-white"}`}>
                          {item.nome}
                        </p>
                        <p className="text-white/30 text-xs mt-0.5">
                          {item.qtd}{item.kcal > 0 ? `, ${item.kcal} kcal` : ""}
                        </p>
                      </div>

                      {/* Checkbox quadrado */}
                      <div className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
                        item.feito
                          ? "bg-orange-500 border-orange-500"
                          : "border-white/20 bg-transparent"
                      }`}>
                        {item.feito && (
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </div>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#1a1a1a] border-t border-white/10 flex items-center justify-around px-6 py-3 pb-6">
        <NavBtn icon="home" label="Início" href="/" />
        <NavBtn icon="dumbbell" label="Treino" href="/treino" />
        <NavBtn icon="food" label="Dieta" href="/dieta" active />
        <NavBtn icon="clock" label="Histórico" href="#" />
        <NavBtn icon="user" label="Perfil" href="#" />
      </div>
    </div>
  );
}

function NavBtn({ icon, label, active, href }: { icon: string; label: string; active?: boolean; href: string }) {
  const color = active ? "#f97316" : "#6b7280";
  return (
    <Link href={href} className="flex flex-col items-center gap-1">
      {icon === "home" && <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>}
      {icon === "dumbbell" && <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z" /></svg>}
      {icon === "food" && <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1" /><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" /><line x1="6" y1="1" x2="6" y2="4" /><line x1="10" y1="1" x2="10" y2="4" /><line x1="14" y1="1" x2="14" y2="4" /></svg>}
      {icon === "clock" && <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>}
      {icon === "user" && <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>}
      <span className="text-[10px] font-medium" style={{ color }}>{label}</span>
    </Link>
  );
}
