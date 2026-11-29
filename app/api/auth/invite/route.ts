import { NextResponse } from "next/server";
import {
  aktualnaSesja,
  znajdzUserPoEmail,
  utworzUser,
  dodajMembership,
  pobierzSpolkePoPublicId,
} from "@/lib/auth";
import { mozeZaprosic, type RolaSpolki } from "@/lib/role";
import { ensureSchema } from "@/lib/schema";

export const dynamic = "force-dynamic";

/** Prezes/admin zaprasza użytkownika do spółki po e-mailu + roli. */
export async function POST(req: Request) {
  try {
    await ensureSchema();
    const sesja = await aktualnaSesja();
    if (!sesja) return NextResponse.json({ blad: "Zaloguj się." }, { status: 401 });

    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const role = String(body.role || "") as RolaSpolki;
    const name = String(body.name || email.split("@")[0]);
    const password = String(body.tempPassword || "ZmienMnie123!");
    let companyId = sesja.companyId;

    if (body.companyPublicId) {
      const c = await pobierzSpolkePoPublicId(String(body.companyPublicId));
      if (!c) return NextResponse.json({ blad: "Nie znaleziono spółki po ID." }, { status: 404 });
      companyId = c.id;
    }

    if (!companyId) return NextResponse.json({ blad: "Brak spółki w kontekście." }, { status: 400 });
    if (!["ksiegowy", "magazynier", "prezes", "freelancer"].includes(role)) {
      return NextResponse.json({ blad: "Nieprawidłowa rola." }, { status: 400 });
    }
    if (!mozeZaprosic(sesja, role) && sesja.platformRole !== "platform_admin") {
      return NextResponse.json({ blad: "Nie możesz nadać tej roli." }, { status: 403 });
    }

    let user = await znajdzUserPoEmail(email);
    if (!user) {
      user = await utworzUser({ email, name, password });
    }
    await dodajMembership({ userId: user.id, companyId, role });
    return NextResponse.json({
      ok: true,
      email,
      role,
      tymczasoweHaslo: user ? undefined : password,
      info: "Użytkownik dodany / zaktualizowany w membership.",
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Błąd";
    return NextResponse.json({ blad: msg }, { status: 500 });
  }
}
