import { NextResponse } from "next/server";
import {
  znajdzUserPoEmail,
  sprawdzHaslo,
  utworzToken,
  ustawCookieSesji,
  listaMemberships,
  ensureBootstrapAdmin,
} from "@/lib/auth";
import { ensureSchema } from "@/lib/schema";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    await ensureSchema();
    await ensureBootstrapAdmin();
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const user = await znajdzUserPoEmail(email);
    if (!user || !(await sprawdzHaslo(password, user.password_hash))) {
      return NextResponse.json({ blad: "Błędny e-mail lub hasło." }, { status: 401 });
    }
    const mem = await listaMemberships(user.id);
    const companyId = mem[0]?.company_id ?? null;
    const token = await utworzToken({ userId: user.id, companyId });
    await ustawCookieSesji(token);
    return NextResponse.json({
      ok: true,
      platformRole: user.platform_role,
      companyId,
      companies: mem,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Błąd logowania";
    return NextResponse.json({ blad: msg }, { status: 500 });
  }
}
