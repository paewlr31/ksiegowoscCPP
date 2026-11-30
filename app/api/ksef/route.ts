import { wymagajKontekstu } from "@/lib/api-guard";
import { NextResponse } from "next/server";
import { wczytajBaze, zapiszFakture } from "@/lib/magazyn";
import { wyslijDoKsef } from "@/lib/wyslij-ksef";
import type { Faktura } from "@/lib/typy";

export const dynamic = "force-dynamic";

/** NIP testowy jest wspólny — numery FV/1/11/2026 są już zajęte przez innych. */
function unikalnyNumerKsef(typ: Faktura["typ"]): string {
  const prefiks = { proforma: "PRO", zaliczkowa: "FZAL", koncowa: "FV", korekta: "FK" }[typ];
  const t = Date.now().toString(36).toUpperCase();
  const r = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefiks}/${t}-${r}`;
}

function toDuplikat(msg: string) {
  return /duplikat|duplicate|już istnieje|already exists|numer.*zaję/i.test(msg);
}

export async function POST(zadanie: Request) {
  try {
    const ctx = await wymagajKontekstu("invoices.write");
    if (!ctx.ok) return ctx.response;
    const companyId = ctx.companyId;
    const { id, forceNowyNumer } = (await zadanie.json()) as { id: string; forceNowyNumer?: boolean };
    const baza = await wczytajBaze(companyId);
    const faktura = baza.faktury.find((f) => f.id === id);
    if (!faktura) return NextResponse.json({ blad: "Nie ma takiej faktury." }, { status: 404 });
    if (faktura.typ === "proforma") {
      return NextResponse.json({ blad: "Proforma nie idzie do KSeF." }, { status: 400 });
    }

    let aktualna: Faktura = faktura;
    let wynik;
    let zmienionoNumer = "";
    const zajete: string[] = [];

    // Od razu nowy numer, jeśli poprzednia próba skończyła się duplikatem albo user wymusza
    if (forceNowyNumer || toDuplikat(faktura.ksefStatus || "")) {
      const numer = unikalnyNumerKsef(aktualna.typ);
      zajete.push(aktualna.numer, numer);
      aktualna = { ...aktualna, numer, ksefStatus: "" };
      baza.faktury = baza.faktury.map((f) => (f.id === aktualna.id ? aktualna : f));
      zmienionoNumer = numer;
      await zapiszFakture(aktualna, companyId);
    }

    for (let proba = 0; proba < 8; proba++) {
      try {
        wynik = await wyslijDoKsef(aktualna, baza.firma, baza.faktury);
        break;
      } catch (blad) {
        const komunikat = blad instanceof Error ? blad.message : "Błąd KSeF";
        if (!toDuplikat(komunikat) || proba === 7) {
          const odrzucona = { ...aktualna, ksefStatus: komunikat };
          await zapiszFakture(odrzucona, companyId);
          return NextResponse.json(
            {
              blad: toDuplikat(komunikat)
                ? `${komunikat} — kliknij ponownie: nadamy kolejny unikalny numer (wspólny NIP testowy 1111111111).`
                : komunikat,
              faktura: odrzucona,
              duplikat: toDuplikat(komunikat),
            },
            { status: 500 },
          );
        }
        zajete.push(aktualna.numer);
        const numer = unikalnyNumerKsef(aktualna.typ);
        zajete.push(numer);
        aktualna = { ...aktualna, numer, ksefStatus: "" };
        baza.faktury = baza.faktury.map((f) => (f.id === aktualna.id ? aktualna : f));
        zmienionoNumer = numer;
        await zapiszFakture(aktualna, companyId);
      }
    }

    if (!wynik) return NextResponse.json({ blad: "KSeF nie przyjął faktury." }, { status: 500 });
    const opis = zmienionoNumer
      ? `Sukces. Numer zmieniony na ${zmienionoNumer} (uniknięcie duplikatu na NIP testowym).`
      : wynik.opis;
    const zapisana = { ...aktualna, ksefNumer: wynik.numer, ksefStatus: opis };
    await zapiszFakture(zapisana, companyId);
    return NextResponse.json({ ...wynik, opis, faktura: zapisana });
  } catch (blad) {
    const komunikat = blad instanceof Error ? blad.message : "Błąd KSeF";
    return NextResponse.json({ blad: komunikat }, { status: 500 });
  }
}
