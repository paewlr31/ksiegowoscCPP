import type { Firma } from "../typy";

export type DaneRoczne = {
  rok: number;
  firma: Pick<Firma, "nazwa" | "nip" | "ulica" | "kod" | "miasto" | "cit" | "platnikVat" | "kodUrzedu" | "email">;
  bilans: { aktywaTrwale: number; aktywaObrotowe: number; aktywaRazem: number; wynik: number };
  rzis: { przychody: number; koszty: number; wynik: number };
  cit: { stawka: number; podstawa: number; podatek: number };
  wspolnik?: string;
  prezes?: string;
  dataUchwaly?: string;
};

function zl(n: number) {
  return `${(Math.round(n * 100) / 100).toFixed(2).replace(".", ",")} zł`;
}

function dataPl(iso?: string) {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });
}

/** Uchwała zwyczajnego zgromadzenia wspólników — zatwierdzenie SF + podział wyniku. */
export function generujUchwaleSf(d: DaneRoczne): string {
  const wynik = d.rzis.wynik;
  const zysk = wynik >= 0;
  const prezes = d.prezes || "Prezes Zarządu";
  const wspolnik = d.wspolnik || "Wspólnik / Wspólnicy";
  const podzial = zysk
    ? `1) zysk netto w kwocie ${zl(wynik)} przeznacza się na kapitał zapasowy spółki;\n2) nie uchwala się dywidendy za rok ${d.rok}.`
    : `1) stratę netto w kwocie ${zl(Math.abs(wynik))} pokrywa się z kapitału zapasowego, a w braku — z zysków lat przyszłych;\n2) nie uchwala się dywidendy.`;

  return `UCHWAŁA NR 1/${d.rok}
Zwyczajnego Zgromadzenia Wspólników
${d.firma.nazwa}
z siedzibą w ${d.firma.miasto || "………………"}
z dnia ${dataPl(d.dataUchwaly)}

w sprawie: zatwierdzenia sprawozdania finansowego za rok obrotowy ${d.rok}
oraz podziału wyniku finansowego

§ 1
Zgromadzenie Wspólników, działając na podstawie Kodeksu spółek handlowych, zatwierdza
sprawozdanie finansowe spółki ${d.firma.nazwa} (NIP ${d.firma.nip || "—"})
za rok obrotowy ${d.rok}, obejmujące w szczególności:

1) bilans, w którym suma aktywów wynosi ${zl(d.bilans.aktywaRazem)},
   w tym aktywa trwałe ${zl(d.bilans.aktywaTrwale)} oraz aktywa obrotowe ${zl(d.bilans.aktywaObrotowe)};
2) rachunek zysków i strat, w którym:
   - przychody: ${zl(d.rzis.przychody)},
   - koszty: ${zl(d.rzis.koszty)},
   - wynik netto: ${zl(d.rzis.wynik)}.

§ 2
Zgromadzenie Wspólników postanawia o podziale wyniku finansowego za rok ${d.rok} jak następuje:
${podzial}

§ 3
Zgromadzenie upoważnia Zarząd do złożenia zatwierdzonego sprawozdania finansowego
do Krajowego Rejestru Sądowego / repozytorium dokumentów finansowych (RDF)
w ustawowym terminie.

§ 4
Uchwała wchodzi w życie z dniem podjęcia.

_______________________________          _______________________________
${wspolnik}                               ${prezes}
(podpis)                                  (podpis Zarządu)

Wygenerowano automatycznie w systemie Biuro & Księgi — dokument roboczy do podpisu.
`;
}

/** Protokół / adnotacja Zarządu o sporządzeniu SF. */
export function generujOswiadczenieZarzadu(d: DaneRoczne): string {
  return `OŚWIADCZENIE ZARZĄDU
${d.firma.nazwa}
NIP ${d.firma.nip || "—"}, adres: ${d.firma.ulica}, ${d.firma.kod} ${d.firma.miasto}

z dnia ${dataPl(d.dataUchwaly)}

Zarząd oświadcza, że:

1. sporządził sprawozdanie finansowe za rok obrotowy ${d.rok} zgodnie z obowiązującymi
   przepisami o rachunkowości (w zakresie danych dostępnych w systemie księgowym);
2. bilans i rachunek zysków i strat odzwierciedlają stan wynikający z ewidencji księgowej
   (konta KG) na dzień sporządzenia;
3. suma aktywów: ${zl(d.bilans.aktywaRazem)};
4. wynik netto roku ${d.rok}: ${zl(d.rzis.wynik)};
5. spółka jest ${d.firma.platnikVat ? "czynnym podatnikiem VAT" : "niebędącą czynnym podatnikiem VAT"}
   oraz stosuje CIT według stawki ${d.cit.stawka}% (szacunek podatku od wyniku KG: ${zl(d.cit.podatek)}).

_______________________________
${d.prezes || "Prezes Zarządu"}

Dokument roboczy — Biuro & Księgi
`;
}

