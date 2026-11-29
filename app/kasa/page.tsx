"use client";

import { useState } from "react";
import { Alerty, Pole, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

export default function KasaPage() {
  const { dane, blad, msg, odswiez, akcja } = useModuly();
  useMountOdswiez(odswiez);
  const kasa = (dane?.kasa as { id: string; typ: string; data: string; kwota: number; opis: string }[]) || [];
  const [typ, setTyp] = useState("KP");
  const [kwota, setKwota] = useState(100);
  const [opis, setOpis] = useState("");
  const saldo = kasa.reduce((s, k) => s + (k.typ === "KP" ? k.kwota : -k.kwota), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Kasa</h1>
        <p className="mt-1 text-sm text-mosiadz">KP / KW + automatyczny dekret na 100. Saldo: <strong>{saldo.toFixed(2)} PLN</strong> (M07).</p>
      </div>
      <Alerty blad={blad} msg={msg} />
      <Sekcja tytul="Nowy dokument kasowy">
        <div className="flex flex-wrap gap-3">
          <Pole label="Typ">
            <select value={typ} onChange={(e) => setTyp(e.target.value)}>
              <option value="KP">KP — wpływ</option>
              <option value="KW">KW — wypływ</option>
            </select>
          </Pole>
          <Pole label="Kwota"><input type="number" value={kwota} onChange={(e) => setKwota(Number(e.target.value))} /></Pole>
          <Pole label="Opis"><input value={opis} onChange={(e) => setOpis(e.target.value)} /></Pole>
        </div>
        <button type="button" className="rounded-lg bg-las px-4 py-2 text-white" onClick={() => akcja({ akcja: "kasa", typ, kwota, opis })}>
          Zapisz
        </button>
      </Sekcja>
      <Sekcja tytul="Raport kasowy">
        <ul className="space-y-2 text-sm">
          {kasa.map((k) => (
            <li key={k.id} className="flex justify-between rounded-lg border border-linia px-3 py-2">
              <span>{k.typ} · {k.data} · {k.opis}</span>
              <span>{k.kwota.toFixed(2)}</span>
            </li>
          ))}
        </ul>
      </Sekcja>
    </div>
  );
}
