import { NextResponse } from "next/server";
import { wymagajKontekstu } from "@/lib/api-guard";
import { wczytajModuly, patchModuly } from "@/lib/company-store";
import { bilansIRzs } from "@/lib/engines/ledger";
import { dekretZFaktury, dekretZKosztu } from "@/lib/engines/auto-dekret";
import {
  generujChecklisteRoczna,
  generujCit8Notatke,
  generujOswiadczenieZarzadu,
  generujSprawozdanieTekst,
  generujUchwaleSf,
  type DaneRoczne,
} from "@/lib/engines/pakiet-roczny";
import { wczytajBaze } from "@/lib/magazyn";
import { aktualnaSesja } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function zbierzDane(companyId: string, rok: number): Promise<DaneRoczne> {
  const baza = await wczytajBaze(companyId);
  // upewnij się, że FV/koszty są w KG
  await patchModuly(companyId, (m) => {
    m.dekrety = m.dekrety.filter((d) => d.dokumentTyp !== "FV" && d.dokumentTyp !== "KOSZT");
    for (const f of baza.faktury) {
      const d = dekretZFaktury(f);
      if (d) m.dekrety.unshift(d);
    }
    for (const k of baza.koszty) {
      const d = dekretZKosztu(k);
      if (d) m.dekrety.unshift(d);
    }
  });
  const mod = await wczytajModuly(companyId);
  const sf = bilansIRzs(mod);
  const citStawka = baza.firma.cit === "mala" ? 9 : 19;
  const podstawa = Math.max(0, sf.rzis.wynik);
  const sesja = await aktualnaSesja();
  return {
    rok,
    firma: baza.firma,
    bilans: sf.bilans,
    rzis: sf.rzis,
    cit: {
      stawka: citStawka,
      podstawa: Math.round(podstawa * 100) / 100,
      podatek: Math.round(podstawa * (citStawka / 100) * 100) / 100,
    },
    prezes: sesja?.name || "Prezes Zarządu",
    wspolnik: "Wspólnik / Wspólnicy",
    dataUchwaly: new Date().toISOString().slice(0, 10),
  };
}

function plik(nazwa: string, tresc: string) {
  return new NextResponse(tresc, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nazwa}"`,
    },
  });
}

export async function GET(req: Request) {
  try {
    const ctx = await wymagajKontekstu("ledger.read");
    if (!ctx.ok) return ctx.response;
    const url = new URL(req.url);
    const rok = Number(url.searchParams.get("rok")) || new Date().getFullYear();
    const typ = url.searchParams.get("typ") || "all";
    const d = await zbierzDane(ctx.companyId, rok);

    if (typ === "uchwala") return plik(`uchwala-SF-${rok}.txt`, generujUchwaleSf(d));
    if (typ === "zarzad") return plik(`oswiadczenie-zarzadu-${rok}.txt`, generujOswiadczenieZarzadu(d));
    if (typ === "sf") return plik(`sprawozdanie-finansowe-${rok}.txt`, generujSprawozdanieTekst(d));
    if (typ === "cit8") return plik(`cit8-notatka-${rok}.txt`, generujCit8Notatke(d));
    if (typ === "checklista") return plik(`checklista-rok-${rok}.txt`, generujChecklisteRoczna(d));

    // all — jeden ZIP-like jako jeden plik zbiorczy
    const zbiorczy = [
      "========== UCHWAŁA ==========",
      generujUchwaleSf(d),
      "\n========== OŚWIADCZENIE ZARZĄDU ==========\n",
      generujOswiadczenieZarzadu(d),
      "\n========== SPRAWOZDANIE FINANSOWE ==========\n",
      generujSprawozdanieTekst(d),
      "\n========== CIT-8 NOTATKA ==========\n",
      generujCit8Notatke(d),
      "\n========== CHECKLISTA ==========\n",
      generujChecklisteRoczna(d),
    ].join("\n");
    return plik(`PAKIET-ROCZNY-${rok}-komplet.txt`, zbiorczy);
  } catch (e) {
    return NextResponse.json({ blad: e instanceof Error ? e.message : "Błąd" }, { status: 500 });
  }
}
