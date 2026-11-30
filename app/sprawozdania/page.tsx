"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Alerty, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

const ROK = new Date().getFullYear();

function zl(n: number) {
  return `${n.toFixed(2).replace(".", ",")} zł`;
}

export default function SprawozdaniaPage() {
  const { dane, blad, msg, setMsg, odswiez, akcja, setBlad, loading } = useModuly();
  useMountOdswiez(odswiez, "sprawozdanie");
  const [syncMsg, setSyncMsg] = useState("");
  const bilans = dane?.bilans as { aktywaTrwale: number; aktywaObrotowe: number; aktywaRazem: number; wynik: number } | undefined;
  const rzis = dane?.rzis as { przychody: number; koszty: number; wynik: number } | undefined;
  const cit = dane?.citSzacunek as { stawka: number; podstawa: number; podatek: number } | undefined;
  const firma = dane?.firma as { nazwa?: string; cit?: string; platnikVat?: boolean } | undefined;
  const syncInfo = dane?.sync as { fv?: number; koszty?: number } | undefined;

  const liveUchwala = useMemo(() => {
    if (!rzis || !bilans || !cit) return "";
    const wynik = rzis.wynik;
    const podzial =
      wynik >= 0
        ? `zysk netto ${zl(wynik)} → kapitał zapasowy (bez dywidendy)`
        : `strata ${zl(Math.abs(wynik))} → pokrycie z kapitału zapasowego / lat przyszłych`;
    return `UCHWAŁA NR 1/${ROK} — ${firma?.nazwa || "spółka"}
Zatwierdza SF za ${ROK}:
• aktywa razem ${zl(bilans.aktywaRazem)} (trwałe ${zl(bilans.aktywaTrwale)} / obrotowe ${zl(bilans.aktywaObrotowe)})
• przychody ${zl(rzis.przychody)} · koszty ${zl(rzis.koszty)} · wynik ${zl(rzis.wynik)}
Podział wyniku: ${podzial}
CIT szacunek ${cit.stawka}%: ${zl(cit.podatek)} (podstawa ${zl(cit.podstawa)})
→ upoważnia Zarząd do złożenia SF do KRS/RDF.`;
  }, [rzis, bilans, cit, firma?.nazwa]);

  async function przeksieguj() {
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

  const zero = !rzis || (rzis.przychody === 0 && rzis.koszty === 0);
  const fakturyN = Number(dane?.faktury ?? 0);
  const dekretyN = Number(dane?.dekretyAuto ?? 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Sprawozdania i pakiet po roku</h1>
        <p className="mt-1 text-sm text-mosiadz">
          FV w systemie → automatycznie w księgach → liczby w uchwale / SF / CIT-8. Nic nie księgujesz ręcznie.
        </p>
      </div>
      <Alerty blad={blad} msg={msg || syncMsg} />

      <Sekcja tytul="Status (live)" opis="Wejście na tę stronę samo przeksięgowuje FV. Odśwież po dodaniu faktury.">
        {loading ? <p className="text-sm text-mosiadz">Ładowanie i sync…</p> : null}
        <dl className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Faktury w bazie", fakturyN],
            ["Auto-dekrety FV/koszty", dekretyN],
            ["Ostatni sync FV", syncInfo?.fv ?? "—"],
            ["Ostatni sync koszty", syncInfo?.koszty ?? "—"],
          ].map(([t, v]) => (
            <div key={String(t)} className="rounded-lg border border-linia p-3">
              <dt className="text-mosiadz">{t}</dt>
              <dd className="font-serif text-2xl">{v}</dd>
            </div>
          ))}
        </dl>
        {zero && fakturyN > 0 ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Masz {fakturyN} FV, a RZiS jeszcze 0 — kliknij „Przeksięguj teraz”, potem odśwież /ksiegi.
          </p>
        ) : null}
        {zero && fakturyN === 0 ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Brak faktur w tej spółce. Idź na <Link className="underline" href="/faktury">Faktury</Link>, wystaw FV, wróć tutaj — liczby pojawią się same.
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <button type="button" className="rounded-lg bg-las px-4 py-2 text-white" onClick={przeksieguj}>
            Przeksięguj teraz
          </button>
          <button type="button" className="rounded-lg border border-linia px-4 py-2" onClick={() => odswiez("sprawozdanie")}>
            Odśwież liczby
          </button>
          <Link href="/ksiegi" className="rounded-lg border border-linia px-4 py-2 text-sm">
            Otwórz księgi →
          </Link>
        </div>
      </Sekcja>

      <Sekcja tytul="Liczby z KG (wchodzą do uchwał na bieżąco)">
        <dl className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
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
                {typeof v === "number" ? (String(t).includes("Stawka") ? `${v}%` : zl(v)) : "—"}
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-mosiadz">
          {firma?.nazwa} · CIT {firma?.cit === "mala" ? "9%" : "19%"} · VAT {firma?.platnikVat ? "tak" : "nie"}
        </p>
      </Sekcja>

      <Sekcja tytul="Podgląd uchwały (żyje z FV)" opis="To samo co w pliku do pobrania — liczby aktualizują się po każdej FV.">
        <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-xs leading-relaxed text-atrament">
          {liveUchwala || "Dodaj fakturę albo kliknij Przeksięguj — tu pojawi się treść z kwotami."}
        </pre>
      </Sekcja>

      <Sekcja
        tytul="Pobierz dokumenty (Twoje liczby w środku)"
        opis="Każdy plik ma wstawione przychody, koszty, wynik, aktywa, CIT. Gotowe do podpisu / prezentacji."
      >
        <div className="flex flex-wrap gap-2">
          <a className="rounded-lg bg-las px-4 py-2 text-sm text-white" href={link("all")}>
            1. Pobierz KOMPLET
          </a>
          <a className="rounded-lg border border-linia px-4 py-2 text-sm" href={link("uchwala")}>
            Uchwała ZZW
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
      </Sekcja>

      <Sekcja tytul="Co idzie na bramkę testową? (prezentacja)">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-linia text-mosiadz">
                <th className="py-2">Dokument</th>
                <th>Bramka testowa?</th>
                <th>Gdzie kliknąć / jak udowodnić</th>
              </tr>
            </thead>
            <tbody className="align-top">
              <tr className="border-b border-linia/60">
                <td className="py-2 font-medium">KSeF (FV)</td>
                <td className="text-emerald-700">TAK — api-test.ksef.mf.gov.pl</td>
                <td>
                  <Link className="text-las underline" href="/faktury">
                    Faktury → Wyślij do KSeF
                  </Link>
                  . Sukces = numer KSeF na fakturze (nie sandbox „udawany” lokalnie).
                </td>
              </tr>
              <tr className="border-b border-linia/60">
                <td className="py-2 font-medium">JPK_V7</td>
                <td className="text-emerald-700">TAK — test-e-dokumenty.mf.gov.pl</td>
                <td>
                  <Link className="text-las underline" href="/vat">
                    VAT / JPK → Generuj i wyślij
                  </Link>
                  . Potwierdzenie: numer referencyjny + UPO / status 200 w historii.
                </td>
              </tr>
              <tr className="border-b border-linia/60">
                <td className="py-2 font-medium">CIT-8</td>
                <td className="text-amber-800">NIE jak JPK — tu generujemy liczby/notatkę</td>
                <td>
                  Pobierz „Notatka CIT-8” powyżej. e-Deklaracje nie mają publicznej bramki demo jak JPK;
                  na prezentacji pokazujesz wyliczenie z systemu (podstawa + {cit?.stawka ?? 9}%).
                </td>
              </tr>
              <tr className="border-b border-linia/60">
                <td className="py-2 font-medium">SF + uchwała + KRS/RDF</td>
                <td className="text-amber-800">NIE — brak sandboxu MF/KRS</td>
                <td>
                  Pobierz KOMPLET / uchwałę / SF. Udowodnienie = plik z Twoimi kwotami z KG. Składanie do KRS = produkcja + podpis.
                </td>
              </tr>
              <tr>
                <td className="py-2 font-medium">PIT od umów</td>
                <td className="text-amber-800">NIE bramka JPK — wyliczenie w płacach</td>
                <td>
                  <Link className="text-las underline" href="/place">
                    Płace
                  </Link>{" "}
                  / checklista roczna — PIT-4R/PIT-11 to e-Deklaracje (jak CIT-8).
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-mosiadz">
          Na demo: udowadniasz bramkę na <strong>KSeF</strong> i <strong>JPK</strong>. Pakiet roczny (CIT-8/SF/uchwała) = automatyczne dokumenty z liczbami — nie ma testowej bramki KRS ani CIT-8 jak JPK.
        </p>
      </Sekcja>
    </div>
  );
}
