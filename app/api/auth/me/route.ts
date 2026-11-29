import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { aktualnaSesja, listaMemberships } from "@/lib/auth";
import { uprawnieniaDla } from "@/lib/role";

export const dynamic = "force-dynamic";

export async function GET() {
  // Bez cookie — zero zapytań do Neon (nie odpalaj ensureSchema)
  const jar = await cookies();
  if (!jar.get("ks_sesja")?.value) {
    return NextResponse.json({ zalogowany: false });
  }

  const sesja = await aktualnaSesja();
  if (!sesja) return NextResponse.json({ zalogowany: false });
  const companies =
    sesja.platformRole === "platform_admin" ? [] : await listaMemberships(sesja.userId);
  return NextResponse.json({
    zalogowany: true,
    sesja,
    uprawnienia: [...uprawnieniaDla(sesja)],
    companies,
  });
}
