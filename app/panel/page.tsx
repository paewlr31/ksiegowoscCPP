"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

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
          Happy path: prezes wgrywa faktury, koszty/wyciągi i dokumenty magazynowe. Księgowy domyka VAT/JPK/CIT. Magazynier ogarnia stany. Admin platformy zarządza całym systemem.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["/panel/firma", "Dane spółki", "NIP, rachunki, CIT"],
          ["/faktury/nowa", "Wystaw fakturę", "Sprzedaż / korekty"],
          ["/magazyn", "Magazyn", "PZ / WZ / FIFO"],
          ["/vat", "VAT i JPK", "Generowanie plików"],
          ["/panel/zespol", "Zespół", "Dodaj księgowego / magazyniera"],
          ["/pomoc", "Pomoc", "Jak używać systemu"],
        ].map(([href, t, d]) => (
          <Link key={href} href={href} className="rounded-2xl border border-linia bg-white p-5 shadow-sm transition hover:border-las hover:shadow-kartka">
            <p className="font-medium text-atrament">{t}</p>
            <p className="mt-1 text-sm text-mosiadz">{d}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
