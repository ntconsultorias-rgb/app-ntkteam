import { NextRequest, NextResponse } from "next/server";
import { createBrowserClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  const { templateId, studentId } = await req.json();

  if (!templateId || !studentId) {
    return NextResponse.json({ error: "Parâmetros inválidos" }, { status: 400 });
  }

  // Verifica autenticação via cookie
  const supabaseUser = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const authHeader = req.headers.get("authorization");
  if (!authHeader) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const token = authHeader.replace("Bearer ", "");
  const { data: { user }, error: authErr } = await supabaseUser.auth.getUser(token);
  if (authErr || !user) {
    return NextResponse.json({ error: "Token inválido" }, { status: 401 });
  }

  // Busca trainer
  const { data: trainer } = await supabaseAdmin
    .from("trainers")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!trainer) {
    return NextResponse.json({ error: "Trainer não encontrado" }, { status: 403 });
  }

  // Busca template
  const { data: template } = await supabaseAdmin
    .from("workout_plans")
    .select("id, name")
    .eq("id", templateId)
    .eq("trainer_id", trainer.id)
    .is("student_id", null)
    .single();

  if (!template) {
    return NextResponse.json({ error: "Template não encontrado" }, { status: 404 });
  }

  // Cria nova ficha para o aluno
  const { data: novaFicha, error: errFicha } = await supabaseAdmin
    .from("workout_plans")
    .insert({ trainer_id: trainer.id, student_id: studentId, name: template.name, active: true })
    .select("id")
    .single();

  if (errFicha || !novaFicha) {
    return NextResponse.json({ error: "Erro ao criar ficha: " + errFicha?.message }, { status: 500 });
  }

  // Busca dias do template
  const { data: dias } = await supabaseAdmin
    .from("workout_days")
    .select("id, name, order_index")
    .eq("plan_id", templateId)
    .order("order_index");

  for (const dia of (dias ?? [])) {
    const { data: novoDia } = await supabaseAdmin
      .from("workout_days")
      .insert({ plan_id: novaFicha.id, name: dia.name, order_index: dia.order_index })
      .select("id")
      .single();

    if (!novoDia) continue;

    // Busca exercícios do dia
    const { data: exs } = await supabaseAdmin
      .from("workout_day_exercises")
      .select("*")
      .eq("workout_day_id", dia.id)
      .order("order_index");

    if (exs && exs.length > 0) {
      await supabaseAdmin.from("workout_day_exercises").insert(
        exs.map(ex => ({
          workout_day_id: novoDia.id,
          exercise_name:  ex.exercise_name,
          muscle_group:   ex.muscle_group,
          warmup_sets:    ex.warmup_sets,
          prep_sets:      ex.prep_sets,
          work_sets:      ex.work_sets,
          reps_work:      ex.reps_work,
          reps_prep:      ex.reps_prep,
          rest_seconds:   ex.rest_seconds,
          technique:      ex.technique,
          notes:          ex.notes,
          youtube_url:    ex.youtube_url,
          order_index:    ex.order_index,
        }))
      );
    }
  }

  return NextResponse.json({ planId: novaFicha.id });
}
