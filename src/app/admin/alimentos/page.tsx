"use client";

import { useState, useMemo } from "react";

// ─── Tipos ────────────────────────────────────────────────────────────────────
type Origem = "TACO" | "TBCA" | "TBCA 7.2" | "Tucunduva" | "NTK" | "Personalizado";

type Alimento = {
  id: number;
  nome: string;
  categoria: string;
  origem: Origem;
  kcal: number;
  prot: number;
  carb: number;
  gord: number;
  porcao: number; // gramas
};

// ─── Banco de alimentos mock ───────────────────────────────────────────────────
const BANCO: Alimento[] = [
  // Carnes e derivados
  { id: 1,  nome: "Frango, peito, assado",           categoria: "Carnes e derivados",    origem: "TACO",        kcal: 159, prot: 32.1, carb: 0,    gord: 3.2,  porcao: 100 },
  { id: 2,  nome: "Carne bovina, patinho, grelhado",  categoria: "Carnes e derivados",    origem: "TACO",        kcal: 219, prot: 30.5, carb: 0,    gord: 10.2, porcao: 100 },
  { id: 3,  nome: "Atum, em conserva, ao natural",    categoria: "Carnes e derivados",    origem: "TACO",        kcal: 119, prot: 26.3, carb: 0,    gord: 0.9,  porcao: 100 },
  { id: 4,  nome: "Ovo, de galinha, inteiro, cozido", categoria: "Ovos e derivados",      origem: "TACO",        kcal: 146, prot: 13.3, carb: 1.6,  gord: 9.5,  porcao: 100 },
  { id: 5,  nome: "Tilápia, assada",                  categoria: "Carnes e derivados",    origem: "TBCA",        kcal: 128, prot: 26.0, carb: 0,    gord: 2.7,  porcao: 100 },
  { id: 6,  nome: "Salmão, grelhado",                 categoria: "Carnes e derivados",    origem: "TBCA 7.2",    kcal: 182, prot: 25.4, carb: 0,    gord: 8.1,  porcao: 100 },
  // Cereais e derivados
  { id: 7,  nome: "Arroz, branco, cozido",            categoria: "Cereais e derivados",   origem: "TACO",        kcal: 128, prot: 2.5,  carb: 28.1, gord: 0.2,  porcao: 100 },
  { id: 8,  nome: "Aveia, flocos",                    categoria: "Cereais e derivados",   origem: "TACO",        kcal: 394, prot: 13.9, carb: 67.0, gord: 8.5,  porcao: 100 },
  { id: 9,  nome: "Batata-doce, cozida",              categoria: "Cereais e derivados",   origem: "TACO",        kcal: 77,  prot: 1.4,  carb: 18.4, gord: 0.1,  porcao: 100 },
  { id: 10, nome: "Macarrão, cozido",                 categoria: "Cereais e derivados",   origem: "TACO",        kcal: 116, prot: 3.6,  carb: 23.9, gord: 0.8,  porcao: 100 },
  { id: 11, nome: "Pão de forma integral",            categoria: "Cereais e derivados",   origem: "TBCA",        kcal: 246, prot: 9.4,  carb: 43.0, gord: 4.7,  porcao: 100 },
  { id: 12, nome: "Quinoa, cozida",                   categoria: "Cereais e derivados",   origem: "Tucunduva",   kcal: 120, prot: 4.4,  carb: 21.3, gord: 1.9,  porcao: 100 },
  // Leguminosas
  { id: 13, nome: "Feijão-preto, cozido",             categoria: "Leguminosas",           origem: "TACO",        kcal: 77,  prot: 5.0,  carb: 14.0, gord: 0.5,  porcao: 100 },
  { id: 14, nome: "Lentilha, cozida",                 categoria: "Leguminosas",           origem: "TACO",        kcal: 93,  prot: 6.3,  carb: 16.3, gord: 0.5,  porcao: 100 },
  { id: 15, nome: "Grão-de-bico, cozido",             categoria: "Leguminosas",           origem: "TBCA 7.2",    kcal: 160, prot: 8.9,  carb: 27.4, gord: 2.6,  porcao: 100 },
  // Laticínios
  { id: 16, nome: "Iogurte, natural, desnatado",      categoria: "Leite e derivados",     origem: "TACO",        kcal: 43,  prot: 4.1,  carb: 6.1,  gord: 0.2,  porcao: 100 },
  { id: 17, nome: "Queijo cottage",                   categoria: "Leite e derivados",     origem: "TBCA",        kcal: 98,  prot: 11.1, carb: 3.4,  gord: 4.5,  porcao: 100 },
  { id: 18, nome: "Whey protein, concentrado",        categoria: "Suplementos",           origem: "NTK",         kcal: 385, prot: 75.0, carb: 9.0,  gord: 7.0,  porcao: 100 },
  { id: 19, nome: "Caseína, pó",                      categoria: "Suplementos",           origem: "NTK",         kcal: 370, prot: 80.0, carb: 5.0,  gord: 2.0,  porcao: 100 },
  // Frutas
  { id: 20, nome: "Banana, prata",                    categoria: "Frutas e derivados",    origem: "TACO",        kcal: 98,  prot: 1.3,  carb: 26.0, gord: 0.1,  porcao: 100 },
  { id: 21, nome: "Maçã, sem casca",                  categoria: "Frutas e derivados",    origem: "TACO",        kcal: 56,  prot: 0.3,  carb: 15.1, gord: 0.1,  porcao: 100 },
  { id: 22, nome: "Morango",                          categoria: "Frutas e derivados",    origem: "TACO",        kcal: 30,  prot: 0.8,  carb: 7.1,  gord: 0.3,  porcao: 100 },
  // Gorduras e óleos
  { id: 23, nome: "Azeite de oliva, extravirgem",     categoria: "Gorduras e óleos",      origem: "TACO",        kcal: 884, prot: 0,    carb: 0,    gord: 100,  porcao: 100 },
  { id: 24, nome: "Amendoim, torrado",                categoria: "Gorduras e óleos",      origem: "TACO",        kcal: 581, prot: 26.2, carb: 16.1, gord: 49.3, porcao: 100 },
  // Industrializados
  { id: 25, nome: "Achocolatado Nescau (Nestlé)",     categoria: "Alimentos industrializados", origem: "Tucunduva", kcal: 381, prot: 5.3, carb: 79.0, gord: 5.3, porcao: 100 },
  { id: 26, nome: "Barra de tâmara, castanha e coco", categoria: "Alimentos industrializados", origem: "Tucunduva", kcal: 420, prot: 6.0, carb: 58.0, gord: 18.0, porcao: 100 },
  { id: 27, nome: "Biscoff (Lotus)",                  categoria: "Alimentos industrializados", origem: "Tucunduva", kcal: 480, prot: 5.0, carb: 70.0, gord: 20.0, porcao: 100 },
];

