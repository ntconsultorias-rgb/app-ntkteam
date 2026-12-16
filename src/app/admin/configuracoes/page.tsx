"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

type Preset = {
  id: string;
  nome: string;
  aquecimento: number;
  series_prep: number;
  reps_prep: string;
  series_validas: number;
  reps_validas: string;
  intervalo: number;
  is_default: boolean;
};

const presetVazio = {
  nome: "",
  aquecimento: 0,
  series_prep: 1,
  reps_prep: "12-15",
  series_validas: 3,
  reps_validas: "10-12",
  intervalo: 90,
  is_default: false,
};

export default function ConfiguracoesPage() {
  const [presets, setPresets] = useState<Preset[]>([]);
  const [trainerId, setTrainerId] = useState<string | null>(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [form, setForm] = useState({ ...presetVazio });
  const [salvando, setSalvando] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { carregarDados(); }, []);

  async function carregarDados() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    const { data: t } = await supabase.from("trainers").select("id").eq("user_id", user.id).single();
    if (!t) { setLoading(false); return; }
    setTrainerId(t.id);
    const { data } = await supabase
      .from("series_presets")
      .select("*")
      .eq("trainer_id", t.id)
      .order("is_default", { ascending: false })
      .order("nome");
    if (data) setPresets(data as Preset[]);
    setLoading(false);
  }

  async function salvarPreset() {
    if (!form.nome.trim() || !trainerId) return;
    setSalvando(true);

    if (form.is_default) {
      await supabase.from("series_presets").update({ is_default: false }).eq("trainer_id", trainerId);
    }

    const { data, error } = await supabase.from("series_presets").insert({
      trainer_id: trainerId,
      nome: form.nome.trim(),
      aquecimento: form.aquecimento,
      series_prep: form.series_prep,
      reps_prep: form.reps_prep,
      series_validas: form.series_validas,
      reps_validas: form.reps_validas,
      intervalo: form.intervalo,
      is_default: form.is_default,
    }).select().single();

    if (!error && data) {
      await carregarDados();
      setForm({ ...presetVazio });
      setModalAberto(false);
    }
    setSalvando(false);
  }

  async function excluirPreset(id: string) {
    await supabase.from("series_presets").delete().eq("id", id);
    setPresets(prev => prev.filter(p => p.id !== id));
  }

  async function tornarPadrao(id: string) {
    if (!trainerId) return;
    await supabase.from("series_presets").update({ is_default: false }).eq("trainer_id", trainerId);
    await supabase.from("series_presets").update({ is_default: true }).eq("id", id);
    setPresets(prev => prev.map(p => ({ ...p, is_default: p.id === id })));
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-foreground">Configurações</h1>

      {/* Presets de série */}
      <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-foreground">Presets de série</h2>
            <p className="text-xs text-muted mt-0.5">Modelos rápidos de séries para aplicar nos exercícios</p>
          </div>
          <button
            onClick={() => setModalAberto(true)}
            className="h-9 px-4 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors flex items-center gap-2"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Novo preset
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-8 text-muted text-sm gap-2">
            <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
            Carregando...
          </div>
        ) : presets.length === 0 ? (
          <div className="text-center py-8 text-muted text-sm">
            <p>Nenhum preset criado.</p>
            <p className="text-xs mt-1">Crie presets para agilizar a montagem dos treinos.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {presets.map((p) => (
              <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl bg-surface-light border border-border">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-foreground text-sm">{p.nome}</span>
                    {p.is_default && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-bold border border-primary/20">PADRÃO</span>
                    )}
                  </div>
                  <p className="text-xs text-muted mt-0.5">
                    {p.aquecimento > 0 && `${p.aquecimento} aquec. · `}
                    {p.series_prep > 0 && `${p.series_prep} prep (${p.reps_prep} reps) · `}
                    {p.series_validas} trabalho ({p.reps_validas} reps) · {p.intervalo}s descanso
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {!p.is_default && (
                    <button
                      onClick={() => tornarPadrao(p.id)}
                      title="Tornar padrão"
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface transition-colors text-muted hover:text-primary"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    </button>
                  )}
                  <button
                    onClick={() => excluirPreset(p.id)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface transition-colors text-muted hover:text-red-400"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal novo preset */}
      {modalAberto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-surface rounded-2xl w-full max-w-md shadow-2xl border border-border p-6 flex flex-col gap-5">
            <h2 className="font-bold text-foreground text-lg">Novo preset de série</h2>

            {/* Nome */}
            <div>
              <label className="text-xs text-muted block mb-1.5">Nome do preset *</label>
              <input
                autoFocus
                type="text"
                value={form.nome}
                onChange={(e) => setForm(p => ({ ...p, nome: e.target.value }))}
                placeholder="ex: Hipertrofia 4x10"
                className="w-full h-10 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            {/* Séries */}
            <div>
              <label className="text-xs text-muted block mb-2">Séries</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Aquecimento", key: "aquecimento", color: "bg-green-100 text-green-700" },
                  { label: "Preparatórias", key: "series_prep", color: "bg-yellow-100 text-yellow-700" },
                  { label: "Trabalho", key: "series_validas", color: "bg-blue-100 text-blue-700" },
                ].map(({ label, key, color }) => (
                  <div key={key}>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${color} block mb-1.5 text-center`}>{label}</span>
                    <input
                      type="number"
                      min={0}
                      value={(form as Record<string, unknown>)[key] as number}
                      onChange={(e) => setForm(p => ({ ...p, [key]: Number(e.target.value) }))}
                      className="w-full h-9 px-2 rounded-lg border border-border bg-surface-light text-sm text-foreground text-center focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Reps */}
            <div>
              <label className="text-xs text-muted block mb-2">Repetições</label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted block mb-1">Séries de trabalho</label>
                  <input
                    type="text"
                    value={form.reps_validas}
                    onChange={(e) => setForm(p => ({ ...p, reps_validas: e.target.value }))}
                    placeholder="ex: 10-12"
                    className="w-full h-9 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted block mb-1">Prep./Aquecimento</label>
                  <input
                    type="text"
                    value={form.reps_prep}
                    onChange={(e) => setForm(p => ({ ...p, reps_prep: e.target.value }))}
                    placeholder="ex: 12-15"
                    className="w-full h-9 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Intervalo */}
            <div>
              <label className="text-xs text-muted block mb-2">Intervalo de descanso</label>
              <div className="flex gap-2 flex-wrap">
                {[30, 45, 60, 90, 120, 150, 180].map((seg) => (
                  <button
                    key={seg}
                    onClick={() => setForm(p => ({ ...p, intervalo: seg }))}
                    className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors ${form.intervalo === seg ? "bg-primary border-primary text-white" : "border-border text-muted hover:border-primary hover:text-primary"}`}
                  >
                    {seg < 60 ? `${seg}s` : `${seg / 60}min${seg % 60 ? `${seg % 60}s` : ""}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Padrão */}
            <label className="flex items-center gap-3 cursor-pointer">
              <div
                onClick={() => setForm(p => ({ ...p, is_default: !p.is_default }))}
                className={`w-10 h-5 rounded-full transition-colors relative ${form.is_default ? "bg-primary" : "bg-surface-light border border-border"}`}
              >
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.is_default ? "translate-x-5" : "translate-x-0.5"}`} />
              </div>
              <span className="text-sm text-foreground">Definir como preset padrão</span>
            </label>

            <div className="flex gap-2 pt-1">
              <button onClick={() => { setModalAberto(false); setForm({ ...presetVazio }); }} className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:bg-surface-light transition-colors">
                Cancelar
              </button>
              <button
                onClick={salvarPreset}
                disabled={!form.nome.trim() || salvando}
                className="flex-1 h-10 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {salvando ? (
                  <><svg className="animate-spin" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg> Salvando...</>
                ) : "Salvar preset"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
