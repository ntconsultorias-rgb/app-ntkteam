"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

// Tipos de série: A = Aquecimento, P = Preparatória, T = Trabalho
type TipoSerie = "A" | "P" | "T";

type Serie = {
  id: number;
  tipo: TipoSerie;
  ultimo: string;
  kg: string;
  reps: string;
  descanso: string;
  feito: boolean;
};

type Exercicio = {
  id: number;
  nome: string;
  descricao: string;
  imagem: string | null;
  series: Serie[];
};

const exercicios: Exercicio[] = [
  {
    id: 1,
    nome: "Flexor sentado",
    descricao: "Trabalha principalmente os músculos posteriores da coxa. Sentado, flexione os joelhos levantando o peso em direção aos glúteos.",
    imagem: null,
    series: [
      { id: 1, tipo: "A", ultimo: "—", kg: "", reps: "10-15", descanso: "1 min", feito: false },
      { id: 2, tipo: "A", ultimo: "—", kg: "", reps: "10-15", descanso: "1 min", feito: false },
      { id: 3, tipo: "P", ultimo: "143x13", kg: "", reps: "4-6", descanso: "1 min 30s", feito: false },
      { id: 4, tipo: "P", ultimo: "—", kg: "", reps: "2-4", descanso: "1 min 30s", feito: false },
      { id: 5, tipo: "T", ultimo: "143x13", kg: "", reps: "6-10", descanso: "2 min", feito: false },
      { id: 6, tipo: "T", ultimo: "143x10", kg: "", reps: "6-10", descanso: "2 min", feito: false },
    ],
  },
  {
    id: 2,
    nome: "Cadeira abdutora",
    descricao: "Isola o glúteo médio e os abdutores do quadril. Sentado, afaste as pernas contra a resistência da máquina.",
    imagem: null,
    series: [
      { id: 1, tipo: "A", ultimo: "—", kg: "", reps: "10-15", descanso: "1 min", feito: false },
      { id: 2, tipo: "P", ultimo: "193x12", kg: "", reps: "4-6", descanso: "1 min 30s", feito: false },
      { id: 3, tipo: "T", ultimo: "193x12", kg: "", reps: "8-12", descanso: "2 min", feito: false },
      { id: 4, tipo: "T", ultimo: "193x12", kg: "", reps: "8-12", descanso: "2 min", feito: false },
    ],
  },
  {
    id: 3,
    nome: "Elevação pélvica",
    descricao: "Exercício focado no glúteo máximo. Apoie os ombros no banco, eleve o quadril até alinhar com o tronco e contraia o glúteo no topo.",
    imagem: null,
    series: [
      { id: 1, tipo: "A", ultimo: "—", kg: "", reps: "10-15", descanso: "1 min", feito: false },
      { id: 2, tipo: "T", ultimo: "80x12", kg: "", reps: "8-12", descanso: "2 min", feito: false },
      { id: 3, tipo: "T", ultimo: "80x10", kg: "", reps: "8-12", descanso: "2 min", feito: false },
    ],
  },
];

const badgeConfig: Record<TipoSerie, { label: string; bg: string; text: string }> = {
  A: { label: "A", bg: "bg-green-600", text: "text-white" },
  P: { label: "P", bg: "bg-blue-600", text: "text-white" },
  T: { label: "T", bg: "bg-orange-500", text: "text-white" },
};

function formatTempo(segundos: number) {
  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  const s = segundos % 60;
  if (h > 0) return `${h}h${m.toString().padStart(2, "0")}`;
  if (m > 0) return `${m}m${s.toString().padStart(2, "0")}s`;
  return `${s}s`;
}