/** Uproszczona informacja dodatkowa + bilans/RZiS pod SF. */
export function generujSprawozdanieTekst(d: DaneRoczne): string {
  return `SPRAWOZDANIE FINANSOWE (wersja robocza / demo)
${d.firma.nazwa}
NIP: ${d.firma.nip || "—"}
Adres: ${d.firma.ulica}, ${d.firma.kod} ${d.firma.miasto}
Rok obrotowy: ${d.rok}
Data sporządzenia: ${dataPl()}

================================================================================
A. BILANS (uproszczenie z kont KG)
================================================================================
Aktywa trwałe (0xx):     ${zl(d.bilans.aktywaTrwale)}
Aktywa obrotowe (1-3xx): ${zl(d.bilans.aktywaObrotowe)}
AKTYWA RAZEM:            ${zl(d.bilans.aktywaRazem)}

Wynik finansowy (z RZiS): ${zl(d.bilans.wynik)}

Uwaga: pełny bilans KRS wymaga stron pasywów (kapitał, zobowiązania) — poniżej
paszywa w uproszczeniu demonstracyjnym:
- Kapitał / wynik: ${zl(d.bilans.wynik)}
- Pozostałe pasywa (do uzupełnienia z rozrachunków): zob. konta 2xx w /ksiegi

================================================================================
B. RACHUNEK ZYSKÓW I STRAT
================================================================================
Przychody (7xx):  ${zl(d.rzis.przychody)}
Koszty (4xx/73x): ${zl(d.rzis.koszty)}
WYNIK NETTO:      ${zl(d.rzis.wynik)}

================================================================================
C. INFORMACJA DODATKOWA (skrót)
================================================================================
1. Spółka prowadzi księgi handlowe w systemie Biuro & Księgi.
2. Przychody i koszty wynikają z automatycznej dekretacji faktur sprzedaży
   oraz kosztów (dokumenty źródłowe: FV, koszty).
3. VAT: ${d.firma.platnikVat ? "czynny płatnik; stawka podstawowa 23% na usługach WWW." : "nie dotyczy / zwolnienie."}
4. CIT: stawka ${d.cit.stawka}% (mała spółka = 9% gdy spełnione warunki).
5. Szacunkowy CIT od wyniku KG: podstawa ${zl(d.cit.podstawa)}, podatek ${zl(d.cit.podatek)}.
6. Sprawozdanie podlega zatwierdzeniu uchwałą Zgromadzenia Wspólników,
   a następnie złożeniu do KRS/RDF (brak publicznej bramki testowej jak JPK).

================================================================================
D. ZAŁĄCZNIKI DO WYGENEROWANIA / ZŁOŻENIA
================================================================================
[x] Bilans i RZiS (ten plik)
[x] Uchwała zatwierdzająca SF (osobny plik)
[x] Oświadczenie Zarządu (osobny plik)
[ ] CIT-8 — zeznanie w e-Deklaracjach (szacunek w osobnym pliku)
[ ] Złożenie do RDF/KRS (produkcja)
[ ] PIT-4R / PIT-11 — jeśli były umowy zlecenia/o pracę

Wygenerowano: Biuro & Księgi
`;
}

/** Szacunek / notatka pod CIT-8 (nie XML e-Deklaracji — checklista + liczby). */
export function generujCit8Notatke(d: DaneRoczne): string {
  return `NOTATKA DO CIT-8 (rok ${d.rok}) — ${d.firma.nazwa}
NIP ${d.firma.nip || "—"} · US kod ${d.firma.kodUrzedu || "—"}
CIT: ${d.cit.stawka}% (${d.firma.cit === "mala" ? "mała spółka — weryfikuj warunki 9%" : "stawka 19%"})

1. Dochód / strata z RZiS (KG): ${zl(d.rzis.wynik)}
2. Podstawa opodatkowania (szacunek = max(wynik, 0)): ${zl(d.cit.podstawa)}
3. Należny CIT (szacunek): ${zl(d.cit.podatek)}
4. Zaliczki zapłacone w roku: …………………… (uzupełnij z mikrorachunku)
5. Do zapłaty / nadpłata: ……………………

Termin: zeznanie CIT-8 składa się po zakończeniu roku obrotowego
(orientacyjnie do końca 3. miesiąca następnego roku — sprawdź aktualny termin).

Kanał: e-Deklaracje / bramka produkcyjna (nie test-e-dokumenty JPK_V7).
Ten plik NIE jest XML-em CIT-8 — to zestawienie liczb z systemu do przepisania / importu.

Data: ${dataPl()}
`;
}

export function generujChecklisteRoczna(d: DaneRoczne): string {
  return `CHECKLISTA PO ROKU ${d.rok} — sp. z o.o. VAT 23% + CIT ${d.cit.stawka}%
${d.firma.nazwa} · NIP ${d.firma.nip || "—"}

W TRAKCIE ROKU (powinno być domknięte):
[ ] Faktury w KSeF (test/prod)
[ ] JPK_V7M za każdy miesiąc + UPO
[ ] Zaliczki CIT na mikrorachunek
[ ] ZUS / PIT od umów (jeśli UZ/UoP)

PO ROKU:
[ ] SF: bilans + RZiS + info dodatkowa — WYGENEROWANE w systemie
[ ] Uchwała ZZW zatwierdzająca SF — WYGENEROWANA (do podpisu)
[ ] Oświadczenie Zarządu — WYGENEROWANE
[ ] CIT-8 — liczby w notatce; wysyłka e-Deklaracje
[ ] Złożenie SF do KRS/RDF (produkcja, podpis/PZ)
[ ] PIT-4R / PIT-11 (umowy)
[ ] Ewentualnie dywidenda / uchwała o podziale (jeśli inna niż w uchwale SF)

Liczby z systemu na ${dataPl()}:
Przychody ${zl(d.rzis.przychody)} | Koszty ${zl(d.rzis.koszty)} | Wynik ${zl(d.rzis.wynik)}
CIT szacunek ${zl(d.cit.podatek)} | Aktywa ${zl(d.bilans.aktywaRazem)}
`;
}
