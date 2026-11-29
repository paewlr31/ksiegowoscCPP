import { NextResponse } from "next/server";
import { aktualnaSesja, listaMemberships } from "@/lib/auth";
import { uprawnieniaDla } from "@/lib/role";
import { ensureSchema } from "@/lib/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSchema();
  const sesja = await aktualnaSesja();
  if (!sesja) return NextResponse.json({ zalogowany: false });
  const companies =
    sesja.platformRole === "platform_admin"
      ? []
      : await listaMemberships(sesja.userId);
  return NextResponse.json({
    zalogowany: true,
    sesja,
    uprawnienia: [...uprawnieniaDla(sesja)],
    companies,
  });
}
