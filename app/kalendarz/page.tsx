"use client";

import { useState } from "react";
import { Alerty, Pole, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

export default function KalendarzPage() {
  const { dane, blad, msg, odswiez, akcja } = useModuly();
  useMountOdswiez(odswiez);
  const lista = (dane?.obowiazki as { id: string; tytul: string; gdzie: string; doKiedy: string; jak: string; status: string; modul: string }[]) || [];
  const [rok, setRok] = useState(new Date().getFullYear());
  const [miesiac, setMiesiac] = useState(new Date().getMonth() + 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Kalendarz obowiązków</h1>
        <p className="mt-1 text-sm text-mosiadz">Gdzie / jak / do kiedy — terminy VAT, ZUS, PIT, PPK, OSS (M16).</p>
      </div>
      <Alerty blad={blad} msg={msg} />
      <Sekcja tytul="Generuj na miesiąc">
        <div className="flex flex-wrap gap-2">
          <Pole label="Rok"><input type="number" value={rok} onChange={(e) => setRok(Number(e.target.value))} /></Pole>
          <Pole label="Miesiąc"><input type="number" min={1} max={12} value={miesiac} onChange={(e) => setMiesiac(Number(e.target.value))} /></Pole>
          <button type="button" className="self-end rounded-lg bg-las px-4 py-2 text-white" onClick={() => akcja({ akcja: "generuj_obowiazki", rok, miesiac })}>
            Generuj
          </button>
        </div>
      </Sekcja>
      <Sekcja tytul="Lista">
        <ul className="space-y-2 text-sm">
          {lista.map((o) => (
            <li key={o.id} className="rounded-lg border border-linia px-3 py-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{o.tytul}</p>
                  <p className="text-mosiadz">Do {o.doKiedy} · {o.gdzie}</p>
                  <p className="text-xs text-mosiadz">{o.jak}</p>
                </div>
                <button
                  type="button"
                  className="rounded border border-linia px-2 py-1 text-xs"
                  onClick={() => akcja({ akcja: "obowiazek_status", id: o.id, status: o.status === "zrobione" ? "otwarte" : "zrobione" })}
                >
                  {o.status === "zrobione" ? "✓ zrobione" : "otwarte"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Sekcja>
    </div>
  );
}
