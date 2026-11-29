import { NextResponse } from "next/server";
import { aktualnaSesja } from "./auth";
import { ma, type Uprawnienie, type SesjaKontekst } from "./role";

export async function wymagajKontekstu(uprawnienie?: Uprawnienie): Promise<
  | { ok: true; sesja: SesjaKontekst; companyId: string }
  | { ok: false; response: NextResponse }
> {
  const sesja = await aktualnaSesja();
  if (!sesja) {
    return { ok: false, response: NextResponse.json({ blad: "Zaloguj się." }, { status: 401 }) };
  }
  if (uprawnienie && !ma(sesja, uprawnienie)) {
    return { ok: false, response: NextResponse.json({ blad: "Brak uprawnień." }, { status: 403 }) };
  }
  if (!sesja.companyId && sesja.platformRole !== "platform_admin") {
    return { ok: false, response: NextResponse.json({ blad: "Wybierz lub załóż spółkę." }, { status: 400 }) };
  }
  if (!sesja.companyId) {
    return { ok: false, response: NextResponse.json({ blad: "Admin: wybierz spółkę w panelu." }, { status: 400 }) };
  }
  return { ok: true, sesja, companyId: sesja.companyId };
}
