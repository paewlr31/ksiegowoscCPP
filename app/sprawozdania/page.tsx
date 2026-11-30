"use client";

import { useState } from "react";
import Link from "next/link";
import { Alerty, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

const ROK = new Date().getFullYear();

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
      setSyncMsg(`OK: ${x.fv} faktur + ${x.koszty} kosztów w księgach.`);
      setMsg("Zaksięgowano automatycznie.");
    } else setSyncMsg("");
  }

  function link(typ: string) {
    return `/api/pakiet-roczny?rok=${ROK}&typ=${typ}`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Sprawozdania i pakiet po roku</h1>
        <p className="mt-1 text-sm text-mosiadz">
          Wklepujesz FV/koszty → auto dekret. Tu jednym kliknięciem: SF, uchwała z liczbami, oświadczenie zarządu, notatka CIT-8, checklista.
        </p>
      </div>
      <Alerty blad={blad} msg={msg || syncMsg} />

      <Sekcja tytul="0. Księgi z faktur" opis="Jeśli widać zera — najpierw to.">
        <button type="button" className="rounded-lg bg-las px-4 py-2 text-white" onClick={sync}>
          Przeksięguj wszystkie FV + koszty
        </button>
        <p className="text-xs text-mosiadz">
          FV: {String(dane?.faktury ?? "—")} · Koszty: {String(dane?.koszty ?? "—")} · Auto-dekrety: {String(dane?.dekretyAuto ?? "—")}
        </p>
      </Sekcja>

      <Sekcja tytul="Liczby z KG (wchodzą do uchwał)">
        <dl className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Przychody", rzis?.przychody],
            ["Koszty", rzis?.koszty],
            ["Wynik", rzis?.wynik],
            ["Aktywa razem", bilans?.aktywaRazem],
            ["CIT szacunek", cit?.podatek],
            ["Stawka CIT", cit?.stawka != null ? cit.stawka : 9],
          ].map(([t, v]) => (
            <div key={String(t)} className="rounded-lg border border-linia p-3">
              <dt className="text-mosiadz">{t}</dt>
              <dd className="font-serif text-2xl">
                {typeof v === "number" ? (String(t).includes("Stawka") ? `${v}%` : v.toFixed(2)) : "—"}
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-mosiadz">{firma?.nazwa} · CIT {firma?.cit === "mala" ? "9%" : "19%"} · VAT {firma?.platnikVat ? "tak" : "nie"}</p>
      </Sekcja>

      <Sekcja
        tytul="1. Generuj dokumenty po roku (automat + Twoje liczby)"
        opis="Każdy plik ma wstawione przychody, koszty, wynik, aktywa, szacunek CIT. Uchwała gotowa do podpisu."
      >
        <div className="flex flex-wrap gap-2">
          <a className="rounded-lg bg-las px-4 py-2 text-sm text-white" href={link("all")}>
            Pobierz KOMPLET (jeden plik)
          </a>
          <a className="rounded-lg border border-linia px-4 py-2 text-sm" href={link("uchwala")}>
            Uchwała ZZW (SF + podział wyniku)
          </a>
          <a className="rounded-lg border border-linia px-4 py-2 text-sm" href={link("zarzad")}>
            Oświadczenie Zarządu
          </a>
          <a className="rounded-lg border border-linia px-4 py-2 text-sm" href={link("sf")}>
            Sprawozdanie finansowe
          </a>
          <a className="rounded-lg border border-linia px-4 py-2 text-sm" href={link("cit8")}>
            Notatka CIT-8
          </a>
          <a className="rounded-lg border border-linia px-4 py-2 text-sm" href={link("checklista")}>
            Checklistę
          </a>
        </div>
        <p className="mt-3 text-xs text-mosiadz">
          KRS/RDF nie ma sandboxu jak JPK — generujesz tu treść + liczby, podpisujesz, składasz produkcyjnie. JPK_V7 i KSeF masz już na bramkach testowych.
        </p>
      </Sekcja>

      <Sekcja tytul="2. Co wysyłasz realnie (VAT 23% + CIT 9%)">
        <ul className="list-disc space-y-1 pl-5 text-sm text-mosiadz">
          <li>
            W roku: <Link className="text-las underline" href="/faktury">FV→KSeF</Link>,{" "}
            <Link className="text-las underline" href="/vat">JPK_V7</Link>, zaliczki CIT, ZUS/PIT jeśli UZ
          </li>
          <li>Po roku: SF + uchwała (tu) → KRS/RDF · CIT-8 (liczby tu → e-Deklaracje) · PIT od umów</li>
        </ul>
        <Link href="/ksiegi" className="mt-2 inline-block text-sm text-las underline">
          Dziennik dekretów →
        </Link>
      </Sekcja>
    </div>
  );
}
