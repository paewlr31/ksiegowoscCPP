"use client";

import { useState } from "react";
import { Alerty, Pole, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

export default function KsiegiPage() {
  const { dane, blad, msg, loading, odswiez, akcja } = useModuly();
  const [data, setData] = useState(new Date().toISOString().slice(0, 10));
  const [opis, setOpis] = useState("");
  const [kontoWn, setKontoWn] = useState("400");
  const [kontoMa, setKontoMa] = useState("210");
  const [kwota, setKwota] = useState(100);
  const [okres, setOkres] = useState(new Date().toISOString().slice(0, 7));

  useMountOdswiez(odswiez, "obrotowka");

  const obrotowka = (dane?.obrotowka as { konto: string; nazwa: string; wn: number; ma: number; saldoWn: number; saldoMa: number }[]) || [];
  const dekrety = (dane?.dekrety as { id: string; data: string; opis: string; wn: { konto: string; kwota: number }[]; ma: { konto: string; kwota: number }[] }[]) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Księgi handlowe</h1>
        <p className="mt-1 text-sm text-mosiadz">Podwójny zapis Wn/Ma, dziennik, obrotówka, zamknięcie okresu (M08).</p>
      </div>
      <Alerty blad={blad} msg={msg} />

      <Sekcja tytul="Nowy dekret (PK/KG)" opis="Suma Wn musi równać się Ma.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Pole label="Data"><input type="date" value={data} onChange={(e) => setData(e.target.value)} /></Pole>
          <Pole label="Opis"><input value={opis} onChange={(e) => setOpis(e.target.value)} placeholder="Opis operacji" /></Pole>
          <Pole label="Kwota"><input type="number" step="0.01" value={kwota} onChange={(e) => setKwota(Number(e.target.value))} /></Pole>
          <Pole label="Konto Wn"><input value={kontoWn} onChange={(e) => setKontoWn(e.target.value)} /></Pole>
          <Pole label="Konto Ma"><input value={kontoMa} onChange={(e) => setKontoMa(e.target.value)} /></Pole>
        </div>
        <button
          type="button"
          className="rounded-lg bg-las px-4 py-2 text-white"
          onClick={() =>
            akcja({
              akcja: "dekret",
              data,
              opis,
              wn: [{ konto: kontoWn, kwota }],
              ma: [{ konto: kontoMa, kwota }],
            }, "obrotowka")
          }
        >
          Zaksięguj
        </button>
      </Sekcja>

      <Sekcja tytul="Zamknięcie miesiąca">
        <div className="flex flex-wrap items-end gap-2">
          <Pole label="Okres YYYY-MM"><input value={okres} onChange={(e) => setOkres(e.target.value)} /></Pole>
          <button type="button" className="rounded-lg border border-linia px-4 py-2" onClick={() => akcja({ akcja: "zamknij_okres", okres }, "obrotowka")}>
            Zamknij okres
          </button>
        </div>
      </Sekcja>

      <Sekcja tytul="Obrotówka">
        {loading ? <p className="text-sm text-mosiadz">Ładowanie…</p> : null}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-linia text-mosiadz">
                <th className="py-2">Konto</th>
                <th>Nazwa</th>
                <th className="text-right">Wn</th>
                <th className="text-right">Ma</th>
                <th className="text-right">Saldo Wn</th>
                <th className="text-right">Saldo Ma</th>
              </tr>
            </thead>
            <tbody>
              {obrotowka.map((r) => (
                <tr key={r.konto} className="border-b border-linia/60">
                  <td className="py-2 font-mono">{r.konto}</td>
                  <td>{r.nazwa}</td>
                  <td className="text-right">{r.wn.toFixed(2)}</td>
                  <td className="text-right">{r.ma.toFixed(2)}</td>
                  <td className="text-right">{r.saldoWn.toFixed(2)}</td>
                  <td className="text-right">{r.saldoMa.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Sekcja>

      <Sekcja tytul="Dziennik">
        <ul className="space-y-2 text-sm">
          {dekrety.slice(0, 30).map((d) => (
            <li key={d.id} className="rounded-lg border border-linia px-3 py-2">
              <span className="font-mono text-mosiadz">{d.data}</span> — {d.opis}
              <div className="mt-1 text-xs text-mosiadz">
                Wn: {d.wn.map((x) => `${x.konto} ${x.kwota}`).join(", ")} · Ma: {d.ma.map((x) => `${x.konto} ${x.kwota}`).join(", ")}
              </div>
            </li>
          ))}
        </ul>
      </Sekcja>
    </div>
  );
}
