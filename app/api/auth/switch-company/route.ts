import { NextResponse } from "next/server";
import { aktualnaSesja, przełaczSpolke, listaMemberships, pobierzSpolke } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const sesja = await aktualnaSesja();
  if (!sesja) return NextResponse.json({ blad: "Zaloguj się." }, { status: 401 });
  const { companyId } = await req.json();
  if (!companyId) return NextResponse.json({ blad: "Brak companyId" }, { status: 400 });

  if (sesja.platformRole === "platform_admin") {
    const c = await pobierzSpolke(String(companyId));
    if (!c) return NextResponse.json({ blad: "Nie ma takiej spółki." }, { status: 404 });
    await przełaczSpolke(sesja.userId, String(companyId));
    return NextResponse.json({ ok: true });
  }

  const mem = await listaMemberships(sesja.userId);
  if (!mem.some((m) => m.company_id === companyId)) {
    return NextResponse.json({ blad: "Brak dostępu do tej spółki." }, { status: 403 });
  }
  await przełaczSpolke(sesja.userId, String(companyId));
  return NextResponse.json({ ok: true });
}
