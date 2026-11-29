"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const LINKI = [
  ["/panel/firma", "Dane spółki", "NIP, rachunki, CIT"],
  ["/faktury/nowa", "Wystaw fakturę", "Sprzedaż / korekty"],
  ["/koszty", "Koszty", "Zakupy i NKUP"],
  ["/ksiegi", "Księgi", "Dekrety Wn/Ma, obrotówka"],
  ["/rozrachunki", "Rozrachunki", "Wiekowanie 200/210"],
  ["/kontrahenci", "Kontrahenci / AML", "KYC 5 kroków"],
  ["/ocr", "OCR / dokumenty", "Kolejka weryfikacji"],
  ["/bank", "Bank", "Import MT940/CSV"],
  ["/kasa", "Kasa", "KP / KW"],
  ["/srodki-trwale", "Środki trwałe", "Amortyzacja, VAT-26"],
  ["/magazyn", "Magazyn", "PZ / WZ / RW / MM / FIFO"],
  ["/kadry", "Kadry i płace", "Macierz UoP/UZ/UoD"],
  ["/vat", "VAT i JPK", "Generowanie plików"],
  ["/cit", "CIT klasyczny", "Zaliczki"],
  ["/podatki", "E-CIT / WHT / OSS", "Ukryte zyski, import usług"],
  ["/dywidendy", "Dywidendy", "Wypłaty wspólników"],
  ["/finansowanie", "Finansowanie", "Pożyczki, leasing, PCC"],
  ["/inwestycje", "Inwestycje", "Akcje, lokaty"],
  ["/sprawozdania", "Sprawozdania", "Bilans / RZiS"],
  ["/raport", "Raport inwestorski", "Snapshot spółki"],
  ["/kalendarz", "Kalendarz", "Terminy urzędowe"],
  ["/freelancer", "Freelancer", "Proforma → wypłata"],
  ["/ksiegowy", "Panel księgowego", "To-Do i OCR"],
  ["/panel/zespol", "Zespół", "Role i zaproszenia"],
  ["/pomoc", "Pomoc", "Instrukcja krok po kroku"],
];

export default function Pulpit() {
  const [me, setMe] = useState<{ sesja?: { name: string; companyName: string | null; companyRole: string | null; companyPublicId: string | null; platformRole: string } } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then(setMe);
  }, []);

  const s = me?.sesja;
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-linia bg-karta p-6 shadow-kartka">
        <p className="font-serif text-4xl text-atrament">Cześć{s?.name ? `, ${s.name}` : ""}</p>
        <p className="mt-2 text-mosiadz">
          {s?.companyName || "Brak wybranej spółki"} · rola: <strong className="text-atrament">{s?.companyRole || s?.platformRole}</strong>
          {s?.companyPublicId ? ` · ID ${s.companyPublicId}` : ""}
        </p>
        <p className="mt-4 max-w-2xl text-sm text-mosiadz">
          Happy path: prezes wgrywa FV/koszty/WB/MAG → księgowy domyka księgi, VAT/JPK, płace → magazynier stany. Wszystkie moduły są w menu po lewej.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LINKI.map(([href, t, d]) => (
          <Link key={href} href={href} className="rounded-2xl border border-linia bg-white p-5 shadow-sm transition hover:border-las hover:shadow-kartka">
            <p className="font-medium text-atrament">{t}</p>
            <p className="mt-1 text-sm text-mosiadz">{d}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
