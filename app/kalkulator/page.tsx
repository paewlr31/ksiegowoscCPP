"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

function pakiet(dok: number) {
  if (dok <= 0) return { nazwa: "Uśpiona", baza: 249, limit: 0 };
  if (dok <= 10) return { nazwa: "Starter", baza: 499, limit: 10 };
  if (dok <= 100) return { nazwa: "Growth", baza: 1499, limit: 100 };
  return { nazwa: "Scale", baza: 4000, limit: 500 };
}

export default function Kalkulator() {
  const [dok, setDok] = useState(25);
  const [prac, setPrac] = useState(2);
  const wynik = useMemo(() => {
    const p = pakiet(dok);
    const nad = Math.max(0, dok - p.limit) * 9;
    const kadry = Math.max(0, prac) * 75;
    const suma = p.baza + nad + kadry;
    return { ...p, nad, kadry, suma };
  }, [dok, prac]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-serif text-4xl">Kalkulator kosztów biura</h1>
      <p className="mt-2 max-w-2xl text-mosiadz">Za dużo obowiązków? Boisz się, że coś zawalisz — my zajmiemy się Tobą. Nie płacisz tylko za dokumenty, płacisz za święty spokój.</p>
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div className="rounded-2xl border border-linia p-6">
          <label className="pole">
            Ile dokumentów księgowych miesięcznie? ({dok})
            <input type="range" min={1} max={1000} value={dok} onChange={(e) => setDok(Number(e.target.value))} className="mt-3 w-full" />
          </label>
          <label className="pole mt-6">
            Liczba pracowników
            <input type="number" min={0} className="mt-1" value={prac} onChange={(e) => setPrac(Number(e.target.value))} />
          </label>
        </div>
        <div className="rounded-2xl border border-las bg-[#eff6ff] p-6">
          <p className="text-sm uppercase tracking-wide text-las">Najniższy wyliczony koszt</p>
          <p className="mt-2 font-serif text-5xl text-atrament">{wynik.suma} zł</p>
          <p className="mt-1 text-sm text-mosiadz">netto / m-c</p>
          <ul className="mt-6 space-y-2 text-sm">
            <li>Pakiet {wynik.nazwa}: {wynik.baza} zł</li>
            <li>Dodatkowe dokumenty: {wynik.nad} zł</li>
            <li>Obsługa kadrowa: {wynik.kadry} zł</li>
          </ul>
          <Link href="/kontakt" className="mt-6 inline-block rounded-lg bg-las px-4 py-2 text-white">
            Zostaw telefon
          </Link>
        </div>
      </div>
    </div>
  );
}
