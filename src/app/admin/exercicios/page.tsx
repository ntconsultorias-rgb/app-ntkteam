"use client";

import { useState, useRef, useEffect } from "react";
import { supabase } from "@/lib/supabase";

type Exercicio = {
  id: string;
  nome: string;
  grupoMuscular: string;
  categoria: string;
  imagem: string | null;
  youtube: string;
  video?: string | null;
  favorito: boolean;
  tipo: "app" | "meu";
};

const gruposMusculares = ["Todos", "Quadríceps", "Posterior de coxa", "Glúteo máximo", "Glúteo médio", "Adutor", "Panturrilha", "Lombar", "Latíssimo", "Upper back", "Deltóide", "Deltóide lateral", "Deltóide anterior", "Deltóide posterior", "Peito", "Tríceps", "Bíceps", "Antebraço", "Abdômen", "Cardio"];
const categorias = ["Todas", "Musculação", "Funcional", "Cardio", "Alongamento", "Mobilidade"];

function getYoutubeId(url: string) {
  const match = url.match(/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|v\/)|youtu\.be\/)([^&\n?#\s]+)/);
  return match ? match[1] : null;
}

export default function ExerciciosPage() {
  const [exercicios, setExercicios] = useState<Exercicio[]>([]);
  const [loading, setLoading] = useState(true);
  const [trainerId, setTrainerId] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [filtroTipo, setFiltroTipo] = useState<"todos" | "favoritos" | "app" | "meu">("todos");
  const [filtroGrupo, setFiltroGrupo] = useState("Todos");
  const [filtroCategoria, setFiltroCategoria] = useState("Todas");
  const [modalAberto, setModalAberto] = useState(false);
  const [previewExercicio, setPreviewExercicio] = useState<Exercicio | null>(null);

  // Form novo exercício
  const [form, setForm] = useState({ nome: "", grupoMuscular: "", categoria: "Musculação", youtube: "", imagem: null as string | null, video: null as string | null });
  const [salvando, setSalvando] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [imagemFile, setImagemFile] = useState<File | null>(null);
  const inputImagemRef = useRef<HTMLInputElement>(null);
  const inputVideoRef  = useRef<HTMLInputElement>(null);

  // Editar exercício
  const [editando, setEditando] = useState<Exercicio | null>(null);
  const [formEdit, setFormEdit] = useState({ nome: "", grupoMuscular: "", categoria: "Musculação", youtube: "", imagem: null as string | null, video: null as string | null });
  const [salvandoEdit, setSalvandoEdit] = useState(false);
  const [videoFileEdit, setVideoFileEdit] = useState<File | null>(null);
  const [imagemFileEdit, setImagemFileEdit] = useState<File | null>(null);
  const inputImagemEditRef = useRef<HTMLInputElement>(null);
  const inputVideoEditRef  = useRef<HTMLInputElement>(null);
  const [confirmarExcluir, setConfirmarExcluir] = useState<Exercicio | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => { carregarDados(); }, []);

  async function uploadArquivo(file: File, tipo: "videos" | "images"): Promise<string | null> {
    const { data: { session } } = await supabase.auth.getSession();
    const ext = file.name.split(".").pop() ?? "bin";

    // 1. Pede URL assinada ao servidor
    const res = await fetch("/api/upload-exercise-file", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session?.access_token ?? ""}`,
      },
      body: JSON.stringify({ tipo, ext }),
    });
    const json = await res.json();
    if (!res.ok) { alert("Erro ao gerar URL de upload: " + json.error); return null; }

    // 2. Faz upload direto no Supabase Storage (sem passar pelo Vercel)
    const { error: uploadErr } = await supabase.storage
      .from("exercises")
      .uploadToSignedUrl(json.path, json.token, file, { contentType: file.type });

    if (uploadErr) { alert("Erro no upload do arquivo: " + uploadErr.message); return null; }

    return json.publicUrl as string;
  }

  async function carregarDados() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: t } = await supabase.from("trainers").select("id").eq("user_id", user.id).single();
      if (t) setTrainerId(t.id);
    }
    const { data } = await supabase
      .from("exercise_catalog")
      .select("id, name, muscle_group, categoria, video_url, image_url, youtube_url, trainer_id")
      .order("name");
    if (data) {
      setExercicios(data.map(e => ({
        id: e.id,
        nome: e.name,
        grupoMuscular: e.muscle_group,
        categoria: e.categoria || "Musculação",
        imagem: e.image_url || null,
        youtube: e.youtube_url || "",
        video: e.video_url || null,
        favorito: false,
        tipo: e.trainer_id ? "meu" : "app",
      })));
    }
    setLoading(false);
  }

  const setForm_ = (campo: string, valor: string | null) => setForm((p) => ({ ...p, [campo]: valor }));

  const handleImagem = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImagemFile(file);
    setForm_("imagem", URL.createObjectURL(file));
  };

  const handleVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoFile(file);
    setForm_("video", URL.createObjectURL(file));
  };

  const salvarExercicio = async () => {
    if (!form.nome || !form.grupoMuscular) return;
    setSalvando(true);

    let videoUrl: string | null = null;
    let imageUrl: string | null = null;

    if (videoFile) {
      if (videoFile.size > 50 * 1024 * 1024) {
        alert("Vídeo muito grande (máx. 50 MB). Comprima o arquivo ou use o link do YouTube.");
        setSalvando(false);
        return;
      }
      videoUrl = await uploadArquivo(videoFile, "videos");
    }
    if (imagemFile) imageUrl = await uploadArquivo(imagemFile, "images");

    const { data, error } = await supabase.from("exercise_catalog").insert({
      name: form.nome,
      muscle_group: form.grupoMuscular,
      categoria: form.categoria,
      youtube_url: form.youtube || null,
      video_url: videoUrl,
      image_url: imageUrl,
      trainer_id: trainerId,
    }).select("id, name, muscle_group, categoria, video_url, image_url, youtube_url, trainer_id").single();

    if (!error && data) {
      setExercicios(prev => [{
        id: data.id,
        nome: data.name,
        grupoMuscular: data.muscle_group,
        categoria: data.categoria || form.categoria,
        imagem: data.image_url || null,
        youtube: data.youtube_url || "",
        video: data.video_url || null,
        favorito: false,
        tipo: "meu",
      }, ...prev]);
      setForm({ nome: "", grupoMuscular: "", categoria: "Musculação", youtube: "", imagem: null, video: null });
      setVideoFile(null);
      setImagemFile(null);
      setModalAberto(false);
    }
    setSalvando(false);
  };

  const abrirEditar = (ex: Exercicio) => {
    setEditando(ex);
    setFormEdit({ nome: ex.nome, grupoMuscular: ex.grupoMuscular, categoria: ex.categoria, youtube: ex.youtube, imagem: ex.imagem, video: ex.video ?? null });
    setVideoFileEdit(null);
    setImagemFileEdit(null);
  };

  const salvarEdicao = async () => {
    if (!editando || !formEdit.nome || !formEdit.grupoMuscular) return;
    setSalvandoEdit(true);

    let videoUrl = editando.video;
    let imageUrl = editando.imagem;

    if (videoFileEdit) {
      if (videoFileEdit.size > 50 * 1024 * 1024) {
        alert("Vídeo muito grande (máx. 50 MB). Comprima o arquivo ou use o link do YouTube.");
        setSalvandoEdit(false);
        return;
      }
      videoUrl = await uploadArquivo(videoFileEdit, "videos");
    }
    if (imagemFileEdit) imageUrl = await uploadArquivo(imagemFileEdit, "images");

    const { data: { session } } = await supabase.auth.getSession();
    const res = await fetch("/api/update-exercise", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session?.access_token ?? ""}`,
      },
      body: JSON.stringify({
        id: editando.id,
        name: formEdit.nome,
        muscle_group: formEdit.grupoMuscular,
        categoria: formEdit.categoria,
        youtube_url: formEdit.youtube || null,
        video_url: videoUrl,
        image_url: imageUrl,
      }),
    });

    const json = await res.json();
    if (!res.ok) {
      alert("Erro ao salvar: " + (json.error ?? res.statusText));
    } else {
      setExercicios(prev => prev.map(e => e.id === editando.id ? {
        ...e,
        nome: formEdit.nome,
        grupoMuscular: formEdit.grupoMuscular,
        categoria: formEdit.categoria,
        youtube: formEdit.youtube,
        imagem: imageUrl,
        video: videoUrl,
      } : e));
      setEditando(null);
    }
    setSalvandoEdit(false);
  };

  const excluirExercicio = async (ex: Exercicio) => {
    setExcluindo(true);
    await supabase.from("exercise_catalog").delete().eq("id", ex.id);
    setExercicios(prev => prev.filter(e => e.id !== ex.id));
    setExcluindo(false);
    setConfirmarExcluir(null);
  };

  const toggleFavorito = (id: string) => {
    setExercicios((prev) => prev.map((e) => (e.id === id ? { ...e, favorito: !e.favorito } : e)));
  };

  const filtrados = exercicios.filter((ex) => {
    const matchBusca = ex.nome.toLowerCase().includes(busca.toLowerCase()) || ex.grupoMuscular.toLowerCase().includes(busca.toLowerCase());
    const matchTipo = filtroTipo === "todos" ? true : filtroTipo === "favoritos" ? ex.favorito : ex.tipo === filtroTipo;
    const matchGrupo = filtroGrupo === "Todos" ? true : ex.grupoMuscular === filtroGrupo;
    const matchCat = filtroCategoria === "Todas" ? true : ex.categoria === filtroCategoria;
    return matchBusca && matchTipo && matchGrupo && matchCat;
  });

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-foreground">Banco de exercícios</h1>
        <button
          onClick={() => setModalAberto(true)}
          className="h-10 px-5 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors flex items-center gap-2"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Criar exercício
        </button>
      </div>

      {/* Busca */}
      <div className="relative">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar exercícios..."
          className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-surface text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors"
        />
      </div>

      {/* Filtro por tipo */}
      <div className="flex gap-2 flex-wrap">
        {([["todos", "Todos"], ["favoritos", "Favoritos"], ["app", "Exercícios do app"], ["meu", "Meus exercícios"]] as const).map(([val, label]) => (
          <button
            key={val}
            onClick={() => setFiltroTipo(val)}
            className={`h-9 px-4 rounded-lg text-sm font-medium transition-colors ${filtroTipo === val ? "bg-primary text-white" : "bg-surface-light border border-border text-muted hover:text-foreground"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Filtros dropdown */}
      <div className="flex gap-3 flex-wrap">
        <select
          value={filtroGrupo}
          onChange={(e) => setFiltroGrupo(e.target.value)}
          className="h-9 px-3 rounded-lg border border-border bg-surface text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
        >
          {gruposMusculares.map((g) => <option key={g}>{g}</option>)}
        </select>
        <select
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value)}
          className="h-9 px-3 rounded-lg border border-border bg-surface text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
        >
          {categorias.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button
          onClick={() => { setFiltroGrupo("Todos"); setFiltroCategoria("Todas"); setFiltroTipo("todos"); setBusca(""); }}
          className="h-9 px-3 rounded-lg text-sm text-muted hover:text-foreground transition-colors"
        >
          Limpar filtros
        </button>
        <span className="h-9 flex items-center text-sm text-muted ml-auto">{filtrados.length} exercícios</span>
      </div>

      {/* Lista de exercícios */}
      <div className="flex flex-col gap-2">
        {loading && (
          <div className="text-center py-16 text-muted text-sm flex items-center justify-center gap-2">
            <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
            Carregando exercícios...
          </div>
        )}
        {!loading && filtrados.length === 0 && (
          <div className="text-center py-16 text-muted text-sm">Nenhum exercício encontrado</div>
        )}
        {filtrados.map((ex) => {
          const ytId = getYoutubeId(ex.youtube);
          return (
            <div
              key={ex.id}
              className="bg-surface border border-border rounded-xl flex items-center gap-4 p-3 hover:shadow-sm transition-shadow"
            >
              {/* Thumbnail */}
              <button
                onClick={() => ex.youtube ? window.open(ex.youtube, "_blank") : setPreviewExercicio(ex)}
                className="w-20 h-16 rounded-lg bg-surface-light flex items-center justify-center shrink-0 overflow-hidden relative group"
              >
                {ex.imagem ? (
                  <img src={ex.imagem} alt={ex.nome} className="w-full h-full object-cover" />
                ) : ytId ? (
                  <img src={`https://img.youtube.com/vi/${ytId}/mqdefault.jpg`} alt={ex.nome} className="w-full h-full object-cover" />
                ) : ex.video ? (
                  <div className="w-full h-full bg-black flex items-center justify-center">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="white" opacity="0.8">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                  </div>
                ) : (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
                    <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z" />
                  </svg>
                )}
                {(ytId || ex.youtube || ex.video) && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                  </div>
                )}
              </button>

              {/* Info */}
              <div className="flex-1 min-w-0 cursor-pointer" onClick={() => ex.youtube ? window.open(ex.youtube, "_blank") : setPreviewExercicio(ex)}>
                <p className="font-bold text-foreground text-sm">{ex.nome}</p>
                <div className="flex gap-1.5 mt-1 flex-wrap">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-surface-light border border-border text-muted">{ex.grupoMuscular}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-surface-light border border-border text-muted">{ex.categoria}</span>
                  {ex.tipo === "meu" && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary">Meu</span>
                  )}
                </div>
              </div>

              {/* Ações */}
              <div className="flex items-center gap-1 shrink-0">
                {ex.youtube && (
                  <a href={ex.youtube} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-light transition-colors text-muted hover:text-red-500">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                  </a>
                )}
                {ex.tipo === "meu" && (
                  <>
                    <button
                      onClick={() => abrirEditar(ex)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-light transition-colors text-muted hover:text-foreground"
                      title="Editar"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                    </button>
                    <button
                      onClick={() => setConfirmarExcluir(ex)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-500/10 transition-colors text-muted hover:text-red-400"
                      title="Excluir"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/>
                      </svg>
                    </button>
                  </>
                )}
                <button
                  onClick={() => toggleFavorito(ex.id)}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-light transition-colors ${ex.favorito ? "text-primary" : "text-muted"}`}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill={ex.favorito ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal criar exercício */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModalAberto(false)} />
          <div className="relative bg-surface border border-border rounded-2xl p-6 w-full max-w-lg mx-4 flex flex-col gap-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-foreground text-lg">Criar exercício</h3>
              <button onClick={() => setModalAberto(false)} className="text-muted hover:text-foreground transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Nome */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Nome do exercício *</label>
              <input
                type="text"
                value={form.nome}
                onChange={(e) => setForm_("nome", e.target.value)}
                placeholder="Ex: Agachamento búlgaro"
                className="w-full h-10 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            {/* Grupo muscular */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Grupo muscular *</label>
              <select
                value={form.grupoMuscular}
                onChange={(e) => setForm_("grupoMuscular", e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
              >
                <option value="">Selecione o grupo</option>
                {gruposMusculares.filter((g) => g !== "Todos").map((g) => <option key={g}>{g}</option>)}
              </select>
            </div>

            {/* Categoria */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Categoria</label>
              <div className="flex gap-2 flex-wrap">
                {categorias.filter((c) => c !== "Todas").map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setForm_("categoria", cat)}
                    className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors ${form.categoria === cat ? "bg-primary border-primary text-white" : "border-border text-muted hover:border-primary hover:text-primary"}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Link YouTube */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Link do YouTube</label>
              <div className="relative">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="#ef4444" className="absolute left-3 top-1/2 -translate-y-1/2">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                <input
                  type="url"
                  value={form.youtube}
                  onChange={(e) => setForm_("youtube", e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              {form.youtube && getYoutubeId(form.youtube) && (
                <img
                  src={`https://img.youtube.com/vi/${getYoutubeId(form.youtube)}/mqdefault.jpg`}
                  alt="preview"
                  className="w-full h-36 object-cover rounded-lg mt-1"
                />
              )}
            </div>

            {/* Upload de vídeo local */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Vídeo do exercício (local)</label>
              <input ref={inputVideoRef} type="file" accept="video/*" onChange={handleVideo} className="hidden" />
              {form.video ? (
                <div className="relative rounded-lg overflow-hidden bg-black">
                  <video src={form.video} controls className="w-full max-h-48 object-contain" />
                  <button
                    onClick={() => setForm_("video", null)}
                    className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => inputVideoRef.current?.click()}
                  className="w-full h-24 rounded-lg border-2 border-dashed border-border hover:border-primary text-muted hover:text-primary transition-colors flex flex-col items-center justify-center gap-2 text-sm"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>
                  </svg>
                  Clique para fazer upload do vídeo
                </button>
              )}
            </div>

            {/* Upload de imagem */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Imagem do exercício</label>
              <input ref={inputImagemRef} type="file" accept="image/*" onChange={handleImagem} className="hidden" />
              {form.imagem ? (
                <div className="relative">
                  <img src={form.imagem} alt="preview" className="w-full h-36 object-cover rounded-lg" />
                  <button
                    onClick={() => setForm_("imagem", null)}
                    className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => inputImagemRef.current?.click()}
                  className="w-full h-24 rounded-lg border-2 border-dashed border-border hover:border-primary text-muted hover:text-primary transition-colors flex flex-col items-center justify-center gap-2 text-sm"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
                  </svg>
                  Clique para fazer upload da imagem
                </button>
              )}
            </div>

            {/* Botões */}
            <div className="flex gap-2 pt-1">
              <button onClick={() => setModalAberto(false)} className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:bg-surface-light transition-colors">
                Cancelar
              </button>
              <button
                onClick={salvarExercicio}
                disabled={!form.nome || !form.grupoMuscular || salvando}
                className="flex-1 h-10 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {salvando ? (
                  <><svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg> Salvando...</>
                ) : "Salvar exercício"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal confirmar exclusão */}
      {confirmarExcluir && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setConfirmarExcluir(null)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"/>
          <div className="relative bg-surface border border-border rounded-2xl w-full max-w-sm shadow-2xl p-6 flex flex-col gap-5" onClick={e => e.stopPropagation()}>
            <div className="flex flex-col gap-2">
              <h2 className="text-base font-bold text-foreground">Excluir exercício</h2>
              <p className="text-sm text-muted">Tem certeza que deseja excluir <span className="text-foreground font-medium">"{confirmarExcluir.nome}"</span>?</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setConfirmarExcluir(null)} className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:bg-surface-light transition-colors">Cancelar</button>
              <button onClick={() => excluirExercicio(confirmarExcluir)} disabled={excluindo} className="flex-1 h-10 rounded-lg bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors disabled:opacity-50">
                {excluindo ? "Excluindo..." : "Excluir"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal editar exercício */}
      {editando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setEditando(null)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"/>
          <div className="relative bg-surface border border-border rounded-2xl w-full max-w-lg shadow-2xl flex flex-col gap-5 p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-foreground text-lg">Editar exercício</h3>
              <button onClick={() => setEditando(null)} className="text-muted hover:text-foreground transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            {/* Nome */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Nome do exercício *</label>
              <input type="text" value={formEdit.nome} onChange={e => setFormEdit(p => ({ ...p, nome: e.target.value }))} className="w-full h-10 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"/>
            </div>
            {/* Grupo muscular */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Grupo muscular *</label>
              <select value={formEdit.grupoMuscular} onChange={e => setFormEdit(p => ({ ...p, grupoMuscular: e.target.value }))} className="w-full h-10 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors">
                <option value="">Selecione o grupo</option>
                {gruposMusculares.filter(g => g !== "Todos").map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
            {/* Categoria */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Categoria</label>
              <div className="flex gap-2 flex-wrap">
                {categorias.filter(c => c !== "Todas").map(cat => (
                  <button key={cat} type="button" onClick={() => setFormEdit(p => ({ ...p, categoria: cat }))}
                    className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors ${formEdit.categoria === cat ? "bg-primary border-primary text-white" : "border-border text-muted hover:border-primary hover:text-primary"}`}>
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            {/* YouTube */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Link do YouTube</label>
              <input type="url" value={formEdit.youtube} onChange={e => setFormEdit(p => ({ ...p, youtube: e.target.value }))} placeholder="https://youtube.com/watch?v=..." className="w-full h-10 px-3 rounded-lg border border-border bg-surface-light text-sm text-foreground focus:outline-none focus:border-primary transition-colors"/>
            </div>
            {/* Vídeo */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Vídeo do exercício <span className="text-muted/60 font-normal normal-case">(máx. 50 MB — prefira YouTube para vídeos maiores)</span></label>
              <input ref={inputVideoEditRef} type="file" accept="video/*" onChange={e => { const f = e.target.files?.[0]; if (f) { setVideoFileEdit(f); setFormEdit(p => ({ ...p, video: URL.createObjectURL(f) })); }}} className="hidden"/>
              {formEdit.video ? (
                <div className="relative rounded-lg overflow-hidden bg-black">
                  <video src={formEdit.video} controls className="w-full max-h-48 object-contain"/>
                  <button onClick={() => { setFormEdit(p => ({ ...p, video: null })); setVideoFileEdit(null); }} className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>
              ) : (
                <button onClick={() => inputVideoEditRef.current?.click()} className="w-full h-24 rounded-lg border-2 border-dashed border-border hover:border-primary text-muted hover:text-primary transition-colors flex flex-col items-center justify-center gap-2 text-sm">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
                  Clique para fazer upload do vídeo
                </button>
              )}
            </div>
            {/* Imagem */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted">Imagem do exercício</label>
              <input ref={inputImagemEditRef} type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) { setImagemFileEdit(f); setFormEdit(p => ({ ...p, imagem: URL.createObjectURL(f) })); }}} className="hidden"/>
              {formEdit.imagem ? (
                <div className="relative">
                  <img src={formEdit.imagem} alt="preview" className="w-full h-36 object-cover rounded-lg"/>
                  <button onClick={() => { setFormEdit(p => ({ ...p, imagem: null })); setImagemFileEdit(null); }} className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>
              ) : (
                <button onClick={() => inputImagemEditRef.current?.click()} className="w-full h-24 rounded-lg border-2 border-dashed border-border hover:border-primary text-muted hover:text-primary transition-colors flex flex-col items-center justify-center gap-2 text-sm">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                  Clique para fazer upload da imagem
                </button>
              )}
            </div>
            <div className="flex gap-3 pt-1">
              <button onClick={() => setEditando(null)} className="flex-1 h-10 rounded-lg border border-border text-sm text-muted hover:bg-surface-light transition-colors">Cancelar</button>
              <button onClick={salvarEdicao} disabled={!formEdit.nome || !formEdit.grupoMuscular || salvandoEdit} className="flex-1 h-10 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                {salvandoEdit ? (<><svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> Salvando...</>) : "Salvar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal preview exercício */}
      {previewExercicio && (() => {
        const ex = exercicios.find(e => e.id === previewExercicio.id) ?? previewExercicio;
        const ytId = getYoutubeId(ex.youtube);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setPreviewExercicio(null)}>
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"/>
            <div className="relative bg-surface border border-border rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
              {/* Topo: nome + tags */}
              <div className="px-5 pt-5 pb-3">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-bold text-foreground text-lg leading-tight">{ex.nome}</h3>
                  <button onClick={() => setPreviewExercicio(null)} className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-light text-muted hover:text-foreground transition-colors">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>
                <div className="flex gap-2 mt-2 flex-wrap">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-surface-light border border-border text-muted">{ex.grupoMuscular}</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-surface-light border border-border text-muted">{ex.categoria}</span>
                  {ex.tipo === "meu" && <span className="text-xs px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary">Meu</span>}
                </div>
              </div>

              {/* Mídia — YouTube tem prioridade sobre tudo */}
              {ytId ? (
                <div className="aspect-video">
                  <iframe src={`https://www.youtube.com/embed/${ytId}`} className="w-full h-full" allowFullScreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"/>
                </div>
              ) : ex.youtube ? (
                <a href={ex.youtube} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center justify-center gap-3 py-10 bg-black/40 hover:bg-black/60 transition-colors">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor" className="text-red-500"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-2.75 12.4 12.4 0 0 0-8.65-.35A4.83 4.83 0 0 1 4.41 6.4a12.5 12.5 0 0 0 0 11.21 4.83 4.83 0 0 1 2.76 2.76 12.4 12.4 0 0 0 9.66 0 4.83 4.83 0 0 1 2.76-2.76 12.5 12.5 0 0 0 0-11.21zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/></svg>
                  <span className="text-sm text-muted">Abrir vídeo no YouTube</span>
                </a>
              ) : ex.video ? (
                <div className="bg-black">
                  <video src={ex.video} controls autoPlay className="w-full max-h-64 object-contain"/>
                </div>
              ) : ex.imagem ? (
                <img src={ex.imagem} alt={ex.nome} className="w-full h-52 object-cover"/>
              ) : (
                <div className="w-full h-40 bg-surface-light flex items-center justify-center">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
                    <path d="M6 4v16M18 4v16M3 8h3m12 0h3M3 16h3m12 0h3M9 4h6v16H9z"/>
                  </svg>
                </div>
              )}

              {/* Botões */}
              <div className="flex flex-col gap-2 p-4">
                {ex.tipo === "meu" && (
                  <>
                    <button onClick={() => { setPreviewExercicio(null); abrirEditar(ex); }} className="w-full h-11 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors">
                      Editar
                    </button>
                    <button onClick={() => { setPreviewExercicio(null); setConfirmarExcluir(ex); }} className="w-full h-11 rounded-xl border border-red-500/40 text-red-400 text-sm font-semibold hover:bg-red-500/10 transition-colors">
                      Excluir
                    </button>
                  </>
                )}
                <button onClick={() => setPreviewExercicio(null)} className="w-full h-11 rounded-xl border border-border text-muted text-sm font-semibold hover:bg-surface-light hover:text-foreground transition-colors">
                  Fechar
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
