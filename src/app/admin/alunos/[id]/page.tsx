"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Aluno = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  data_nascimento: string | null;
  genero: string | null;
  altura: number | null;
  peso: number | null;
  objetivo: string | null;
  nivel_condicionamento: string | null;
  observacoes: string | null;
  active: boolean;
  contrato_tipo: string | null;
  contrato_inicio: string | null;
  contrato_fim: string | null;
  contrato_aviso_dias: number | null;
  plano_treino: boolean;
  treino_inicio: string | null;
  treino_fim: string | null;
  plano_dieta: boolean;
  dieta_inicio: string | null;
  dieta_fim: string | null;
};

function calcIdade(dataNasc: string | null): number | null {
  if (!dataNasc) return null;
  const nasc = new Date(dataNasc);
  const hoje = new Date();
  let idade = hoje.getFullYear() - nasc.getFullYear();
  const m = hoje.getMonth() - nasc.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) idade--;
  return idade;
}

function calcIMC(altura: number | null, peso: number | null): string | null {
  if (!altura || !peso) return null;
  return (peso / ((altura / 100) ** 2)).toFixed(1);
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function diasRestantes(fim: string | null): number | null {
  if (!fim) return null;
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const f = new Date(fim + "T00:00:00");
  return Math.round((f.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
}

function contratoPercent(inicio: string | null, fim: string | null): number {
  if (!inicio || !fim) return 0;
  const s = new Date(inicio + "T00:00:00").getTime();
  const e = new Date(fim   + "T00:00:00").getTime();
  const h = Date.now();
  return Math.min(100, Math.max(0, Math.round(((h - s) / (e - s)) * 100)));
}

const avatarColors = ["bg-purple-500", "bg-blue-500", "bg-green-500", "bg-orange-500", "bg-pink-500"];

type Tab = "geral" | "treino" | "dieta" | "historico";
type Log = { id: string; exercise_name: string; logged_at: string; weight_kg: number; reps_done: string; sets_done: number };

export default function PerfilAlunoPage() {
  const { id } = useParams<{ id: string }>();
  const [aluno, setAluno] = useState<Aluno | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [tab, setTab] = useState<Tab>("geral");

  // Treinos do aluno
  type PlanoTreino = { id: string; name: string; active: boolean };
  const [planosTreino, setPlanosTreino] = useState<PlanoTreino[]>([]);
  const [loadingTreinos, setLoadingTreinos] = useState(false);

  // Excluir ficha
  const [confirmarExcluirPlano, setConfirmarExcluirPlano] = useState<PlanoTreino | null>(null);
  const [excluindoPlano, setExcluindoPlano] = useState(false);

  // Histórico / cargas
  const [logs, setLogs] = useState<Log[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [viewMode, setViewMode] = useState<"grafico" | "planilha">("grafico");
  const [modalLancar, setModalLancar] = useState(false);
  const [buscaEx, setBuscaEx] = useState("");
  const [salvandoLog, setSalvandoLog] = useState(false);
  const [formLog, setFormLog] = useState({
    exercise_name: "",
    logged_at: new Date().toISOString().split("T")[0],
    weight_kg: "",
    reps_done: "10",
    sets_done: "3",
  });

  useEffect(() => {
    async function buscar() {
      const { data } = await supabase.from("students").select("*").eq("id", id).single();
      setAluno(data);
      setCarregando(false);
    }
    buscar();
  }, [id]);

  useEffect(() => {
    if (tab === "treino") fetchPlanosTreino();
    if (tab === "historico") fetchLogs();
  }, [tab]);

  async function fetchPlanosTreino() {
    setLoadingTreinos(true);
    const { data } = await supabase
      .from("workout_plans")
      .select("id, name, active")
      .eq("student_id", id)
      .order("created_at", { ascending: false });
    setPlanosTreino(data ?? []);
    setLoadingTreinos(false);
  }

  async function fetchLogs() {
    setLoadingLogs(true);
    const { data } = await supabase
      .from("workout_logs")
      .select("id, exercise_name, logged_at, weight_kg, reps_done, sets_done")
      .eq("student_id", id)
      .not("exercise_name", "is", null)
      .order("logged_at", { ascending: true });
    setLogs(data ?? []);
    setLoadingLogs(false);
  }

  async function excluirPlano(plano: PlanoTreino) {
    setExcluindoPlano(true);
    await supabase.from("workout_plans").delete().eq("id", plano.id);
    setPlanosTreino(prev => prev.filter(p => p.id !== plano.id));
    setExcluindoPlano(false);
    setConfirmarExcluirPlano(null);
  }

  async function salvarLog() {
    if (!formLog.exercise_name || !formLog.weight_kg) return;
    setSalvandoLog(true);
    await supabase.from("workout_logs").insert({
      student_id: id,
      exercise_name: formLog.exercise_name,
      logged_at: formLog.logged_at,
      weight_kg: parseFloat(formLog.weight_kg),
      reps_done: formLog.reps_done,
      sets_done: parseInt(formLog.sets_done),
    });
    setSalvandoLog(false);
    setModalLancar(false);
    setBuscaEx("");
    setFormLog({ exercise_name: "", logged_at: new Date().toISOString().split("T")[0], weight_kg: "", reps_done: "10", sets_done: "3" });
    fetchLogs();
  }

  // Agrupa logs por exercício
  function groupByExercise(logs: Log[]): Record<string, Log[]> {
    return logs.reduce<Record<string, Log[]>>((acc, l) => {
      const k = l.exercise_name ?? "";
      if (!acc[k]) acc[k] = [];
      acc[k].push(l);
      return acc;
    }, {});
  }

  // Gráfico SVG simples
  function MiniChart({ data }: { data: Log[] }) {
    if (data.length < 2) {
      const single = data[0];
      return (
        <div className="flex items-center justify-center h-24 text-muted text-xs">
          {single ? `${single.weight_kg} kg em ${formatDate(single.logged_at)}` : "Sem dados"}
        </div>
      );
    }
    const W = 480, H = 120, PL = 48, PR = 16, PT = 12, PB = 32;
    const cW = W - PL - PR, cH = H - PT - PB;
    const weights = data.map(d => Number(d.weight_kg));
    const minW = Math.min(...weights), maxW = Math.max(...weights);
    const range = maxW - minW || 1;
    const pts = data.map((d, i) => {
      const x = PL + (i / (data.length - 1)) * cW;
      const y = PT + (1 - (Number(d.weight_kg) - minW) / range) * cH;
      return { x, y, d };
    });
    const polyline = pts.map(p => `${p.x},${p.y}`).join(" ");
    // ticks y
    const yTicks = [minW, Math.round((minW + maxW) / 2), maxW];
    // ticks x (mostrar só 4 datas no máximo)
    const step = Math.max(1, Math.floor(data.length / 4));
    const xLabels = data.filter((_, i) => i % step === 0 || i === data.length - 1);
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-28">
        {/* grid */}
        {yTicks.map(v => {
          const y = PT + (1 - (v - minW) / range) * cH;
          return <g key={v}>
            <line x1={PL} y1={y} x2={W - PR} y2={y} stroke="currentColor" strokeOpacity={0.1} strokeWidth={1} className="text-muted"/>
            <text x={PL - 4} y={y + 4} textAnchor="end" fontSize={10} fill="currentColor" className="text-muted" opacity={0.6}>{v}kg</text>
          </g>;
        })}
        {/* linha */}
        <polyline points={polyline} fill="none" stroke="currentColor" strokeWidth={2} className="text-primary" strokeLinejoin="round" strokeLinecap="round"/>
        {/* pontos */}
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={3} fill="currentColor" className="text-primary"/>
        ))}
        {/* labels x */}
        {xLabels.map((d, i) => {
          const idx = data.indexOf(d);
          const x = PL + (idx / (data.length - 1)) * cW;
          const [y2, m2, d2] = d.logged_at.split("-");
          return <text key={i} x={x} y={H - 4} textAnchor="middle" fontSize={9} fill="currentColor" opacity={0.5}>{d2}/{m2}</text>;
        })}
      </svg>
    );
  }

  if (carregando) {
    return (
      <div className="flex items-center justify-center h-64 text-muted text-sm">
        Carregando...
      </div>
    );
  }

  if (!aluno) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-muted text-sm">Aluno não encontrado.</p>
        <Link href="/admin/alunos" className="text-primary text-sm hover:underline">← Voltar para lista</Link>
      </div>
    );
  }

  const idade   = calcIdade(aluno.data_nascimento);
  const imc     = calcIMC(aluno.altura, aluno.peso);
  const avatarCor = avatarColors[aluno.name.charCodeAt(0) % avatarColors.length];

  const diasContrato = diasRestantes(aluno.contrato_fim);
  const percContrato = contratoPercent(aluno.contrato_inicio, aluno.contrato_fim);
  const avisoDias    = aluno.contrato_aviso_dias ?? 7;

  const diasTreino   = diasRestantes(aluno.treino_fim);
  const diasDieta    = diasRestantes(aluno.dieta_fim);

  return (
    <div className="flex flex-col gap-6">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted">
        <Link href="/admin/alunos" className="hover:text-foreground transition-colors">Alunos</Link>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        <span className="text-foreground">{aluno.name}</span>
      </div>

      {/* Header */}
      <div className="bg-surface border border-border rounded-xl p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl ${avatarCor} flex items-center justify-center shrink-0`}>
              <span className="text-2xl font-bold text-white">{aluno.name.charAt(0)}</span>
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl font-bold text-foreground">{aluno.name}</h1>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                  aluno.active
                    ? "bg-green-500/15 text-green-400 border-green-500/20"
                    : "bg-border text-muted border-border"
                }`}>
                  {aluno.active ? "Ativo" : "Inativo"}
                </span>
              </div>
              <div className="flex items-center gap-4 mt-1 flex-wrap">
                {aluno.email && <span className="text-sm text-muted">{aluno.email}</span>}
                {aluno.phone && (
                  <a
                    href={`https://wa.me/${aluno.phone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sm text-green-400 hover:text-green-300 transition-colors"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    {aluno.phone}
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/notificacoes/nova"
              className="flex items-center gap-2 h-9 px-4 rounded-lg border border-border text-sm text-muted hover:bg-surface-light hover:text-foreground transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              Notificar
            </Link>
            <Link
              href={`/admin/alunos/${aluno.id}/editar`}
              className="flex items-center gap-2 h-9 px-4 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Editar dados
            </Link>
          </div>
        </div>

        {/* Dados físicos */}
        <div className="mt-5 pt-5 border-t border-border grid grid-cols-2 sm:grid-cols-5 gap-4">
          {[
            { label: "Idade",    valor: idade   ? `${idade} anos`     : "—" },
            { label: "Altura",   valor: aluno.altura ? `${aluno.altura} cm` : "—" },
            { label: "Peso",     valor: aluno.peso   ? `${aluno.peso} kg`   : "—" },
            { label: "IMC",      valor: imc ?? "—" },
            { label: "Objetivo", valor: aluno.objetivo ?? "—" },
          ].map(item => (
            <div key={item.label} className="flex flex-col gap-0.5">
              <span className="text-xs text-muted">{item.label}</span>
              <span className="text-sm font-semibold text-foreground">{item.valor}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        {([
          { id: "geral",     label: "Visão geral" },
          { id: "treino",    label: "Treino" },
          { id: "dieta",     label: "Dieta" },
          { id: "historico", label: "Histórico" },
        ] as { id: Tab; label: string }[]).map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-5 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === t.id ? "border-primary text-primary" : "border-transparent text-muted hover:text-foreground"
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Visão Geral ── */}
      {tab === "geral" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {/* Contrato */}
          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-foreground uppercase tracking-wide">Contrato</h2>
              {aluno.contrato_tipo && <span className="text-xs text-muted">Plano {aluno.contrato_tipo}</span>}
            </div>
            {aluno.contrato_inicio || aluno.contrato_fim ? (
              <>
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Período</span>
                    <span className="text-foreground">{formatDate(aluno.contrato_inicio)} → {formatDate(aluno.contrato_fim)}</span>
                  </div>
                  {diasContrato !== null && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted">Dias restantes</span>
                      <span className={`font-semibold ${diasContrato <= avisoDias ? "text-yellow-400" : "text-green-400"}`}>
                        {diasContrato > 0 ? `${diasContrato} dias` : "Vencido"}
                      </span>
                    </div>
                  )}
                  {aluno.contrato_inicio && aluno.contrato_fim && (
                    <div className="mt-1">
                      <div className="w-full h-2 rounded-full bg-border overflow-hidden">
                        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percContrato}%` }} />
                      </div>
                      <div className="flex justify-between text-xs text-muted mt-1">
                        <span>{formatDate(aluno.contrato_inicio)}</span>
                        <span>{percContrato}% concluído</span>
                        <span>{formatDate(aluno.contrato_fim)}</span>
                      </div>
                    </div>
                  )}
                </div>
                {diasContrato !== null && diasContrato <= avisoDias && diasContrato >= 0 && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-xs text-yellow-400">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                    </svg>
                    Vence em {diasContrato} dias — considere renovar
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted">Nenhum contrato registrado.</p>
            )}
          </div>

          {/* Ficha de Treino */}
          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-foreground uppercase tracking-wide">Ficha de treino</h2>
              <button onClick={() => setTab("treino")} className="text-xs text-primary hover:underline">Ver ficha</button>
            </div>
            {aluno.plano_treino && aluno.treino_inicio ? (
              <>
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Período</span>
                    <span className="text-foreground">{formatDate(aluno.treino_inicio)} → {formatDate(aluno.treino_fim)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Status</span>
                    <span className={`font-semibold ${diasTreino !== null && diasTreino < 0 ? "text-red-400" : "text-green-400"}`}>
                      {diasTreino !== null && diasTreino < 0
                        ? `Vencida (há ${Math.abs(diasTreino)} dias)`
                        : "Vigente"}
                    </span>
                  </div>
                </div>
                {diasTreino !== null && diasTreino < 0 && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    Ficha vencida — prescrever nova ficha de treino
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted">Nenhuma ficha de treino prescrita.</p>
            )}
            <Link
              href="/admin/treinos"
              className="flex items-center justify-center gap-2 h-9 rounded-lg border border-dashed border-border text-sm text-muted hover:border-primary hover:text-primary transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Prescrever nova ficha
            </Link>
          </div>

          {/* Ficha de Dieta */}
          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-foreground uppercase tracking-wide">Ficha de dieta</h2>
              <button onClick={() => setTab("dieta")} className="text-xs text-primary hover:underline">Ver ficha</button>
            </div>
            {aluno.plano_dieta && aluno.dieta_inicio ? (
              <>
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Período</span>
                    <span className="text-foreground">{formatDate(aluno.dieta_inicio)} → {formatDate(aluno.dieta_fim)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Status</span>
                    <span className={`font-semibold ${diasDieta !== null && diasDieta < 0 ? "text-red-400" : "text-green-400"}`}>
                      {diasDieta !== null && diasDieta < 0
                        ? `Vencida (há ${Math.abs(diasDieta)} dias)`
                        : "Vigente"}
                    </span>
                  </div>
                </div>
                {diasDieta !== null && diasDieta < 0 && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    Dieta vencida — prescrever nova ficha
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted">Nenhuma dieta prescrita.</p>
            )}
            <Link
              href="/admin/dietas"
              className="flex items-center justify-center gap-2 h-9 rounded-lg border border-dashed border-border text-sm text-muted hover:border-primary hover:text-primary transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Prescrever nova dieta
            </Link>
          </div>

          {/* Observações */}
          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-3">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wide">Observações</h2>
            <p className="text-sm text-muted leading-relaxed">
              {aluno.observacoes || "Nenhuma observação registrada."}
            </p>
          </div>
        </div>
      )}

      {/* ── Treino ── */}
      {tab === "treino" && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wide">Fichas de treino</h2>
            <Link
              href="/admin/treinos"
              className="flex items-center gap-2 h-9 px-4 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Nova ficha
            </Link>
          </div>

          {loadingTreinos ? (
            <div className="flex items-center justify-center h-24 text-muted text-sm">Carregando...</div>
          ) : planosTreino.length === 0 ? (
            <div className="bg-surface border border-border rounded-xl p-10 flex flex-col items-center gap-3 text-center">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
                <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z"/>
              </svg>
              <p className="text-sm font-medium text-foreground">Nenhuma ficha prescrita</p>
              <p className="text-xs text-muted">Crie uma ficha de treino e vincule a este aluno.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {planosTreino.map(plano => (
                <div key={plano.id} className="bg-surface border border-border rounded-xl px-5 py-4 flex items-center justify-between hover:border-primary/50 hover:bg-surface-light transition-colors group">
                  <Link href={`/admin/treinos/${plano.id}`} className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                        <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z"/>
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{plano.name}</p>
                      <span className={`text-xs font-medium ${plano.active ? "text-green-400" : "text-muted"}`}>
                        {plano.active ? "Ativa" : "Inativa"}
                      </span>
                    </div>
                  </Link>
                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <Link href={`/admin/treinos/${plano.id}`} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-primary/10 text-muted hover:text-primary transition-colors">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="9 18 15 12 9 6"/>
                      </svg>
                    </Link>
                    <button
                      onClick={() => setConfirmarExcluirPlano(plano)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-500/10 text-muted hover:text-red-400 transition-colors"
                      title="Excluir ficha"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/>
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Dieta ── */}
      {tab === "dieta" && (
        <div className="bg-surface border border-border rounded-xl p-8 flex flex-col items-center gap-3 text-center">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          <p className="text-sm font-medium text-foreground">Nenhuma dieta prescrita</p>
          <p className="text-xs text-muted">Crie uma dieta na seção Dietas e vincule a este aluno.</p>
          <Link href="/admin/dietas" className="mt-2 h-9 px-5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors flex items-center gap-2">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Ir para Dietas
          </Link>
        </div>
      )}

      {/* ── Histórico ── */}
      {tab === "historico" && (
        <div className="flex flex-col gap-5">

          {/* Header do histórico */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1 p-1 bg-surface border border-border rounded-lg">
              <button
                onClick={() => setViewMode("grafico")}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === "grafico" ? "bg-primary text-white" : "text-muted hover:text-foreground"
                }`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                </svg>
                Gráfico
              </button>
              <button
                onClick={() => setViewMode("planilha")}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === "planilha" ? "bg-primary text-white" : "text-muted hover:text-foreground"
                }`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/>
                </svg>
                Planilha
              </button>
            </div>
            <button
              onClick={() => setModalLancar(true)}
              className="flex items-center gap-2 h-9 px-4 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Lançar carga
            </button>
          </div>

          {loadingLogs ? (
            <div className="flex items-center justify-center h-32 text-muted text-sm">Carregando histórico...</div>
          ) : logs.length === 0 ? (
            <div className="bg-surface border border-border rounded-xl p-10 flex flex-col items-center gap-3 text-center">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
              <p className="text-sm font-medium text-foreground">Nenhum registro ainda</p>
              <p className="text-xs text-muted">Lance a primeira carga para começar a acompanhar a evolução.</p>
            </div>
          ) : viewMode === "grafico" ? (
            /* ── GRÁFICO ── */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {Object.entries(groupByExercise(logs)).map(([exName, exLogs]) => {
                const ultimo = exLogs[exLogs.length - 1];
                const primeiro = exLogs[0];
                const diff = exLogs.length > 1 ? Number(ultimo.weight_kg) - Number(primeiro.weight_kg) : 0;
                return (
                  <div key={exName} className="bg-surface border border-border rounded-xl p-4 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-foreground leading-tight">{exName}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        {exLogs.length > 1 && (
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            diff > 0 ? "text-green-400 bg-green-500/10" : diff < 0 ? "text-red-400 bg-red-500/10" : "text-muted bg-border/50"
                          }`}>
                            {diff > 0 ? "+" : ""}{diff.toFixed(1)} kg
                          </span>
                        )}
                        <span className="text-xs text-muted">{exLogs.length} treino{exLogs.length !== 1 ? "s" : ""}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted">
                      <span>Máx: <span className="text-foreground font-semibold">{Math.max(...exLogs.map(l => Number(l.weight_kg)))} kg</span></span>
                      <span>Último: <span className="text-foreground font-semibold">{ultimo.weight_kg} kg</span></span>
                    </div>
                    <MiniChart data={exLogs} />
                  </div>
                );
              })}
            </div>
          ) : (
            /* ── PLANILHA ── */
            (() => {
              const grouped = groupByExercise(logs);
              const allDates = [...new Set(logs.map(l => l.logged_at))].sort();
              const exercises = Object.keys(grouped);
              return (
                <div className="bg-surface border border-border rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left px-4 py-3 text-xs font-bold text-muted uppercase tracking-wide whitespace-nowrap sticky left-0 bg-surface z-10 min-w-[160px]">
                            Exercício
                          </th>
                          {allDates.map(d => (
                            <th key={d} className="text-center px-3 py-3 text-xs font-medium text-muted whitespace-nowrap min-w-[80px]">
                              {formatDate(d)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {exercises.map((exName, i) => {
                          const byDate: Record<string, Log> = {};
                          grouped[exName].forEach(l => { byDate[l.logged_at] = l; });
                          const vals = grouped[exName].map(l => Number(l.weight_kg));
                          const maxVal = Math.max(...vals);
                          return (
                            <tr key={exName} className={`border-b border-border/50 ${i % 2 === 0 ? "" : "bg-surface-light/30"}`}>
                              <td className="px-4 py-3 text-xs font-medium text-foreground sticky left-0 z-10 bg-surface">
                                <span className={i % 2 === 0 ? "bg-surface" : "bg-surface"}>{exName}</span>
                              </td>
                              {allDates.map(d => {
                                const entry = byDate[d];
                                if (!entry) return <td key={d} className="text-center px-3 py-3 text-muted text-xs">—</td>;
                                const isMax = Number(entry.weight_kg) === maxVal && vals.length > 1;
                                return (
                                  <td key={d} className="text-center px-3 py-3">
                                    <span className={`font-semibold text-xs ${isMax ? "text-primary" : "text-foreground"}`}>
                                      {entry.weight_kg} kg
                                    </span>
                                    <div className="text-muted text-[10px] mt-0.5">{entry.sets_done}x{entry.reps_done}</div>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="px-4 py-2 border-t border-border flex items-center gap-3 text-xs text-muted">
                    <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-primary inline-block"/>{`máximo registrado`}</span>
                    <span>formato: séries × reps</span>
                  </div>
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* ── Modal: Confirmar exclusão de ficha ── */}
      {confirmarExcluirPlano && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setConfirmarExcluirPlano(null)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"/>
          <div className="relative bg-surface border border-border rounded-2xl w-full max-w-sm shadow-2xl p-6 flex flex-col gap-5" onClick={e => e.stopPropagation()}>
            <div className="flex flex-col gap-2">
              <h2 className="text-base font-bold text-foreground">Excluir ficha</h2>
              <p className="text-sm text-muted">
                Tem certeza que deseja excluir <span className="text-foreground font-medium">"{confirmarExcluirPlano.name}"</span>? Esta ação não pode ser desfeita.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmarExcluirPlano(null)}
                className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:bg-surface-light hover:text-foreground transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => excluirPlano(confirmarExcluirPlano)}
                disabled={excluindoPlano}
                className="flex-1 h-10 rounded-lg bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {excluindoPlano ? "Excluindo..." : "Excluir"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Lançar carga ── */}
      {modalLancar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setModalLancar(false)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"/>
          <div className="relative bg-surface border border-border rounded-2xl w-full max-w-md shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-base font-bold text-foreground">Lançar carga</h2>
              <button onClick={() => setModalLancar(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-light text-muted hover:text-foreground transition-colors">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <div className="flex flex-col gap-4 p-6">
              {/* Exercício */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted uppercase tracking-wide">Exercício</label>
                <input
                  type="text"
                  placeholder="Nome do exercício..."
                  value={buscaEx || formLog.exercise_name}
                  onChange={e => {
                    setBuscaEx(e.target.value);
                    setFormLog(f => ({ ...f, exercise_name: e.target.value }));
                  }}
                  className="h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors"
                />
                {/* Sugestões de exercícios já usados */}
                {buscaEx && logs.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {[...new Set(logs.map(l => l.exercise_name))].filter(n => n.toLowerCase().includes(buscaEx.toLowerCase())).slice(0, 5).map(n => (
                      <button
                        key={n}
                        onClick={() => { setFormLog(f => ({ ...f, exercise_name: n })); setBuscaEx(""); }}
                        className="text-xs px-2.5 py-1 rounded-full bg-surface-light border border-border text-foreground hover:border-primary transition-colors"
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Data */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted uppercase tracking-wide">Data</label>
                <input
                  type="date"
                  value={formLog.logged_at}
                  onChange={e => setFormLog(f => ({ ...f, logged_at: e.target.value }))}
                  className="h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              {/* Carga + Séries + Reps */}
              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted uppercase tracking-wide">Carga (kg)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    placeholder="0"
                    value={formLog.weight_kg}
                    onChange={e => setFormLog(f => ({ ...f, weight_kg: e.target.value }))}
                    className="h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted uppercase tracking-wide">Séries</label>
                  <input
                    type="number"
                    min="1"
                    value={formLog.sets_done}
                    onChange={e => setFormLog(f => ({ ...f, sets_done: e.target.value }))}
                    className="h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted uppercase tracking-wide">Reps</label>
                  <input
                    type="text"
                    placeholder="10"
                    value={formLog.reps_done}
                    onChange={e => setFormLog(f => ({ ...f, reps_done: e.target.value }))}
                    className="h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 px-6 pb-6">
              <button
                onClick={() => setModalLancar(false)}
                className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:bg-surface-light hover:text-foreground transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={salvarLog}
                disabled={salvandoLog || !formLog.exercise_name || !formLog.weight_kg}
                className="flex-1 h-10 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {salvandoLog ? "Salvando..." : "Salvar"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
