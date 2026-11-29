"use client";

import { useState } from "react";
import { Alerty, Pole, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

type ST = {
  id: string;
  nazwa: string;
  kst: string;
  wartoscPoczatkowa: number;
  metoda: string;
  stawkaRoczna: number;
  umorzenieDotychczas: number;
  uzytekMieszany: boolean;
  vat26: boolean;
  napęd?: string;
};

export default function SrodkiPage() {
  const { dane, blad, msg, odswiez, akcja } = useModuly();
  useMountOdswiez(odswiez);
  const lista = (dane?.srodkiTrwale as ST[]) || [];
  const [nazwa, setNazwa] = useState("Samochód osobowy");
  const [kst, setKst] = useState("741");
  const [wartosc, setWartosc] = useState(120000);
  const [metoda, setMetoda] = useState("liniowa");
  const [stawka, setStawka] = useState(20);
  const [napęd, setNaped] = useState("spalinowy");
  const [mieszany, setMieszany] = useState(true);
  const [vat26, setVat26] = useState(true);
  const [eksNetto, setEksNetto] = useState(500);
  const [eksVat, setEksVat] = useState(115);
  const [eksWynik, setEksWynik] = useState<Record<string, number> | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Środki trwałe</h1>
        <p className="mt-1 text-sm text-mosiadz">Amortyzacja, limity aut 2026, 75/25, VAT-26, PK miesięczne (M10).</p>
      </div>
      <Alerty blad={blad} msg={msg} />

      <Sekcja tytul="Przyjęcie środka">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Pole label="Nazwa"><input value={nazwa} onChange={(e) => setNazwa(e.target.value)} /></Pole>
          <Pole label="KŚT"><input value={kst} onChange={(e) => setKst(e.target.value)} /></Pole>
          <Pole label="Wartość początkowa"><input type="number" value={wartosc} onChange={(e) => setWartosc(Number(e.target.value))} /></Pole>
          <Pole label="Metoda">
            <select value={metoda} onChange={(e) => setMetoda(e.target.value)}>
              <option value="liniowa">Liniowa</option>
              <option value="degresywna">Degresywna</option>
              <option value="jednorazowa">Jednorazowa ≤10k</option>
              <option value="deminimis">De minimis</option>
              <option value="indywidualna">Indywidualna</option>
            </select>
          </Pole>
          <Pole label="Stawka roczna %"><input type="number" value={stawka} onChange={(e) => setStawka(Number(e.target.value))} /></Pole>
          <Pole label="Napęd">
            <select value={napęd} onChange={(e) => setNaped(e.target.value)}>
              <option value="spalinowy">Spalinowy</option>
              <option value="hybryda">Hybryda</option>
              <option value="elektryczny">Elektryczny</option>
              <option value="wodorowy">Wodorowy</option>
              <option value="">—</option>
            </select>
          </Pole>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={mieszany} onChange={(e) => setMieszany(e.target.checked)} /> Użytek mieszany</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={vat26} onChange={(e) => setVat26(e.target.checked)} /> VAT-26</label>
        <button
          type="button"
          className="rounded-lg bg-las px-4 py-2 text-white"
          onClick={() =>
            akcja({
              akcja: "srodek",
              nazwa,
              kst,
              wartoscPoczatkowa: wartosc,
              metoda,
              stawkaRoczna: stawka,
              napęd,
              uzytekMieszany: mieszany,
              vat26,
            })
          }
        >
          Dodaj
        </button>
      </Sekcja>

      <Sekcja tytul="Eksploatacja mieszana 75/25">
        <div className="flex flex-wrap gap-2">
          <Pole label="Netto faktury"><input type="number" value={eksNetto} onChange={(e) => setEksNetto(Number(e.target.value))} /></Pole>
          <Pole label="VAT"><input type="number" value={eksVat} onChange={(e) => setEksVat(Number(e.target.value))} /></Pole>
          <button
            type="button"
            className="self-end rounded-lg border border-linia px-4 py-2"
            onClick={async () => {
              const r = await akcja({ akcja: "eksploatacja_auto", netto: eksNetto, vat: eksVat });
              if (r) setEksWynik(r as Record<string, number>);
            }}
          >
            Policz
          </button>
        </div>
        {eksWynik ? <p className="text-sm">KUP {eksWynik.kup} · NKUP {eksWynik.nkup} · VAT odliczony {eksWynik.vatOdliczony}</p> : null}
      </Sekcja>

      <Sekcja tytul="Ewidencja">
        <ul className="space-y-2 text-sm">
          {lista.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-linia px-3 py-2">
              <div>
                <p className="font-medium">{s.nazwa}</p>
                <p className="text-mosiadz">KŚT {s.kst} · {s.metoda} {s.stawkaRoczna}% · WP {s.wartoscPoczatkowa} · umorzenie {s.umorzenieDotychczas}</p>
              </div>
              <button type="button" className="rounded-lg bg-las px-3 py-1.5 text-white" onClick={() => akcja({ akcja: "amortyzacja_pk", id: s.id })}>
                PK amortyzacja
              </button>
            </li>
          ))}
        </ul>
      </Sekcja>
    </div>
  );
}
