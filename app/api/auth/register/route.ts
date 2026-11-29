import { NextResponse } from "next/server";
import {
  znajdzUserPoEmail,
  utworzUser,
  utworzSpolkeZPrezesem,
  utworzToken,
  ustawCookieSesji,
} from "@/lib/auth";
import { ensureSchema } from "@/lib/schema";
import { domyslnaFirma } from "@/lib/typy";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    await ensureSchema();
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const name = String(body.name || "").trim();
    const typ = String(body.typ || "spolka"); // spolka | freelancer | ksiegowy
    const companyName = String(body.companyName || "").trim();

    if (!email || !password || password.length < 8 || !name) {
      return NextResponse.json({ blad: "Podaj imię, e-mail i hasło (min. 8 znaków)." }, { status: 400 });
    }
    if (await znajdzUserPoEmail(email)) {
      return NextResponse.json({ blad: "Ten e-mail już istnieje." }, { status: 409 });
    }

    const user = await utworzUser({ email, name, password });

    let companyId: string | null = null;
    if (typ === "spolka") {
      if (!companyName) {
        return NextResponse.json({ blad: "Podaj nazwę spółki." }, { status: 400 });
      }
      const firma = {
        ...domyslnaFirma(),
        nazwa: companyName,
        rodzaj: "spolka" as const,
        forma: "Spółka z o.o.",
        email,
        citEstonski: false,
      };
      const { company } = await utworzSpolkeZPrezesem({
        userId: user.id,
        companyName,
        nip: String(body.nip || ""),
        daneFirmy: firma,
      });
      companyId = company.id;
    } else if (typ === "freelancer") {
      // konto freelancera bez spółki księgowej klienta — członkostwo freelancera w „biurze” później
      const { company } = await utworzSpolkeZPrezesem({
        userId: user.id,
        companyName: `Freelancer: ${name}`,
        daneFirmy: { ...domyslnaFirma(), nazwa: name, email },
      });
      // nadpisz rolę na freelancer — prosty update
      const { dodajMembership } = await import("@/lib/auth");
      await dodajMembership({ userId: user.id, companyId: company.id, role: "freelancer" });
      companyId = company.id;
    }

    const token = await utworzToken({ userId: user.id, companyId });
    await ustawCookieSesji(token);
    return NextResponse.json({ ok: true, companyId, typ });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Błąd rejestracji";
    return NextResponse.json({ blad: msg }, { status: 500 });
  }
}
