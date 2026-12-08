import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { pathTag } from "@/lib/wp";

/**
 * Chamado pelo plugin "Mater Prime Headless" sempre que algo é salvo no WordPress.
 * POST /api/revalidate  (cabeçalho x-revalidate-secret)
 * body: { tags?: string[], paths?: string[], mode?: "hard" }
 *
 * Invalidação seletiva, sem deixar o site "frio":
 * - URLs editadas (paths): expiram na hora; a próxima visita já recebe a versão nova.
 * - Demais páginas: stale-while-revalidate; continuam saindo do cache (HIT) e são
 *   atualizadas em segundo plano (listagens, home, blocos que mostram dados de outras páginas).
 * - mode "hard" (botão "Atualizar site" no painel): expira tudo na hora.
 */
export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-revalidate-secret") || req.nextUrl.searchParams.get("secret");
  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ ok: false, message: "Segredo inválido" }, { status: 401 });
  }
  let body: { tags?: string[]; paths?: string[]; mode?: string } = {};
  try {
    body = await req.json();
  } catch {
    /* corpo vazio = atualização geral em segundo plano */
  }
  const hard = body.mode === "hard";
  const paths = (body.paths || []).filter(Boolean);
  const tags = body.tags?.length ? body.tags : ["wp"];

  for (const p of paths) {
    revalidateTag(pathTag(p), { expire: 0 });
    revalidatePath(p);
  }
  for (const t of tags) revalidateTag(t, hard ? { expire: 0 } : "max");
  if (hard) revalidatePath("/", "layout");

  return NextResponse.json({ ok: true, mode: hard ? "hard" : "swr", tags, paths, at: new Date().toISOString() });
}

export async function GET(req: NextRequest) {
  return POST(req);
}