type FiltroOrigem = "Todas" | Origem;
const ORIGENS: FiltroOrigem[] = ["Todas", "TACO", "TBCA", "TBCA 7.2", "Tucunduva", "NTK"];

const ORIGEM_COLOR: Record<Origem, string> = {
  "TACO":        "bg-blue-500/15 text-blue-400 border-blue-500/20",
  "TBCA":        "bg-purple-500/15 text-purple-400 border-purple-500/20",
  "TBCA 7.2":    "bg-indigo-500/15 text-indigo-400 border-indigo-500/20",
  "Tucunduva":   "bg-green-500/15 text-green-400 border-green-500/20",
  "NTK":         "bg-primary/15 text-primary border-primary/20",
  "Personalizado": "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
};

// ─── Componente Modal de Importação ──────────────────────────────────────────
function ModalImportar({ onClose, onImportar }: { onClose: () => void; onImportar: (ids: number[]) => void }) {
  const [busca, setBusca]             = useState("");
  const [filtro, setFiltro]           = useState<FiltroOrigem>("Todas");
  const [selecionados, setSelecionados] = useState<Set<number>>(new Set());
  const [abrirGrupo, setAbrirGrupo]   = useState<Record<string, boolean>>({ "Alimentos industrializados": true });

  const filtrados = useMemo(() =>
    BANCO.filter(a =>
      (filtro === "Todas" || a.origem === filtro) &&
      a.nome.toLowerCase().includes(busca.toLowerCase())
    ),
    [busca, filtro]
  );

  const grupos = useMemo(() => {
    const map: Record<string, Alimento[]> = {};
    filtrados.forEach(a => {
      if (!map[a.categoria]) map[a.categoria] = [];
      map[a.categoria].push(a);
    });
    return map;
  }, [filtrados]);

  const toggle = (id: number) =>
    setSelecionados(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const toggleGrupo = (cat: string) => {
    const ids = grupos[cat]?.map(a => a.id) ?? [];
    const todosSelected = ids.every(id => selecionados.has(id));
    setSelecionados(prev => {
      const next = new Set(prev);
      if (todosSelected) ids.forEach(id => next.delete(id));
      else               ids.forEach(id => next.add(id));
      return next;
    });
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/70 z-40 backdrop-blur-sm" onClick={onClose}/>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-[#1a1a1a] border border-border rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl">

          {/* Header modal */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
            <h2 className="font-bold text-foreground text-lg">Importar de tabelas de alimentos</h2>
            <button onClick={onClose} className="text-muted hover:text-foreground transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          {/* Busca */}
          <div className="px-6 pt-4 shrink-0">
            <div className="relative">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                type="text"
                placeholder="Buscar alimentos..."
                value={busca}
                onChange={e => setBusca(e.target.value)}
                autoFocus
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>

          {/* Filtros de origem */}
          <div className="px-6 pt-3 pb-2 shrink-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-muted mr-1">Filtrar por origem:</span>
              {ORIGENS.map(o => (
                <button
                  key={o}
                  onClick={() => setFiltro(o)}
                  className={`px-3 h-7 rounded-full text-xs font-semibold border transition-colors ${
                    filtro === o
                      ? "bg-primary border-primary text-white"
                      : "border-border text-muted hover:text-foreground hover:border-muted"
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>

          {/* Total selecionado */}
          <div className="px-6 py-2 shrink-0 border-b border-border">
            <span className="text-sm text-muted">
              Total selecionado: <span className="text-foreground font-bold">{selecionados.size}</span>
            </span>
          </div>

          {/* Lista de grupos */}
          <div className="flex-1 overflow-y-auto px-6 py-3 flex flex-col gap-1">
            {Object.keys(grupos).length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-muted gap-2">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <p className="text-sm">Nenhum alimento encontrado</p>
              </div>
            )}

            {Object.entries(grupos).map(([cat, items]) => {
              const open = abrirGrupo[cat] !== false;
              const todosSelected = items.every(a => selecionados.has(a.id));
              const algumSelected = items.some(a => selecionados.has(a.id));
              return (
                <div key={cat} className="border border-border rounded-xl overflow-hidden">
                  {/* Header do grupo */}
                  <button
                    onClick={() => setAbrirGrupo(prev => ({ ...prev, [cat]: !open }))}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-surface hover:bg-surface-light transition-colors text-left"
                  >
                    {/* Checkbox grupo */}
                    <div
                      onClick={e => { e.stopPropagation(); toggleGrupo(cat); }}
                      className={`w-4 h-4 rounded flex items-center justify-center border transition-colors shrink-0 ${
                        todosSelected
                          ? "bg-primary border-primary"
                          : algumSelected
                          ? "bg-primary/40 border-primary"
                          : "border-border hover:border-muted"
                      }`}
                    >
                      {(todosSelected || algumSelected) && (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          {todosSelected ? <polyline points="20 6 9 17 4 12"/> : <line x1="5" y1="12" x2="19" y2="12"/>}
                        </svg>
                      )}
                    </div>
                    <span className="text-sm font-semibold text-foreground flex-1">{cat}</span>
                    <span className="text-xs text-muted mr-2">{items.length} itens</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={`text-muted transition-transform ${open ? "rotate-180" : ""}`}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>

                  {/* Itens */}
                  {open && (
                    <div className="divide-y divide-border/50">
                      {items.map(alimento => (
                        <div
                          key={alimento.id}
                          onClick={() => toggle(alimento.id)}
                          className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-surface-light ${
                            selecionados.has(alimento.id) ? "bg-primary/5" : ""
                          }`}
                        >
                          {/* Checkbox */}
                          <div className={`w-4 h-4 rounded flex items-center justify-center border transition-colors shrink-0 ${
                            selecionados.has(alimento.id) ? "bg-primary border-primary" : "border-border"
                          }`}>
                            {selecionados.has(alimento.id) && (
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12"/>
                              </svg>
                            )}
                          </div>

                          {/* Nome + origem */}
                          <span className="text-sm text-foreground flex-1">{alimento.nome}</span>
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${ORIGEM_COLOR[alimento.origem]}`}>
                            {alimento.origem}
                          </span>

                          {/* Macros mini */}
                          <div className="hidden sm:flex items-center gap-3 text-[11px] text-muted mr-2">
                            <span>{alimento.kcal} kcal</span>
                            <span>P {alimento.prot}g</span>
                            <span>C {alimento.carb}g</span>
                            <span>G {alimento.gord}g</span>
                          </div>

                          {/* Editar */}
                          <button
                            onClick={e => e.stopPropagation()}
                            className="text-muted hover:text-foreground transition-colors"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-border shrink-0">
            <span className="text-sm text-muted">
              {selecionados.size > 0 && `${selecionados.size} alimento(s) selecionado(s)`}
            </span>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-5 h-10 rounded-lg border border-border text-sm text-muted hover:text-foreground hover:bg-surface-light transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => { onImportar([...selecionados]); onClose(); }}
                disabled={selecionados.size === 0}
                className="px-5 h-10 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-40"
              >
                Importar ({selecionados.size})
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Página principal ─────────────────────────────────────────────────────────
export default function AlimentosPage() {
  const [alimentos, setAlimentos]   = useState<Alimento[]>(BANCO.slice(0, 8));
  const [busca, setBusca]           = useState("");
  const [filtroOrigem, setFiltroO]  = useState<FiltroOrigem>("Todas");
  const [modalImportar, setModal]   = useState(false);
  const [menuAberto, setMenu]       = useState<number | null>(null);

  const filtrados = alimentos.filter(a =>
    (filtroOrigem === "Todas" || a.origem === filtroOrigem) &&
    a.nome.toLowerCase().includes(busca.toLowerCase())
  );

  const grupos = useMemo(() => {
    const map: Record<string, Alimento[]> = {};
    filtrados.forEach(a => {
      if (!map[a.categoria]) map[a.categoria] = [];
      map[a.categoria].push(a);
    });
    return map;
  }, [filtrados]);

  const importar = (ids: number[]) => {
    const novos = BANCO.filter(a => ids.includes(a.id) && !alimentos.find(e => e.id === a.id));
    setAlimentos(prev => [...prev, ...novos]);
  };

  const remover = (id: number) => setAlimentos(prev => prev.filter(a => a.id !== id));

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-foreground">Alimentos</h1>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted cursor-pointer hover:text-foreground transition-colors">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <p className="text-sm text-muted mt-0.5">Banco de alimentos para prescrição de dietas</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setModal(true)}
            className="flex items-center gap-2 px-4 h-10 rounded-lg border border-border text-sm text-muted hover:text-foreground hover:bg-surface-light transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            Importar tabela
          </button>
          <button className="flex items-center gap-2 px-4 h-10 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Novo alimento
          </button>
        </div>
      </div>

      {/* Stats rápidos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total de alimentos", valor: alimentos.length, cor: "text-foreground" },
          { label: "Tabela TACO",         valor: alimentos.filter(a => a.origem === "TACO").length,      cor: "text-blue-400" },
          { label: "Tucunduva",           valor: alimentos.filter(a => a.origem === "Tucunduva").length, cor: "text-green-400" },
          { label: "NTK (personalizados)", valor: alimentos.filter(a => a.origem === "Personalizado" || a.origem === "NTK").length, cor: "text-primary" },
        ].map(s => (
          <div key={s.label} className="bg-surface border border-border rounded-xl px-5 py-4">
            <p className="text-xs text-muted">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.cor}`}>{s.valor}</p>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            placeholder="Buscar alimento..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-lg bg-surface border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {ORIGENS.map(o => (
            <button
              key={o}
              onClick={() => setFiltroO(o)}
              className={`px-3 h-9 rounded-lg text-xs font-semibold border transition-colors ${
                filtroOrigem === o ? "bg-primary border-primary text-white" : "border-border text-muted hover:text-foreground"
              }`}
            >
              {o}
            </button>
          ))}
        </div>
      </div>

      {/* Tabela por grupos */}
      <div className="flex flex-col gap-3">
        {Object.keys(grupos).length === 0 && (
          <div className="bg-surface border border-border rounded-xl flex flex-col items-center justify-center py-16 text-muted gap-2">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <p className="text-sm">Nenhum alimento encontrado</p>
            <button onClick={() => setModal(true)} className="mt-2 text-primary text-sm hover:underline">
              Importar alimentos
            </button>
          </div>
        )}

        {Object.entries(grupos).map(([cat, items]) => (
          <div key={cat} className="bg-surface border border-border rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-surface-light/50">
              <span className="text-sm font-semibold text-foreground">{cat}</span>
              <span className="text-xs text-muted">{items.length} itens</span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-5 py-2.5 text-muted font-semibold text-xs">Nome</th>
                  <th className="text-left px-5 py-2.5 text-muted font-semibold text-xs hidden md:table-cell">Origem</th>
                  <th className="text-right px-5 py-2.5 text-muted font-semibold text-xs hidden sm:table-cell">Kcal</th>
                  <th className="text-right px-5 py-2.5 text-muted font-semibold text-xs hidden lg:table-cell">Prot</th>
                  <th className="text-right px-5 py-2.5 text-muted font-semibold text-xs hidden lg:table-cell">Carb</th>
                  <th className="text-right px-5 py-2.5 text-muted font-semibold text-xs hidden lg:table-cell">Gord</th>
                  <th className="text-right px-5 py-2.5 text-muted font-semibold text-xs">Porção</th>
                  <th className="px-5 py-2.5 text-muted font-semibold text-xs">Ações</th>
                </tr>
              </thead>
              <tbody>
                {items.map(a => (
                  <tr key={a.id} className="border-b border-border last:border-0 hover:bg-surface-light transition-colors">
                    <td className="px-5 py-3 text-foreground font-medium">{a.nome}</td>
                    <td className="px-5 py-3 hidden md:table-cell">
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${ORIGEM_COLOR[a.origem]}`}>
                        {a.origem}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right text-foreground hidden sm:table-cell">{a.kcal}</td>
                    <td className="px-5 py-3 text-right text-muted hidden lg:table-cell">{a.prot}g</td>
                    <td className="px-5 py-3 text-right text-muted hidden lg:table-cell">{a.carb}g</td>
                    <td className="px-5 py-3 text-right text-muted hidden lg:table-cell">{a.gord}g</td>
                    <td className="px-5 py-3 text-right text-muted">{a.porcao}g</td>
                    <td className="px-5 py-3 relative">
                      <button
                        onClick={() => setMenu(menuAberto === a.id ? null : a.id)}
                        className="w-7 h-7 flex items-center justify-center rounded hover:bg-surface text-muted hover:text-foreground transition-colors"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                          <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>
                        </svg>
                      </button>
                      {menuAberto === a.id && (
                        <div
                          className="absolute right-6 top-8 z-20 bg-surface border border-border rounded-xl shadow-xl py-1 min-w-36"
                          onMouseLeave={() => setMenu(null)}
                        >
                          <button className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-surface-light transition-colors" onClick={() => setMenu(null)}>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            Editar
                          </button>
                          <div className="my-1 border-t border-border"/>
                          <button onClick={() => { remover(a.id); setMenu(null); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/></svg>
                            Remover
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modalImportar && (
        <ModalImportar
          onClose={() => setModal(false)}
          onImportar={importar}
        />
      )}
    </div>
  );
}
