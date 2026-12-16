import { NextRequest, NextResponse } from "next/server";
import { createBrowserClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const token = authHeader.replace("Bearer ", "");
  const supabaseUser = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data: { user }, error: authErr } = await supabaseUser.auth.getUser(token);
  if (authErr || !user) return NextResponse.json({ error: "Token inválido" }, { status: 401 });

  const { data: trainer } = await supabaseAdmin
    .from("trainers").select("id").eq("user_id", user.id).single();
  if (!trainer) return NextResponse.json({ error: "Trainer não encontrado" }, { status: 403 });

  const { id, name, muscle_group, categoria, youtube_url, video_url, image_url } = await req.json();

  // Garante que só pode editar exercícios seus
  const { data: existing } = await supabaseAdmin
    .from("exercise_catalog").select("trainer_id").eq("id", id).single();
  if (!existing || existing.trainer_id !== trainer.id) {
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });
  }

  const { error } = await supabaseAdmin.from("exercise_catalog").update({
    name, muscle_group, categoria, youtube_url, video_url, image_url,
  }).eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