export default function ExecucaoTreino() {
  const [seriesState, setSeriesState] = useState<Record<number, Serie[]>>(
    Object.fromEntries(exercicios.map((e) => [e.id, e.series.map((s) => ({ ...s }))]))
  );
  const [expandido, setExpandido] = useState<number>(1);
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const todasSeries = Object.values(seriesState).flat();
  const totalSeries = todasSeries.length;
  const seriesFeitas = todasSeries.filter((s) => s.feito).length;
  const volumeTotal = todasSeries
    .filter((s) => s.feito && s.tipo === "T" && s.kg)
    .reduce((acc, s) => acc + (parseFloat(s.kg) || 0), 0);

  const toggleFeito = (exId: number, serieId: number) => {
    setSeriesState((prev) => ({
      ...prev,
      [exId]: prev[exId].map((s) =>
        s.id === serieId ? { ...s, feito: !s.feito } : s
      ),
    }));
  };

  const updateKg = (exId: number, serieId: number, kg: string) => {
    setSeriesState((prev) => ({
      ...prev,
      [exId]: prev[exId].map((s) => (s.id === serieId ? { ...s, kg } : s)),
    }));
  };

  const registrarProxima = (exId: number) => {
    const series = seriesState[exId];
    const proxima = series.find((s) => !s.feito);
    if (proxima) toggleFeito(exId, proxima.id);
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col pb-32">

      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-12 pb-3 sticky top-0 bg-[#0f0f0f] z-10 border-b border-white/10">
        <Link href="/treino" className="flex items-center gap-2 text-white">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          <span className="text-base font-bold uppercase tracking-wide">Lower 1</span>
        </Link>
        <button className="px-5 py-2 rounded-full bg-orange-500 text-white text-xs font-bold uppercase tracking-wide">
          Terminar
        </button>
      </div>

      {/* Stats */}
      <div className="flex items-center justify-around px-5 py-3 border-b border-white/10">
        <div className="flex items-center gap-1.5 text-white/60 text-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
          </svg>
          <span className="text-white font-medium">{formatTempo(segundos)}</span>
        </div>
        <div className="w-px h-4 bg-white/10" />
        <div className="flex items-center gap-1.5 text-white/60 text-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          <span className="text-white font-medium">{totalSeries} séries</span>
        </div>
        <div className="w-px h-4 bg-white/10" />
        <div className="flex items-center gap-1.5 text-white/60 text-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z" />
          </svg>
          <span className="text-white font-medium">{volumeTotal.toFixed(1)} kg</span>
        </div>
      </div>

      {/* Exercícios */}
      <div className="flex flex-col gap-3 px-4 pt-4">
        {exercicios.map((ex) => {
          const series = seriesState[ex.id];
          const aberto = expandido === ex.id;
          const feitas = series.filter((s) => s.feito).length;
          const completo = feitas === series.length;

          return (
            <div key={ex.id} className="bg-[#1a1a1a] rounded-2xl overflow-hidden">

              {/* Cabeçalho do exercício */}
              <button
                className="w-full flex items-center gap-3 p-4"
                onClick={() => setExpandido(aberto ? 0 : ex.id)}
              >
                {/* Thumbnail */}
                <div className="w-16 h-16 rounded-xl bg-[#2a2a2a] flex items-center justify-center shrink-0 overflow-hidden relative">
                  {ex.imagem ? (
                    <img src={ex.imagem} alt={ex.nome} className="w-full h-full object-cover" />
                  ) : (
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z" />
                    </svg>
                  )}
                  {completo && (
                    <div className="absolute inset-0 bg-green-500/80 flex items-center justify-center">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                  )}
                </div>

                <div className="flex-1 text-left">
                  <h3 className="text-white font-bold text-sm">{ex.nome}</h3>
                  <p className="text-white/40 text-xs mt-0.5 line-clamp-2">{ex.descricao}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    {["A", "P", "T"].map((tipo) => {
                      const count = series.filter((s) => s.tipo === tipo).length;
                      if (!count) return null;
                      const cfg = badgeConfig[tipo as TipoSerie];
                      return (
                        <span key={tipo} className={`${cfg.bg} ${cfg.text} text-[10px] font-bold px-1.5 py-0.5 rounded`}>
                          {count}x{tipo}
                        </span>
                      );
                    })}
                    <span className="text-white/30 text-xs">{feitas}/{series.length} feitas</span>
                  </div>
                </div>

                <svg
                  width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  className={`shrink-0 opacity-40 transition-transform ${aberto ? "rotate-180" : ""}`}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {/* Séries expandidas */}
              {aberto && (
                <div className="px-4 pb-4">

                  {/* Cabeçalho da tabela */}
                  <div className="grid grid-cols-[36px_1fr_72px_52px_60px_36px] gap-1 mb-2 px-1">
                    <span className="text-white/30 text-[10px] font-semibold uppercase">Série</span>
                    <span className="text-white/30 text-[10px] font-semibold uppercase">Último</span>
                    <span className="text-white/30 text-[10px] font-semibold uppercase text-center">kg</span>
                    <span className="text-white/30 text-[10px] font-semibold uppercase text-center">Reps</span>
                    <span className="text-white/30 text-[10px] font-semibold uppercase text-center">Desc.</span>
                    <span className="text-white/30 text-[10px] font-semibold uppercase text-center">✓</span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    {series.map((serie) => {
                      const cfg = badgeConfig[serie.tipo];
                      const isTrab = serie.tipo === "T";
                      return (
                        <div
                          key={serie.id}
                          className={`grid grid-cols-[36px_1fr_72px_52px_60px_36px] gap-1 items-center px-1 py-1.5 rounded-xl transition-colors ${serie.feito ? "bg-orange-500/10" : "bg-[#242424]"}`}
                        >
                          {/* Badge tipo */}
                          <div className={`w-7 h-7 rounded-lg ${cfg.bg} flex items-center justify-center`}>
                            <span className={`text-xs font-bold ${cfg.text}`}>{serie.tipo}</span>
                          </div>

                          {/* Último */}
                          <span className="text-white/40 text-xs">{serie.ultimo}</span>

                          {/* kg — só editável em séries de Trabalho */}
                          {isTrab ? (
                            <input
                              type="number"
                              inputMode="decimal"
                              value={serie.kg}
                              onChange={(e) => updateKg(ex.id, serie.id, e.target.value)}
                              placeholder="0"
                              className="w-full h-8 px-1 rounded-lg bg-[#333] text-white text-sm text-center focus:outline-none focus:ring-1 focus:ring-orange-500"
                            />
                          ) : (
                            <span className="text-white/20 text-xs text-center">—</span>
                          )}

                          {/* Reps */}
                          <span className={`text-xs text-center font-medium ${serie.feito ? "text-orange-400" : "text-white/70"}`}>
                            {serie.reps}
                          </span>

                          {/* Descanso */}
                          <span className="text-white/30 text-[10px] text-center leading-tight">{serie.descanso}</span>

                          {/* Checkbox */}
                          <button
                            onClick={() => toggleFeito(ex.id, serie.id)}
                            className={`w-7 h-7 mx-auto rounded-lg border-2 flex items-center justify-center transition-all ${
                              serie.feito
                                ? "bg-orange-500 border-orange-500"
                                : "border-white/20 bg-transparent"
                            }`}
                          >
                            {serie.feito && (
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Botão registrar série */}
                  <button
                    onClick={() => registrarProxima(ex.id)}
                    className="w-full mt-4 h-12 rounded-xl bg-orange-500 text-white font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Registrar série
                  </button>

                  {/* Botões secundários */}
                  <div className="flex gap-2 mt-2">
                    <button className="flex-1 h-10 rounded-xl bg-[#2a2a2a] text-white/60 text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-[#333] transition-colors">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                      Adicionar nota
                    </button>
                    <button className="flex-1 h-10 rounded-xl bg-[#2a2a2a] text-white/60 text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-[#333] transition-colors">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                      </svg>
                      Cronômetro
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Barra de progresso fixa */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#1a1a1a] border-t border-white/10 px-5 py-3 pb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-white/50 text-xs">{seriesFeitas} de {totalSeries} séries concluídas</span>
          <span className="text-orange-400 text-xs font-bold">{Math.round((seriesFeitas / totalSeries) * 100)}%</span>
        </div>
        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-orange-500 rounded-full transition-all duration-300"
            style={{ width: `${(seriesFeitas / totalSeries) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
