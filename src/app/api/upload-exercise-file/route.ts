import { NextRequest, NextResponse } from "next/server";
import { createBrowserClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Gera URL assinada para o browser fazer upload direto no Supabase Storage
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

  const { tipo, ext } = await req.json();
  if (!tipo || !ext) return NextResponse.json({ error: "Parâmetros inválidos" }, { status: 400 });

  const path = `${tipo}/${Date.now()}.${ext}`;

  const { data, error } = await supabaseAdmin.storage
    .from("exercises")
    .createSignedUploadUrl(path);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: { publicUrl } } = supabaseAdmin.storage.from("exercises").getPublicUrl(path);

  return NextResponse.json({ signedUrl: data.signedUrl, token: data.token, path, publicUrl });
}
