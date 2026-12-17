import { NextRequest, NextResponse } from "next/server";
import { createBrowserClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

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

  const key = `${tipo}/${Date.now()}.${ext}`;

  // Vídeos → Cloudflare R2 (sem limite de 50MB)
  if (tipo === "videos") {
    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET!,
      Key: key,
      ContentType: `video/${ext === "mov" ? "quicktime" : ext}`,
    });
    const signedUrl = await getSignedUrl(r2, command, { expiresIn: 3600 });
    const publicUrl = `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${key}`;
    return NextResponse.json({ signedUrl, publicUrl, tipo: "r2" });
  }

  // Imagens → Supabase Storage (pequenas, sem problema)
  const path = `${tipo}/${Date.now()}.${ext}`;
  const { data, error } = await supabaseAdmin.storage
    .from("exercises")
    .createSignedUploadUrl(path);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: { publicUrl } } = supabaseAdmin.storage.from("exercises").getPublicUrl(path);
  return NextResponse.json({ signedUrl: data.signedUrl, token: data.token, path, publicUrl, tipo: "supabase" });
}
