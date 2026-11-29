"use client";

import { useState } from "react";
import { Alerty, Pole, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

export default function DywidendyPage() {
  const { dane, blad, msg, odswiez, akcja } = useModuly();
  useMountOdswiez(odswiez);
  const lista = (dane?.dywidendy as { id: string; rok: number; wspolnik: string; kwotaBrutto: number; podatek: number; kwotaNetto: number; data: string }[]) || [];
  const [wspolnik, setWspolnik] = useState("Wspólnik A");
  const [kwota, setKwota] = useState(10000);
  const [rok, setRok] = useState(new Date().getFullYear());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Dywidendy</h1>
        <p className="mt-1 text-sm text-mosiadz">Zysk → uchwała → podatek/WHT → netto → przelew (M19). Stawka zależy od CIT estońskiego.</p>
      </div>
      <Alerty blad={blad} msg={msg} />
      <Sekcja tytul="Nowa wypłata">
        <div className="grid gap-3 sm:grid-cols-3">
          <Pole label="Wspólnik"><input value={wspolnik} onChange={(e) => setWspolnik(e.target.value)} /></Pole>
          <Pole label="Kwota brutto"><input type="number" value={kwota} onChange={(e) => setKwota(Number(e.target.value))} /></Pole>
          <Pole label="Rok"><input type="number" value={rok} onChange={(e) => setRok(Number(e.target.value))} /></Pole>
        </div>
        <button type="button" className="rounded-lg bg-las px-4 py-2 text-white" onClick={() => akcja({ akcja: "dywidenda", wspolnik, kwotaBrutto: kwota, rok })}>
          Wylicz i zapisz
        </button>
      </Sekcja>
      <Sekcja tytul="Historia">
        <ul className="space-y-2 text-sm">
          {lista.map((d) => (
            <li key={d.id} className="rounded-lg border border-linia px-3 py-2">
              {d.data} · {d.wspolnik} · brutto {d.kwotaBrutto} · podatek {d.podatek} · netto {d.kwotaNetto}
            </li>
          ))}
        </ul>
      </Sekcja>
    </div>
  );
}
