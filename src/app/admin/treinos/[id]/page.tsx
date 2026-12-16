"use client";

import { useRef, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const DIAS_SEMANA = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

const BANCO_EXERCICIOS = [
  // Posterior de coxa
  { nome: "Mesa flexora", grupo: "Posterior de coxa" },
  { nome: "Cadeira flexora", grupo: "Posterior de coxa" },
  { nome: "Leg curl sentado", grupo: "Posterior de coxa" },
  { nome: "Leg curl deitado", grupo: "Posterior de coxa" },
  { nome: "Leg curl em pé unilateral", grupo: "Posterior de coxa" },
  { nome: "Stiff com barra", grupo: "Posterior de coxa" },
  { nome: "Stiff com halter", grupo: "Posterior de coxa" },
  { nome: "Stiff unilateral com halter", grupo: "Posterior de coxa" },
  { nome: "Deadlift romeno", grupo: "Posterior de coxa" },
  { nome: "Bom dia com barra", grupo: "Posterior de coxa" },
  { nome: "Flexão nórdica", grupo: "Posterior de coxa" },
  // Quadríceps
  { nome: "Agachamento livre", grupo: "Quadríceps" },
  { nome: "Agachamento no smith", grupo: "Quadríceps" },
  { nome: "Agachamento frontal com barra", grupo: "Quadríceps" },
  { nome: "Agachamento búlgaro", grupo: "Quadríceps" },
  { nome: "Agachamento sumô", grupo: "Quadríceps" },
  { nome: "Agachamento goblet", grupo: "Quadríceps" },
  { nome: "Leg press 45°", grupo: "Quadríceps" },
  { nome: "Leg press horizontal", grupo: "Quadríceps" },
  { nome: "Cadeira extensora", grupo: "Quadríceps" },
  { nome: "Extensora unilateral", grupo: "Quadríceps" },
  { nome: "Hack squat", grupo: "Quadríceps" },
  { nome: "Avanço com halter", grupo: "Quadríceps" },
  { nome: "Avanço no smith", grupo: "Quadríceps" },
  { nome: "Passada alternada com halter", grupo: "Quadríceps" },
  // Glúteo máximo
  { nome: "Hip Thrust com barra", grupo: "Glúteo máximo" },
  { nome: "Hip Thrust com halter", grupo: "Glúteo máximo" },
  { nome: "Elevação pélvica na máquina", grupo: "Glúteo máximo" },
  { nome: "Elevação pélvica unilateral", grupo: "Glúteo máximo" },
  { nome: "Glúteo no cross (coice)", grupo: "Glúteo máximo" },
  { nome: "Glúteo 4 apoios na máquina", grupo: "Glúteo máximo" },
  { nome: "Coice com elástico em 4 apoios", grupo: "Glúteo máximo" },
  { nome: "Leg press pés altos", grupo: "Glúteo máximo" },
  { nome: "Agachamento profundo", grupo: "Glúteo máximo" },
  { nome: "Deadlift convencional", grupo: "Glúteo máximo" },
  { nome: "Passada reversa", grupo: "Glúteo máximo" },
  // Glúteo médio
  { nome: "Cadeira abdutora", grupo: "Glúteo médio" },
  { nome: "Cadeira abdutora 90°", grupo: "Glúteo médio" },
  { nome: "Abdução no cross em pé", grupo: "Glúteo médio" },
  { nome: "Abdução em pé na polia baixa", grupo: "Glúteo médio" },
  { nome: "Abdução deitada com elástico", grupo: "Glúteo médio" },
  { nome: "Clamshell com elástico", grupo: "Glúteo médio" },
  { nome: "Monster walk com elástico", grupo: "Glúteo médio" },
  { nome: "Agachamento lateral com elástico", grupo: "Glúteo médio" },
  { nome: "Elevação lateral de quadril", grupo: "Glúteo médio" },
  // Panturrilha
  { nome: "Panturrilha em pé", grupo: "Panturrilha" },
  { nome: "Panturrilha sentado", grupo: "Panturrilha" },
  { nome: "Panturrilha unilateral em pé", grupo: "Panturrilha" },
  { nome: "Panturrilha no leg press", grupo: "Panturrilha" },
  { nome: "Panturrilha na máquina em pé", grupo: "Panturrilha" },
  { nome: "Panturrilha no smith", grupo: "Panturrilha" },
  // Adutores
  { nome: "Cadeira adutora", grupo: "Adutores" },
  { nome: "Adução na polia baixa em pé", grupo: "Adutores" },
  { nome: "Adução deitada com elástico", grupo: "Adutores" },
  { nome: "Agachamento sumô com halter", grupo: "Adutores" },
  { nome: "Passada lateral", grupo: "Adutores" },
  { nome: "Copenhagen plank", grupo: "Adutores" },
  // Latíssimo
  { nome: "Pulldown na polia (barra larga)", grupo: "Latíssimo" },
  { nome: "Pulldown triângulo", grupo: "Latíssimo" },
  { nome: "Pulldown supinado", grupo: "Latíssimo" },
  { nome: "Pulldown unilateral na polia", grupo: "Latíssimo" },
  { nome: "Remada baixa na polia (triângulo)", grupo: "Latíssimo" },
  { nome: "Remada baixa com barra", grupo: "Latíssimo" },
  { nome: "Remada unilateral com halter", grupo: "Latíssimo" },
  { nome: "Remada curvada com barra", grupo: "Latíssimo" },
  { nome: "Remada curvada supinada", grupo: "Latíssimo" },
  { nome: "Remada cavalinho (T-bar row)", grupo: "Latíssimo" },
  { nome: "Barra fixa (pull-up)", grupo: "Latíssimo" },
  { nome: "Chin-up (barra supinada)", grupo: "Latíssimo" },
  { nome: "Pullover com halter", grupo: "Latíssimo" },
  { nome: "Pullover na polia", grupo: "Latíssimo" },
  // Upper back
  { nome: "Remada na máquina", grupo: "Upper back" },
  { nome: "Remada alta na polia", grupo: "Upper back" },
  { nome: "Face pull na polia", grupo: "Upper back" },
  { nome: "Face pull com corda", grupo: "Upper back" },
  { nome: "Crucifixo invertido com halter", grupo: "Upper back" },
  { nome: "Peck deck invertido", grupo: "Upper back" },
  { nome: "Encolhimento com barra (shrug)", grupo: "Upper back" },
  { nome: "Encolhimento com halter", grupo: "Upper back" },
  { nome: "Superman no banco", grupo: "Upper back" },
  // Lombares
  { nome: "Hiperextensão lombar no banco", grupo: "Lombares" },
  { nome: "Hiperextensão no aparelho 45°", grupo: "Lombares" },
  { nome: "Superman deitado", grupo: "Lombares" },
  { nome: "Deadlift sumo", grupo: "Lombares" },
  { nome: "Bom dia com barra", grupo: "Lombares" },
  // Deltóide anterior
  { nome: "Desenvolvimento com barra (frontal)", grupo: "Deltóide anterior" },
  { nome: "Desenvolvimento com halter", grupo: "Deltóide anterior" },
  { nome: "Desenvolvimento Arnold", grupo: "Deltóide anterior" },
  { nome: "Desenvolvimento no smith", grupo: "Deltóide anterior" },
  { nome: "Press militar com barra", grupo: "Deltóide anterior" },
  { nome: "Elevação frontal com halter", grupo: "Deltóide anterior" },
  { nome: "Elevação frontal com barra", grupo: "Deltóide anterior" },
  { nome: "Elevação frontal na polia baixa", grupo: "Deltóide anterior" },
  // Deltóide lateral
  { nome: "Elevação lateral com halter", grupo: "Deltóide lateral" },
  { nome: "Elevação lateral sentado com halter", grupo: "Deltóide lateral" },
  { nome: "Elevação lateral na polia", grupo: "Deltóide lateral" },
  { nome: "Elevação lateral unilateral na polia", grupo: "Deltóide lateral" },
  { nome: "Elevação lateral na máquina", grupo: "Deltóide lateral" },
  { nome: "Upright row com barra", grupo: "Deltóide lateral" },
  { nome: "Upright row com halter", grupo: "Deltóide lateral" },
  // Deltóide posterior
  { nome: "Crucifixo invertido (posterior)", grupo: "Deltóide posterior" },
  { nome: "Elevação posterior com halter", grupo: "Deltóide posterior" },
  { nome: "Remada alta aberta", grupo: "Deltóide posterior" },
  { nome: "W raise com halter", grupo: "Deltóide posterior" },
  // Peito
  { nome: "Supino reto com barra", grupo: "Peito" },
  { nome: "Supino reto com halter", grupo: "Peito" },
  { nome: "Supino inclinado com barra", grupo: "Peito" },
  { nome: "Supino inclinado com halter", grupo: "Peito" },
  { nome: "Supino declinado com barra", grupo: "Peito" },
  { nome: "Supino declinado com halter", grupo: "Peito" },
  { nome: "Supino no smith reto", grupo: "Peito" },
  { nome: "Supino no smith inclinado", grupo: "Peito" },
  { nome: "Crucifixo com halter (reto)", grupo: "Peito" },
  { nome: "Crucifixo inclinado com halter", grupo: "Peito" },
  { nome: "Crucifixo na máquina", grupo: "Peito" },
  { nome: "Peck deck (voador)", grupo: "Peito" },
  { nome: "Crossover na polia alta", grupo: "Peito" },
  { nome: "Crossover na polia baixa", grupo: "Peito" },
  { nome: "Flexão de braço", grupo: "Peito" },
  { nome: "Mergulho nas paralelas (dip)", grupo: "Peito" },
  // Tríceps
  { nome: "Tríceps na polia (corda)", grupo: "Tríceps" },
  { nome: "Tríceps na polia (barra reta)", grupo: "Tríceps" },
  { nome: "Tríceps na polia (barra V)", grupo: "Tríceps" },
  { nome: "Tríceps unilateral na polia", grupo: "Tríceps" },
  { nome: "Tríceps francês com halter", grupo: "Tríceps" },
  { nome: "Tríceps francês com barra W", grupo: "Tríceps" },
  { nome: "Tríceps francês na polia", grupo: "Tríceps" },
  { nome: "Tríceps testa com barra (skull crusher)", grupo: "Tríceps" },
  { nome: "Tríceps testa com halter", grupo: "Tríceps" },
  { nome: "Tríceps coice com halter", grupo: "Tríceps" },
  { nome: "Tríceps coice na polia", grupo: "Tríceps" },
  { nome: "Supino fechado com barra", grupo: "Tríceps" },
  { nome: "Tríceps na máquina", grupo: "Tríceps" },
  { nome: "Mergulho nas paralelas (tríceps)", grupo: "Tríceps" },
  // Bíceps
  { nome: "Rosca direta com barra", grupo: "Bíceps" },
  { nome: "Rosca direta com barra W", grupo: "Bíceps" },
  { nome: "Rosca alternada com halter", grupo: "Bíceps" },
  { nome: "Rosca simultânea com halter", grupo: "Bíceps" },
  { nome: "Rosca scott com barra", grupo: "Bíceps" },
  { nome: "Rosca scott com halter", grupo: "Bíceps" },
  { nome: "Rosca concentrada", grupo: "Bíceps" },
  { nome: "Rosca martelo com halter", grupo: "Bíceps" },
  { nome: "Rosca martelo na polia", grupo: "Bíceps" },
  { nome: "Rosca na polia baixa", grupo: "Bíceps" },
  { nome: "Rosca 21 com barra", grupo: "Bíceps" },
  { nome: "Rosca inversa com barra", grupo: "Bíceps" },
  // Antebraço
  { nome: "Rosca punho com barra", grupo: "Antebraço" },
  { nome: "Rosca punho inversa", grupo: "Antebraço" },
  { nome: "Rotação de punho com halter", grupo: "Antebraço" },
  { nome: "Farmer's carry", grupo: "Antebraço" },
  // Abdômen
  { nome: "Abdominal crunch", grupo: "Abdômen" },
  { nome: "Crunch na polia", grupo: "Abdômen" },
  { nome: "Crunch inverso", grupo: "Abdômen" },
  { nome: "Crunch oblíquo", grupo: "Abdômen" },
  { nome: "Elevação de pernas deitado", grupo: "Abdômen" },
  { nome: "Elevação de pernas suspenso", grupo: "Abdômen" },
  { nome: "Prancha frontal", grupo: "Abdômen" },
  { nome: "Prancha lateral", grupo: "Abdômen" },
  { nome: "Abdominal oblíquo (bicicleta)", grupo: "Abdômen" },
  { nome: "Roda abdominal (ab wheel)", grupo: "Abdômen" },
  { nome: "Dead bug", grupo: "Abdômen" },
  { nome: "Hollow body", grupo: "Abdômen" },
  { nome: "Mountain climber", grupo: "Abdômen" },
  { nome: "Toque no calcanhar", grupo: "Abdômen" },
  { nome: "Abdominal na máquina", grupo: "Abdômen" },
];

type Exercicio = {
  id: string;
  nome: string;
  grupo: string;
  aquecimento: number;
  preparatorias: number;
  validas: number;
  repsValidas: string;
  repsPrep: string;
  intervalo: number;
  observacoes: string;
};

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

type Treino = {
  id: string;
  nome: string;
  exercicios: Exercicio[];
};

type ExercicioCatalogo = { nome: string; grupo: string };

export default function TreinoEditorPage() {
  const { id: planId } = useParams<{ id: string }>();

  const [nomeFicha, setNomeFicha] = useState("");
  const [alunoNome, setAlunoNome] = useState("");
  const [alunoId, setAlunoId] = useState("");
  const [treinos, setTreinos] = useState<Treino[]>([]);
  const [activeTab, setActiveTab] = useState("");
  const [loading, setLoading] = useState(true);
  const [salvo, setSalvo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [catalogo, setCatalogo] = useState<ExercicioCatalogo[]>(BANCO_EXERCICIOS);
  const tempId = useRef(0);

  // Modal configurar exercício
  const [modalEx, setModalEx] = useState<{ treinoId: string; ex: Exercicio } | null>(null);
  const [formEx, setFormEx] = useState<Exercicio | null>(null);
  const [replicarModo, setReplicarModo] = useState(false);
  const [replicarSelecionados, setReplicarSelecionados] = useState<string[]>([]);

  // Modal adicionar exercício
  const [modalAdd, setModalAdd] = useState<string | null>(null);
  const [buscaEx, setBuscaEx] = useState("");
  const [filtroGrupo, setFiltroGrupo] = useState("Todos");

  // Modal novo treino
  const [modalNovoTreino, setModalNovoTreino] = useState(false);
  const [nomeNovoTreino, setNomeNovoTreino] = useState("");
  const [tipoNovoTreino, setTipoNovoTreino] = useState<"numerico" | "dias_semana">("numerico");
  const [diaSemanaNovoTreino, setDiaSemanaNovoTreino] = useState("Segunda");

  // Cardio
  const [periodoCardio, setPeriodoCardio] = useState<"semanal" | "diario">("diario");
  const [unidadeTempo, setUnidadeTempo] = useState<"minutos" | "horas">("minutos");
  const [diasAtivos, setDiasAtivos] = useState([true, true, true, true, true, true, false]);
  const [tempos, setTempos] = useState(["30", "30", "30", "30", "30", "60", ""]);

  // Presets de série
  const [presets, setPresets] = useState<Preset[]>([]);

  useEffect(() => {
    carregarFicha();
    carregarCatalogo();
    carregarPresets();
  }, [planId]);

  async function carregarPresets() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: t } = await supabase.from("trainers").select("id").eq("user_id", user.id).single();
    if (!t) return;
    const { data } = await supabase
      .from("series_presets")
      .select("*")
      .eq("trainer_id", t.id)
      .order("is_default", { ascending: false })
      .order("nome");
    if (data) setPresets(data as Preset[]);
  }

  async function carregarCatalogo() {
    const { data: { user } } = await supabase.auth.getUser();

    // Busca exercícios públicos (do app)
    const { data: publicos } = await supabase
      .from("exercise_catalog")
      .select("name, muscle_group")
      .is("trainer_id", null)
      .order("muscle_group")
      .order("name");

    // Busca exercícios do trainer logado
    let proprios: { name: string; muscle_group: string }[] = [];
    if (user) {
      const { data: t } = await supabase.from("trainers").select("id").eq("user_id", user.id).single();
      if (t) {
        const { data } = await supabase
          .from("exercise_catalog")
          .select("name, muscle_group")
          .eq("trainer_id", t.id)
          .order("muscle_group")
          .order("name");
        proprios = data ?? [];
      }
    }

    const todos = [...(publicos ?? []), ...proprios];
    if (todos.length > 0) {
      // Remove duplicatas por nome
      const uniq = Array.from(new Map(todos.map(e => [e.name, e])).values());
      uniq.sort((a, b) => a.name.localeCompare(b.name));
      setCatalogo(uniq.map(e => ({ nome: e.name, grupo: e.muscle_group })));
    }
  }

  async function carregarFicha(preserveTabIndex?: number) {
    setLoading(true);

    const { data: plan } = await supabase
      .from("workout_plans")
      .select("id, name, active, student_id, students(name)")
      .eq("id", planId)
      .single();

    if (!plan) { setLoading(false); return; }

    setNomeFicha(plan.name);
    setAlunoId(plan.student_id ?? "");
    setAlunoNome((plan.students as unknown as { name: string } | null)?.name ?? "—");

    const { data: days } = await supabase
      .from("workout_days")
      .select("id, name, order_index")
      .eq("plan_id", planId)
      .order("order_index");

    if (!days || days.length === 0) {
      setTreinos([]);
      setActiveTab("");
      setLoading(false);
      return;
    }

    const treinosComEx: Treino[] = await Promise.all(
      days.map(async (day) => {
        const { data: exs } = await supabase
          .from("workout_day_exercises")
          .select("*")
          .eq("workout_day_id", day.id)
          .order("order_index");

        return {
          id: day.id,
          nome: day.name,
          exercicios: (exs ?? []).map((ex) => ({
            id: ex.id,
            nome: ex.exercise_name,
            grupo: ex.muscle_group,
            aquecimento: ex.warmup_sets,
            preparatorias: ex.prep_sets,
            validas: ex.work_sets,
            repsValidas: ex.reps_work,
            repsPrep: ex.reps_prep,
            intervalo: ex.rest_seconds,
            observacoes: ex.notes,
          })),
        };
      })
    );

    setTreinos(treinosComEx);
    const idx = preserveTabIndex ?? 0;
    setActiveTab(treinosComEx[Math.min(idx, treinosComEx.length - 1)]?.id ?? "");
    setLoading(false);
  }

  const treinoAtivo = treinos.find((t) => t.id === activeTab) ?? treinos[0];
  const totalMin = tempos.reduce((acc, t) => acc + (parseInt(t) || 0), 0);
  const toHHMM = (min: number) => `${Math.floor(min / 60).toString().padStart(2, "0")}:${(min % 60).toString().padStart(2, "0")}`;

  const abrirModal = (treinoId: string, ex: Exercicio) => {
    setModalEx({ treinoId, ex });
    setFormEx({ ...ex });
    setReplicarModo(false);
    setReplicarSelecionados([]);
  };

  const salvarExercicio = () => {
    if (!modalEx || !formEx) return;
    setTreinos((prev) =>
      prev.map((t) =>
        t.id === modalEx.treinoId
          ? { ...t, exercicios: t.exercicios.map((e) => (e.id === formEx.id ? formEx : e)) }
          : t
      )
    );
    setModalEx(null);
    setFormEx(null);
  };

  const removerExercicio = (treinoId: string, exId: string) => {
    setTreinos((prev) =>
      prev.map((t) =>
        t.id === treinoId ? { ...t, exercicios: t.exercicios.filter((e) => e.id !== exId) } : t
      )
    );
    setModalEx(null);
    setFormEx(null);
  };

  const replicarSeries = (target: "abaixo" | "todos" | "selecionados", ids?: string[]) => {
    if (!modalEx || !formEx) return;
    const config = {
      aquecimento: formEx.aquecimento,
      preparatorias: formEx.preparatorias,
      validas: formEx.validas,
      repsValidas: formEx.repsValidas,
      repsPrep: formEx.repsPrep,
      intervalo: formEx.intervalo,
    };
    setTreinos((prev) =>
      prev.map((t) => {
        if (t.id !== modalEx.treinoId) return t;
        const currentIdx = t.exercicios.findIndex((e) => e.id === formEx.id);
        return {
          ...t,
          exercicios: t.exercicios.map((e, i) => {
            if (e.id === formEx.id) return e;
            if (target === "abaixo" && i <= currentIdx) return e;
            if (target === "selecionados" && !ids?.includes(e.id)) return e;
            return { ...e, ...config };
          }),
        };
      })
    );
    setReplicarModo(false);
    setReplicarSelecionados([]);
    salvarExercicio();
  };

  const adicionarExercicio = (nome: string, grupo: string) => {
    if (!modalAdd) return;
    const novoEx: Exercicio = {
      id: `temp-${tempId.current++}`,
      nome, grupo,
      aquecimento: 1, preparatorias: 2, validas: 2,
      repsValidas: "6-10", repsPrep: "10-15",
      intervalo: 90, observacoes: "",
    };
    setTreinos((prev) =>
      prev.map((t) =>
        t.id === modalAdd ? { ...t, exercicios: [...t.exercicios, novoEx] } : t
      )
    );
    setModalAdd(null);
    setBuscaEx("");
  };

  const criarNovoTreino = () => {
    const nome = tipoNovoTreino === "dias_semana" ? diaSemanaNovoTreino : nomeNovoTreino.trim();
    if (!nome) return;
    const id = `temp-day-${tempId.current++}`;
    setTreinos((prev) => [...prev, { id, nome, exercicios: [] }]);
    setActiveTab(id);
    setNomeNovoTreino("");
    setTipoNovoTreino("numerico");
    setDiaSemanaNovoTreino("Segunda");
    setModalNovoTreino(false);
  };

  const removerTreino = (id: string) => {
    if (treinos.length <= 1) return;
    setTreinos((prev) => prev.filter((t) => t.id !== id));
    if (activeTab === id) setActiveTab(treinos.find((t) => t.id !== id)!.id);
  };

  const salvarFicha = async () => {
    setSaving(true);

    const currentTabIndex = treinos.findIndex((t) => t.id === activeTab);

    await supabase
      .from("workout_plans")
      .update({ name: nomeFicha })
      .eq("id", planId);

    await supabase
      .from("workout_days")
      .delete()
      .eq("plan_id", planId);

    for (let i = 0; i < treinos.length; i++) {
      const t = treinos[i];
      const { data: newDay } = await supabase
        .from("workout_days")
        .insert({ plan_id: planId, name: t.nome, order_index: i })
        .select("id")
        .single();

      if (newDay && t.exercicios.length > 0) {
        await supabase.from("workout_day_exercises").insert(
          t.exercicios.map((ex, j) => ({
            workout_day_id: newDay.id,
            exercise_name: ex.nome,
            muscle_group: ex.grupo,
            warmup_sets: ex.aquecimento,
            prep_sets: ex.preparatorias,
            work_sets: ex.validas,
            reps_work: ex.repsValidas,
            reps_prep: ex.repsPrep,
            rest_seconds: ex.intervalo,
            notes: ex.observacoes,
            order_index: j,
          }))
        );
      }
    }

    setSaving(false);
    setSalvo(true);
    setTimeout(() => setSalvo(false), 2000);

    carregarFicha(currentTabIndex >= 0 ? currentTabIndex : 0);
  };

  const bancoFiltrado = catalogo.filter((ex) => {
    const matchBusca = ex.nome.toLowerCase().includes(buscaEx.toLowerCase());
    const matchGrupo = filtroGrupo === "Todos" || ex.grupo === filtroGrupo;
    return matchBusca && matchGrupo;
  });

  const gruposBanco = ["Todos", ...Array.from(new Set(catalogo.map((e) => e.grupo)))];

  if (loading) {
    return (
      <div className="flex flex-col gap-6 max-w-5xl">
        <Link href="/admin/treinos" className="text-sm text-muted hover:text-primary transition-colors flex items-center gap-1">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
          Fichas de treino
        </Link>
        <div className="flex items-center justify-center py-20 text-muted text-sm">Carregando ficha...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      {/* Breadcrumb */}
      <Link href="/admin/treinos" className="text-sm text-muted hover:text-primary transition-colors flex items-center gap-1">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
        Fichas de treino
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex flex-col gap-1">
          <input
            value={nomeFicha}
            onChange={(e) => setNomeFicha(e.target.value)}
            className="text-2xl font-bold text-foreground bg-transparent border-b border-transparent hover:border-border focus:border-primary focus:outline-none transition-colors pb-0.5 w-full max-w-md"
          />
          <p className="text-sm text-muted">Aluno: {alunoNome}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-100 text-green-700 text-xs font-bold">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
            Ativo
          </span>
          <button
            onClick={salvarFicha}
            disabled={saving}
            className={`h-9 px-5 rounded-lg text-sm font-bold transition-colors disabled:opacity-60 ${salvo ? "bg-green-500 text-white" : "bg-primary text-white hover:bg-primary-hover"}`}
          >
            {saving ? "Salvando..." : salvo ? "✓ Salvo!" : "Salvar"}
          </button>
        </div>
      </div>

      {/* Aluno */}
      <div className="bg-surface border border-border rounded-xl p-5">
        <p className="text-xs font-semibold text-muted mb-2 uppercase tracking-wide">Aluno vinculado</p>
        {alunoId ? (
          <Link
            href={`/admin/alunos/${alunoId}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
            </svg>
            {alunoNome}
          </Link>
        ) : (
          <span className="text-sm text-muted">—</span>
        )}
      </div>

      {/* Treinos — abas */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-wrap gap-3">
          <h2 className="font-bold text-foreground">Treinos</h2>
          <button
            onClick={() => setModalNovoTreino(true)}
            className="inline-flex items-center gap-1.5 px-4 h-8 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-colors"
          >
            + Novo treino
          </button>
        </div>

        {treinos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z" />
            </svg>
            <p className="text-sm font-medium">Nenhum treino criado</p>
            <p className="text-xs text-center max-w-xs">Clique em "+ Novo treino" para adicionar o primeiro dia de treino.</p>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="flex overflow-x-auto border-b border-border">
              {treinos.map((t) => (
                <div key={t.id} className="flex items-center shrink-0">
                  <button
                    onClick={() => setActiveTab(t.id)}
                    className={`px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
                      activeTab === t.id ? "border-primary text-primary" : "border-transparent text-muted hover:text-foreground"
                    }`}
                  >
                    {t.nome}
                  </button>
                  {treinos.length > 1 && (
                    <button
                      onClick={() => removerTreino(t.id)}
                      className="pr-3 text-muted hover:text-red-500 transition-colors"
                      title="Remover treino"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Lista de exercícios */}
            {treinoAtivo && (
              <div className="divide-y divide-border">
                {treinoAtivo.exercicios.map((ex) => {
                  const totalSeries = ex.aquecimento + ex.preparatorias + ex.validas;
                  return (
                    <div
                      key={ex.id}
                      className="flex items-center justify-between px-5 py-3.5 hover:bg-surface-light transition-colors cursor-pointer"
                      onClick={() => abrirModal(treinoAtivo.id, ex)}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                            <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground">{ex.nome}</p>
                          <p className="text-xs text-muted">{ex.grupo}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap justify-end ml-4">
                        {ex.aquecimento > 0 && <span className="px-2 py-0.5 rounded text-xs font-bold bg-green-100 text-green-700">A: {ex.aquecimento}</span>}
                        {ex.preparatorias > 0 && <span className="px-2 py-0.5 rounded text-xs font-bold bg-yellow-100 text-yellow-700">P: {ex.preparatorias}</span>}
                        <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-100 text-blue-700">T: {ex.validas}</span>
                        <span className="text-xs text-muted">{totalSeries} séries · {ex.repsValidas} reps · {ex.intervalo}s</span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </div>
                    </div>
                  );
                })}

                {treinoAtivo.exercicios.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 gap-3 text-muted">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z" />
                    </svg>
                    <p className="text-sm">Nenhum exercício neste treino</p>
                  </div>
                )}
              </div>
            )}

            {/* Botão adicionar exercício */}
            {treinoAtivo && (
              <div className="px-5 py-4 border-t border-border">
                <button
                  onClick={() => { setModalAdd(treinoAtivo.id); setBuscaEx(""); setFiltroGrupo("Todos"); }}
                  className="w-full h-10 border-2 border-dashed border-border rounded-xl text-sm text-muted hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Adicionar exercício
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Cardio */}
      <div className="bg-surface border border-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-5">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
          <h2 className="font-bold text-foreground text-sm">Cardio</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-5">
          <div>
            <p className="text-xs font-semibold text-muted mb-2 uppercase tracking-wide">Período</p>
            <div className="flex gap-4">
              {(["semanal", "diario"] as const).map((p) => (
                <label key={p} className="flex items-center gap-2 cursor-pointer text-sm text-foreground" onClick={() => setPeriodoCardio(p)}>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${periodoCardio === p ? "border-primary" : "border-border"}`}>
                    {periodoCardio === p && <div className="w-2 h-2 rounded-full bg-primary" />}
                  </div>
                  {p === "semanal" ? "Semanal" : "Diário"}
                </label>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted mb-2 uppercase tracking-wide">Unidade</p>
            <div className="flex gap-4">
              {(["minutos", "horas"] as const).map((u) => (
                <label key={u} className="flex items-center gap-2 cursor-pointer text-sm text-foreground" onClick={() => setUnidadeTempo(u)}>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${unidadeTempo === u ? "border-primary" : "border-border"}`}>
                    {unidadeTempo === u && <div className="w-2 h-2 rounded-full bg-primary" />}
                  </div>
                  {u === "minutos" ? "Minutos" : "Horas"}
                </label>
              ))}
            </div>
          </div>
        </div>

        <p className="text-xs font-semibold text-muted mb-2 uppercase tracking-wide">Dias da semana</p>
        <div className="flex flex-wrap gap-2 mb-5">
          {DIAS_SEMANA.map((dia, i) => (
            <button
              key={dia}
              onClick={() => setDiasAtivos((prev) => prev.map((v, j) => j === i ? !v : v))}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${diasAtivos[i] ? "bg-primary text-white" : "bg-surface-light border border-border text-muted hover:border-primary hover:text-primary"}`}
            >
              {dia.slice(0, 3)}
            </button>
          ))}
        </div>

        <p className="text-xs font-semibold text-muted mb-2 uppercase tracking-wide">Tempo por dia ({unidadeTempo})</p>
        <div className="flex flex-col gap-2 max-w-sm mb-4">
          {DIAS_SEMANA.map((dia, i) => (
            <div key={dia} className="flex items-center gap-3">
              <span className="text-sm text-foreground w-20 shrink-0">{dia}</span>
              <input
                type="number"
                value={tempos[i]}
                onChange={(e) => setTempos((prev) => prev.map((v, j) => j === i ? e.target.value : v))}
                placeholder="0"
                disabled={!diasAtivos[i]}
                className="flex-1 h-9 px-3 rounded-lg border border-border bg-surface text-sm text-foreground focus:outline-none focus:border-primary transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              />
              {tempos[i] && diasAtivos[i] && (
                <span className="text-xs text-muted w-12 shrink-0">{toHHMM(parseInt(tempos[i]))}</span>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between p-4 rounded-lg bg-surface-light border border-border">
          <span className="text-sm font-bold text-foreground">Total semanal</span>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-lg bg-primary/10 text-primary text-sm font-bold">{totalMin} min</span>
            <span className="text-sm text-muted">({toHHMM(totalMin)})</span>
          </div>
        </div>
      </div>

      {/* ──── MODAL: Configurar exercício ──── */}
      {modalEx && formEx && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-surface rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl border border-border">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border sticky top-0 bg-surface">
              <h2 className="font-bold text-foreground">Configurar exercício</h2>
              <button onClick={() => setModalEx(null)} className="text-muted hover:text-foreground transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </div>

            <div className="p-6 flex flex-col gap-5">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-light border border-border">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                    <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z" />
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-foreground text-sm">{formEx.nome}</p>
                  <p className="text-xs text-muted">{formEx.grupo}</p>
                </div>
                <button
                  onClick={() => removerExercicio(modalEx.treinoId, formEx.id)}
                  className="ml-auto text-red-400 hover:text-red-600 transition-colors"
                  title="Remover exercício"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                  </svg>
                </button>
              </div>

              {/* Presets */}
              {presets.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">Usar preset</p>
                  <div className="flex gap-2 flex-wrap">
                    {presets.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setFormEx((prev) => prev ? {
                          ...prev,
                          aquecimento: p.aquecimento,
                          preparatorias: p.series_prep,
                          repsPrep: p.reps_prep,
                          validas: p.series_validas,
                          repsValidas: p.reps_validas,
                          intervalo: p.intervalo,
                        } : prev)}
                        className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors hover:bg-primary hover:border-primary hover:text-white ${p.is_default ? "bg-primary/10 border-primary/40 text-primary" : "border-border text-muted"}`}
                      >
                        {p.is_default && "★ "}{p.nome}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">Séries</p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Aquecimento", key: "aquecimento", color: "bg-green-100 text-green-700" },
                    { label: "Preparatórias", key: "preparatorias", color: "bg-yellow-100 text-yellow-700" },
                    { label: "Trabalho (válidas)", key: "validas", color: "bg-blue-100 text-blue-700" },
                  ].map(({ label, key, color }) => (
                    <div key={key}>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${color} block mb-1.5 text-center`}>{label}</span>
                      <input
                        type="number"
                        min={0}
                        value={(formEx as Record<string, unknown>)[key] as number}
                        onChange={(e) => setFormEx((prev) => prev ? { ...prev, [key]: Number(e.target.value) } : prev)}
                        className="w-full h-9 px-2 rounded-lg border border-border bg-surface-light text-sm text-foreground text-center focus:outline-none focus:border-primary transition-colors"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">Repetições</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted block mb-1">Séries de trabalho</label>
                    <input
                      type="text"
                      value={formEx.repsValidas}
                      onChange={(e) => setFormEx((prev) => prev ? { ...prev, repsValidas: e.target.value } : prev)}
                      placeholder="ex: 6-10"
                      className="w-full h-9 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted block mb-1">Prep./Aquecimento</label>
                    <input
                      type="text"
                      value={formEx.repsPrep}
                      onChange={(e) => setFormEx((prev) => prev ? { ...prev, repsPrep: e.target.value } : prev)}
                      placeholder="ex: 10-15"
                      className="w-full h-9 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">Intervalo de descanso</p>
                <div className="flex gap-2 flex-wrap">
                  {[30, 45, 60, 90, 120, 150, 180].map((seg) => (
                    <button
                      key={seg}
                      onClick={() => setFormEx((prev) => prev ? { ...prev, intervalo: seg } : prev)}
                      className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors ${formEx.intervalo === seg ? "bg-primary border-primary text-white" : "border-border text-muted hover:border-primary hover:text-primary"}`}
                    >
                      {seg < 60 ? `${seg}s` : `${seg / 60}min${seg % 60 ? `${seg % 60}s` : ""}`}
                    </button>
                  ))}
                  <input
                    type="number"
                    value={formEx.intervalo}
                    onChange={(e) => setFormEx((prev) => prev ? { ...prev, intervalo: Number(e.target.value) } : prev)}
                    className="w-20 h-8 px-2 rounded-lg border border-border bg-surface-light text-xs text-foreground text-center focus:outline-none focus:border-primary transition-colors"
                    placeholder="seg"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">Observações</p>
                <textarea
                  value={formEx.observacoes}
                  onChange={(e) => setFormEx((prev) => prev ? { ...prev, observacoes: e.target.value } : prev)}
                  placeholder="Dicas de execução, cadência, foco muscular..."
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-surface-light text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors resize-none"
                />
              </div>
            </div>

            {/* Replicar séries */}
            {treinoAtivo && treinoAtivo.exercicios.length > 1 && formEx && (
              <div className="px-6 pb-2">
                <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">Replicar séries</p>

                {!replicarModo ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => replicarSeries("abaixo")}
                      className="flex-1 h-9 rounded-lg border border-border text-xs font-medium text-muted hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-1.5"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
                      Para os de baixo
                    </button>
                    <button
                      onClick={() => replicarSeries("todos")}
                      className="flex-1 h-9 rounded-lg border border-border text-xs font-medium text-muted hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-1.5"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><polyline points="19 12 12 19 5 12" /></svg>
                      Para todos
                    </button>
                    <button
                      onClick={() => {
                        const currentIdx = treinoAtivo.exercicios.findIndex((e) => e.id === formEx.id);
                        setReplicarSelecionados(
                          treinoAtivo.exercicios.filter((_, i) => i > currentIdx).map((e) => e.id)
                        );
                        setReplicarModo(true);
                      }}
                      className="flex-1 h-9 rounded-lg border border-border text-xs font-medium text-muted hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-1.5"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="4" height="4" rx="1" /><rect x="3" y="12" width="4" height="4" rx="1" /><rect x="3" y="19" width="4" height="4" rx="1" /><line x1="10" y1="7" x2="21" y2="7" /><line x1="10" y1="14" x2="21" y2="14" /><line x1="10" y1="21" x2="21" y2="21" /></svg>
                      Selecionar
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-border overflow-hidden">
                    {/* header com selecionar todos */}
                    <div className="flex items-center justify-between px-3 py-2 bg-surface-light border-b border-border">
                      <span className="text-xs text-muted">{replicarSelecionados.length} selecionado{replicarSelecionados.length !== 1 ? "s" : ""}</span>
                      <div className="flex gap-3">
                        <button
                          onClick={() => setReplicarSelecionados(
                            treinoAtivo.exercicios.filter((e) => e.id !== formEx.id).map((e) => e.id)
                          )}
                          className="text-xs text-primary hover:underline"
                        >
                          Todos
                        </button>
                        <button
                          onClick={() => setReplicarSelecionados([])}
                          className="text-xs text-muted hover:text-foreground"
                        >
                          Limpar
                        </button>
                      </div>
                    </div>

                    {/* lista de exercícios com checkbox */}
                    <div className="divide-y divide-border max-h-40 overflow-y-auto">
                      {treinoAtivo.exercicios.filter((e) => e.id !== formEx.id).map((e) => {
                        const checked = replicarSelecionados.includes(e.id);
                        return (
                          <button
                            key={e.id}
                            onClick={() =>
                              setReplicarSelecionados((prev) =>
                                checked ? prev.filter((id) => id !== e.id) : [...prev, e.id]
                              )
                            }
                            className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-surface-light transition-colors text-left"
                          >
                            <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${checked ? "bg-primary border-primary" : "border-border"}`}>
                              {checked && (
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">{e.nome}</p>
                              <p className="text-xs text-muted">{e.grupo}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* actions */}
                    <div className="flex gap-2 p-2 border-t border-border bg-surface-light">
                      <button
                        onClick={() => { setReplicarModo(false); setReplicarSelecionados([]); }}
                        className="flex-1 h-8 rounded-lg border border-border text-xs text-muted hover:bg-surface transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={() => replicarSeries("selecionados", replicarSelecionados)}
                        disabled={replicarSelecionados.length === 0}
                        className="flex-1 h-8 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-colors disabled:opacity-40"
                      >
                        Aplicar ({replicarSelecionados.length})
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2 px-6 py-4 border-t border-border">
              <button onClick={() => setModalEx(null)} className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:bg-surface-light transition-colors">
                Cancelar
              </button>
              <button onClick={salvarExercicio} className="flex-1 h-10 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors">
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ──── MODAL: Adicionar exercício ──── */}
      {modalAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-surface rounded-2xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl border border-border">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="font-bold text-foreground">Adicionar exercício</h2>
              <button onClick={() => setModalAdd(null)} className="text-muted hover:text-foreground transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </div>

            <div className="px-6 py-3 border-b border-border flex flex-col gap-3">
              <div className="relative">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                  <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  autoFocus
                  type="text"
                  value={buscaEx}
                  onChange={(e) => setBuscaEx(e.target.value)}
                  placeholder="Buscar exercício..."
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-3">
                {gruposBanco.map((g) => (
                  <button
                    key={g}
                    onClick={() => setFiltroGrupo(g)}
                    className={`shrink-0 h-7 px-3 rounded-full text-xs font-medium transition-colors ${filtroGrupo === g ? "bg-primary text-white" : "bg-surface-light border border-border text-muted hover:text-foreground"}`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-border">
              {bancoFiltrado.length === 0 && (
                <p className="text-center text-muted text-sm py-10">Nenhum exercício encontrado</p>
              )}
              {bancoFiltrado.map((ex) => (
                <button
                  key={ex.nome}
                  onClick={() => adicionarExercicio(ex.nome, ex.grupo)}
                  className="w-full flex items-center justify-between px-6 py-3 hover:bg-surface-light transition-colors text-left"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">{ex.nome}</p>
                    <p className="text-xs text-muted">{ex.grupo}</p>
                  </div>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary shrink-0">
                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ──── MODAL: Novo treino ──── */}
      {modalNovoTreino && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-surface rounded-2xl w-full max-w-sm shadow-2xl border border-border p-6 flex flex-col gap-4">
            <h2 className="font-bold text-foreground">Novo treino</h2>

            {/* Tipo do treino */}
            <div>
              <label className="text-xs text-muted block mb-2">Tipo de identificação</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setTipoNovoTreino("numerico")}
                  className={`flex-1 h-9 rounded-lg text-sm font-medium border transition-colors ${
                    tipoNovoTreino === "numerico"
                      ? "bg-primary border-primary text-white"
                      : "border-border text-muted hover:bg-surface-light"
                  }`}
                >
                  Numérico
                </button>
                <button
                  onClick={() => setTipoNovoTreino("dias_semana")}
                  className={`flex-1 h-9 rounded-lg text-sm font-medium border transition-colors ${
                    tipoNovoTreino === "dias_semana"
                      ? "bg-primary border-primary text-white"
                      : "border-border text-muted hover:bg-surface-light"
                  }`}
                >
                  Dias da semana
                </button>
              </div>
            </div>

            {tipoNovoTreino === "numerico" ? (
              <div>
                <label className="text-xs text-muted block mb-1.5">Nome do treino</label>
                <input
                  autoFocus
                  type="text"
                  value={nomeNovoTreino}
                  onChange={(e) => setNomeNovoTreino(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && criarNovoTreino()}
                  placeholder="ex: UPPER A — Costas e Peito"
                  className="w-full h-10 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>
            ) : (
              <div>
                <label className="text-xs text-muted block mb-1.5">Dia da semana</label>
                <select
                  value={diaSemanaNovoTreino}
                  onChange={(e) => setDiaSemanaNovoTreino(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                >
                  {DIAS_SEMANA.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => { setModalNovoTreino(false); setNomeNovoTreino(""); setTipoNovoTreino("numerico"); }}
                className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:bg-surface-light transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={criarNovoTreino}
                disabled={tipoNovoTreino === "numerico" && !nomeNovoTreino.trim()}
                className="flex-1 h-10 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors disabled:opacity-50"
              >
                Criar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
