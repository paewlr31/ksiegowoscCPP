"use client";

import { useState } from "react";
import Link from "next/link";

export default function Cennik() {
  const [tab, setTab] = useState<"spolka" | "freelancer" | "konsultacje">("spolka");
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-serif text-4xl">Cennik</h1>
      <p className="mt-2 text-mosiadz">Aplikacja księgowa jest darmowa. Płacisz za obsługę biura.</p>
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {(
          [
            ["spolka", "Spółka z o.o."],
            ["freelancer", "Freelancer"],
            ["konsultacje", "Konsultacje"],
          ] as const
        ).map(([k, l]) => (
          <button key={k} type="button" onClick={() => setTab(k)} className={`rounded-xl border px-4 py-4 text-left ${tab === k ? "border-las bg-[#eff6ff]" : "border-linia"}`}>
            <p className="font-medium">{l}</p>
          </button>
        ))}
      </div>

      {tab === "spolka" && (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            ["Uśpiona", "249", "Spółka bez ruchu"],
            ["Starter", "499", "do 10 dok./m-c"],
            ["Growth", "1499", "do 100 dok./m-c"],
            ["Scale", "4000", "do 500 dok./m-c"],
          ].map(([n, c, d]) => (
            <article key={n} className="rounded-2xl border border-linia p-5">
              <h2 className="font-medium">{n}</h2>
              <p className="mt-2 font-serif text-3xl text-las">
                od {c} <span className="text-base text-mosiadz">zł netto</span>
              </p>
              <p className="mt-2 text-sm text-mosiadz">{d}</p>
            </article>
          ))}
          <p className="md:col-span-2 lg:col-span-4 text-sm text-mosiadz">Nadlimit: 9 zł netto / dokument. Kadry: 75 zł netto / pracownik / m-c.</p>
        </div>
      )}
      {tab === "freelancer" && (
        <div className="mt-8 rounded-2xl border border-linia p-6">
          <p>Prowizja biura: <strong>2% od faktury, nie mniej niż 10 zł</strong>. Ty wysyłasz pro formę → klient płaci → my wystawiamy FV VAT → wypłata minus prowizja i zaliczka PIT.</p>
        </div>
      )}
      {tab === "konsultacje" && (
        <ul className="mt-8 space-y-3 rounded-2xl border border-linia p-6 text-sm">
          <li>100 zł netto / 30 min — działalność nierejestrowana</li>
          <li>300 zł netto / 30 min — spółka</li>
          <li>200 zł netto / 30 min — freelancer</li>
        </ul>
      )}
      <Link href="/kontakt" className="mt-8 inline-block rounded-lg bg-las px-5 py-3 text-white">
        Zostaw telefon
      </Link>
    </div>
  );
}
