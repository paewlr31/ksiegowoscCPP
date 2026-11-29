"use client";

import Link from "next/link";
import { Alerty, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

export default function KsiegowyPage() {
  const { dane, blad, msg, odswiez } = useModuly();
  useMountOdswiez(odswiez);
  const ocr = (dane?.ocr as { id: string; status: string; nazwaPliku: string }[]) || [];
  const jobs = (dane?.freelancerJobs as { id: string; status: string; prowizja: number }[]) || [];
  const obowiazki = (dane?.obowiazki as { id: string; status: string; tytul: string; doKiedy: string }[]) || [];
  const kolejka = ocr.filter((x) => x.status === "do_weryfikacji");
  const freelaDoFv = jobs.filter((x) => x.status === "oplacona");
  const otwarte = obowiazki.filter((x) => x.status === "otwarte");
  const prowizje = jobs.filter((x) => x.status === "fv_vat" || x.status === "wyplacona").reduce((s, j) => s + 3.5, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Panel księgowego</h1>
        <p className="mt-1 text-sm text-mosiadz">To-Do spółki, kolejka OCR, freelancerzy, prowizje 3,50 zł (M23).</p>
      </div>
      <Alerty blad={blad} msg={msg} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["OCR do weryfikacji", kolejka.length, "/ocr"],
          ["Obowiązki otwarte", otwarte.length, "/kalendarz"],
          ["Freelancer → FV", freelaDoFv.length, "/freelancer"],
          ["Prowizje 3,50 (szt.)", `${prowizje.toFixed(2)} zł`, "/freelancer"],
        ].map(([t, v, href]) => (
          <Link key={String(t)} href={String(href)} className="rounded-2xl border border-linia bg-karta p-5 hover:border-las">
            <p className="text-sm text-mosiadz">{t}</p>
            <p className="mt-1 font-serif text-3xl">{v}</p>
          </Link>
        ))}
      </div>
      <Sekcja tytul="Najbliższe obowiązki">
        <ul className="space-y-2 text-sm">
          {otwarte.slice(0, 10).map((o) => (
            <li key={o.id} className="rounded-lg border border-linia px-3 py-2">{o.doKiedy} — {o.tytul}</li>
          ))}
          {otwarte.length === 0 ? <li className="text-mosiadz">Brak — wygeneruj w Kalendarzu.</li> : null}
        </ul>
      </Sekcja>
      <Sekcja tytul="Szybkie linki">
        <div className="flex flex-wrap gap-2 text-sm">
          {[
            ["/ksiegi", "Księgi"],
            ["/vat", "VAT/JPK"],
            ["/kadry", "Płace"],
            ["/bank", "Bank"],
            ["/podatki", "CIT E / WHT / OSS"],
          ].map(([h, t]) => (
            <Link key={h} href={h} className="rounded-lg border border-linia px-3 py-2 hover:border-las">{t}</Link>
          ))}
        </div>
      </Sekcja>
    </div>
  );
}
