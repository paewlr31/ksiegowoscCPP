"use client";

import { useState } from "react";
import { Alerty, Pole, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

export default function InwestycjePage() {
  const { dane, blad, msg, odswiez, akcja } = useModuly();
  useMountOdswiez(odswiez);
  const lista = (dane?.inwestycje as { id: string; typ: string; nazwa: string; ilosc: number; cenaZakupu: number; waluta: string; dataZakupu: string }[]) || [];
  const [typ, setTyp] = useState("akcje");
  const [nazwa, setNazwa] = useState("CD Projekt");
  const [ilosc, setIlosc] = useState(10);
  const [cena, setCena] = useState(150);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Inwestycje</h1>
        <p className="mt-1 text-sm text-mosiadz">Akcje, obligacje, fundusze, lokaty (M18). Wynik księgowy ≠ podatkowy — pilnuj osobno.</p>
      </div>
      <Alerty blad={blad} msg={msg} />
      <Sekcja tytul="Zakup">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Pole label="Typ"><input value={typ} onChange={(e) => setTyp(e.target.value)} /></Pole>
          <Pole label="Nazwa"><input value={nazwa} onChange={(e) => setNazwa(e.target.value)} /></Pole>
          <Pole label="Ilość"><input type="number" value={ilosc} onChange={(e) => setIlosc(Number(e.target.value))} /></Pole>
          <Pole label="Cena"><input type="number" value={cena} onChange={(e) => setCena(Number(e.target.value))} /></Pole>
        </div>
        <button type="button" className="rounded-lg bg-las px-4 py-2 text-white" onClick={() => akcja({ akcja: "inwestycja", typ, nazwa, ilosc, cenaZakupu: cena, waluta: "PLN" })}>
          Zapisz
        </button>
      </Sekcja>
      <Sekcja tytul="Portfel">
        <ul className="space-y-2 text-sm">
          {lista.map((i) => (
            <li key={i.id} className="rounded-lg border border-linia px-3 py-2">
              {i.dataZakupu} · {i.typ} · {i.nazwa} · {i.ilosc} × {i.cenaZakupu} {i.waluta} = {(i.ilosc * i.cenaZakupu).toFixed(2)}
            </li>
          ))}
        </ul>
      </Sekcja>
    </div>
  );
}
