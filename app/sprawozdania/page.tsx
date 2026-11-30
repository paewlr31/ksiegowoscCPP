"use client";

import { useState } from "react";
import Link from "next/link";
import { Alerty, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

export default function SprawozdaniaPage() {
  const { dane, blad, msg, setMsg, odswiez, akcja, setBlad } = useModuly();
  useMountOdswiez(odswiez, "sprawozdanie");
  const [syncMsg, setSyncMsg] = useState("");
  const bilans = dane?.bilans as { aktywaTrwale: number; aktywaObrotowe: number; aktywaRazem: number; wynik: number } | undefined;
  const rzis = dane?.rzis as { przychody: number; koszty: number; wynik: number } | undefined;
  const cit = dane?.citSzacunek as { stawka: number; podstawa: number; podatek: number } | undefined;
  const firma = dane?.firma as { nazwa?: string; cit?: string; platnikVat?: boolean } | undefined;

  async function sync() {
    setSyncMsg("Przeksięgowuję FV i koszty…");
    setBlad("");
    const r = await akcja({ akcja: "sync_dekrety" }, "sprawozdanie");
    if (r && (r as { ok?: boolean }).ok) {
      const x = r as { fv: number; koszty: number };
      setSyncMsg(`OK: ${x.fv} faktur + ${x.koszty} kosztów → księgi. Odświeżono bilans/RZiS.`);
      setMsg("Zaksięgowano automatycznie.");
    } else setSyncMsg("");
  }

  function pobierzPakiet() {
    const tekst = [
      `PAKIET ROCZNY (demo) — ${firma?.nazwa || "spółka"}`,
      `CIT: ${firma?.cit === "mala" ? "9%" : "19%"} · VAT: ${firma?.platnikVat ? "płatnik" : "nie"}`,
      "",
      "=== RZiS (z KG) ===",
      `Przychody: ${(rzis?.przychody ?? 0).toFixed(2)}`,
      `Koszty: ${(rzis?.koszty ?? 0).toFixed(2)}`,
      `Wynik: ${(rzis?.wynik ?? 0).toFixed(2)}`,
      "",
      "=== Bilans (uprosz.) ===",
      `Aktywa trwałe: ${(bilans?.aktywaTrwale ?? 0).toFixed(2)}`,
      `Aktywa obrotowe: ${(bilans?.aktywaObrotowe ?? 0).toFixed(2)}`,
      `Aktywa razem: ${(bilans?.aktywaRazem ?? 0).toFixed(2)}`,
      `Wynik: ${(bilans?.wynik ?? 0).toFixed(2)}`,
      "",
      "=== CIT-8 (szacunek z wyniku KG) ===",
      `Stawka: ${cit?.stawka ?? 9}%`,
      `Podstawa: ${(cit?.podstawa ?? 0).toFixed(2)}`,
      `Podatek: ${(cit?.podatek ?? 0).toFixed(2)}`,
      "",
      "CHECKLISTA PO ROKU (VAT 23% + CIT 9%):",
      "[ ] JPK_V7 za wszystkie miesiące (już w /vat)",
      "[ ] KSeF faktur (już per FV)",
      "[ ] CIT-8 — zeznanie roczne (termin ~3 mies. po roku)",
      "[ ] Sprawozdanie finansowe: bilans + RZiS + info dodatkowa",
      "[ ] Uchwała wspólników zatwierdzająca SF",
      "[ ] Złożenie SF do KRS/RDF (produkcja — brak sandbox jak JPK)",
      "[ ] PIT-4R / PIT-11 jeśli były umowy (UZ/UoP)",
      "",
      "Uwaga: to podstawa z automatycznych dekretów FV/kosztów. Info dodatkowa i RDF = poza demo bramek testowych.",
    ].join("\n");
    const blob = new Blob([tekst], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `pakiet-roczny-${new Date().getFullYear()}.txt`;
    a.click();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Sprawozdania finansowe</h1>
        <p className="mt-1 text-sm text-mosiadz">
          Bilans i RZiS z kont KG. Wklepujesz FV/koszty → system sam dekretuje (200/700/220, 400/210). Na koniec roku generujesz pakiet pod CIT-8 / SF.
        </p>
      </div>
      <Alerty blad={blad} msg={msg || syncMsg} />

      <Sekcja tytul="1. Przeksięguj FV i koszty do ksiąg" opis="Dla faktur wystawionych wcześniej (zanim było auto). Nowe FV księgują się same przy zapisie.">
        <div className="flex flex-wrap gap-2">
          <button type="button" className="rounded-lg bg-las px-4 py-2 text-white" onClick={sync}>
            Przeksięguj wszystkie FV + koszty
          </button>
          <Link href="/ksiegi" className="rounded-lg border border-linia px-4 py-2 text-sm">
            Zobacz dziennik / obrotówkę
          </Link>
        </div>
        <p className="text-xs text-mosiadz">
          Faktury: {String(dane?.faktury ?? "—")} · Koszty: {String(dane?.koszty ?? "—")} · Auto-dekrety FV/koszt: {String(dane?.dekretyAuto ?? "—")}
        </p>
      </Sekcja>

      <Sekcja tytul="Bilans">
        {!bilans ? (
          <p className="text-mosiadz text-sm">Brak danych.</p>
        ) : (
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div className="rounded-lg border border-linia p-3">
              <dt className="text-mosiadz">Aktywa trwałe</dt>
              <dd className="font-serif text-2xl">{bilans.aktywaTrwale.toFixed(2)}</dd>
            </div>
            <div className="rounded-lg border border-linia p-3">
              <dt className="text-mosiadz">Aktywa obrotowe</dt>
              <dd className="font-serif text-2xl">{bilans.aktywaObrotowe.toFixed(2)}</dd>
            </div>
            <div className="rounded-lg border border-linia p-3">
              <dt className="text-mosiadz">Aktywa razem</dt>
              <dd className="font-serif text-2xl">{bilans.aktywaRazem.toFixed(2)}</dd>
            </div>
            <div className="rounded-lg border border-linia p-3">
              <dt className="text-mosiadz">Wynik</dt>
              <dd className="font-serif text-2xl">{bilans.wynik.toFixed(2)}</dd>
            </div>
          </dl>
        )}
      </Sekcja>

      <Sekcja tytul="Rachunek zysków i strat">
        {!rzis ? (
          <p className="text-mosiadz text-sm">Brak danych.</p>
        ) : (
          <dl className="grid gap-2 text-sm sm:grid-cols-3">
            <div className="rounded-lg border border-linia p-3">
              <dt className="text-mosiadz">Przychody</dt>
              <dd className="font-serif text-2xl">{rzis.przychody.toFixed(2)}</dd>
            </div>
            <div className="rounded-lg border border-linia p-3">
              <dt className="text-mosiadz">Koszty</dt>
              <dd className="font-serif text-2xl">{rzis.koszty.toFixed(2)}</dd>
            </div>
            <div className="rounded-lg border border-linia p-3">
              <dt className="text-mosiadz">Wynik</dt>
              <dd className="font-serif text-2xl">{rzis.wynik.toFixed(2)}</dd>
            </div>
          </dl>
        )}
      </Sekcja>

      <Sekcja tytul="CIT 9% — szacunek z wyniku KG" opis="To nie jest wysyłka CIT-8; to podstawa pod zeznanie roczne.">
        <p className="text-sm">
          Stawka {cit?.stawka ?? 9}% · podstawa {(cit?.podstawa ?? 0).toFixed(2)} · szacowany CIT{" "}
          <strong>{(cit?.podatek ?? 0).toFixed(2)} zł</strong>
        </p>
      </Sekcja>

      <Sekcja
        tytul="2. Pakiet po roku obrotowym (VAT 23% + CIT 9%)"
        opis="KRS nie ma bramki testowej jak JPK — tu generujesz checklistę + liczby. Uchwała i RDF = produkcja."
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-mosiadz">
          <li>
            W trakcie roku: FV → KSeF, co miesiąc JPK_V7 (+ VAT), zaliczki CIT, ZUS/PIT jeśli umowy
          </li>
          <li>Po roku: CIT-8, SF (bilans/RZiS/info), uchwała wspólników, złożenie do KRS/RDF</li>
          <li>PIT-4R / PIT-11 — jeśli był kolega na UZ</li>
        </ul>
        <button type="button" className="mt-3 rounded-lg border border-las px-4 py-2 text-las" onClick={pobierzPakiet}>
          Pobierz pakiet roczny (TXT)
        </button>
      </Sekcja>
    </div>
  );
}
