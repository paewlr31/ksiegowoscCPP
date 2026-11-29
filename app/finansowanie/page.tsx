"use client";

import { useState } from "react";
import { Alerty, Pole, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

export default function FinansowaniePage() {
  const { dane, blad, msg, odswiez, akcja } = useModuly();
  useMountOdswiez(odswiez);
  const lista = (dane?.finansowanie as { id: string; typ: string; nazwa: string; kwota: number; oprocentowanie?: number; data: string }[]) || [];
  const [typ, setTyp] = useState("pozyczka");
  const [nazwa, setNazwa] = useState("Pożyczka wspólnika");
  const [kwota, setKwota] = useState(50000);
  const [oprocentowanie, setOpr] = useState(8);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Finansowanie</h1>
        <p className="mt-1 text-sm text-mosiadz">Pożyczki, kredyty, leasing, dopłaty, kapitał, dotacje (M17). PCC 0,5% sugerowane dla pożyczek.</p>
      </div>
      <Alerty blad={blad} msg={msg} />
      <Sekcja tytul="Nowa pozycja">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Pole label="Typ">
            <select value={typ} onChange={(e) => setTyp(e.target.value)}>
              {["pozyczka", "kredyt", "leasing", "doplata", "kapital", "dotacja", "darowizna"].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </Pole>
          <Pole label="Nazwa"><input value={nazwa} onChange={(e) => setNazwa(e.target.value)} /></Pole>
          <Pole label="Kwota"><input type="number" value={kwota} onChange={(e) => setKwota(Number(e.target.value))} /></Pole>
          <Pole label="%"><input type="number" value={oprocentowanie} onChange={(e) => setOpr(Number(e.target.value))} /></Pole>
        </div>
        <button type="button" className="rounded-lg bg-las px-4 py-2 text-white" onClick={() => akcja({ akcja: "finansowanie", typ, nazwa, kwota, oprocentowanie })}>
          Zapisz
        </button>
      </Sekcja>
      <Sekcja tytul="Rejestr">
        <ul className="space-y-2 text-sm">
          {lista.map((p) => (
            <li key={p.id} className="rounded-lg border border-linia px-3 py-2">{p.data} · {p.typ} · {p.nazwa} · {p.kwota} PLN{p.oprocentowanie != null ? ` · ${p.oprocentowanie}%` : ""}</li>
          ))}
        </ul>
      </Sekcja>
    </div>
  );
}
