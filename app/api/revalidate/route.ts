import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

/**
 * Chamado pelo plugin "Mater Prime Headless" sempre que algo é salvo no WordPress.
 * POST /api/revalidate  (cabeçalho x-revalidate-secret)
 * body: { tags?: string[], paths?: string[] }
 */
export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-revalidate-secret") || req.nextUrl.searchParams.get("secret");
  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ ok: false, message: "Segredo inválido" }, { status: 401 });
  }
  let body: { tags?: string[]; paths?: string[] } = {};
  try {
    body = await req.json();
  } catch {
    /* corpo vazio = revalida tudo */
  }
  const tags = body.tags?.length ? body.tags : ["wp"];
  for (const t of tags) revalidateTag(t, { expire: 0 });
  // Garante que o HTML já gerado também seja descartado
  revalidatePath("/", "layout");
  for (const p of body.paths || []) revalidatePath(p);
  return NextResponse.json({ ok: true, tags, paths: body.paths || [], at: new Date().toISOString() });
}

export async function GET(req: NextRequest) {
  return POST(req);
}
