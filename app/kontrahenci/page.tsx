"use client";

import { useState } from "react";
import { Alerty, Pole, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

export default function KontrahenciPage() {
  const { dane, blad, msg, odswiez, akcja } = useModuly();
  useMountOdswiez(odswiez);
  const kontrahenci = (dane?.kontrahenci as { id: string; nazwa: string; nip: string; kraj: string; rachunek: string }[]) || [];
  const aml = (dane?.aml as { id: string; nip: string; nazwa: string; ryzyko: string; kroki: { krok: number; nazwa: string; status: string; szczegoly: string }[] }[]) || [];
  const [nazwa, setNazwa] = useState("");
  const [nip, setNip] = useState("");
  const [rachunek, setRachunek] = useState("");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Kontrahenci i AML</h1>
        <p className="mt-1 text-sm text-mosiadz">Kartoteka + 5 kroków KYC/AML (M03). Pełne API rejestrów — w integracjach.</p>
      </div>
      <Alerty blad={blad} msg={msg} />
      <Sekcja tytul="Dodaj kontrahenta">
        <div className="grid gap-3 sm:grid-cols-3">
          <Pole label="Nazwa"><input value={nazwa} onChange={(e) => setNazwa(e.target.value)} /></Pole>
          <Pole label="NIP"><input value={nip} onChange={(e) => setNip(e.target.value)} /></Pole>
          <Pole label="Rachunek"><input value={rachunek} onChange={(e) => setRachunek(e.target.value)} /></Pole>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="rounded-lg bg-las px-4 py-2 text-white" onClick={() => akcja({ akcja: "kontrahent", nazwa, nip, rachunek, kraj: "PL" })}>
            Zapisz
          </button>
          <button type="button" className="rounded-lg border border-linia px-4 py-2" onClick={() => akcja({ akcja: "aml", nazwa, nip, rachunek })}>
            Uruchom AML
          </button>
        </div>
      </Sekcja>
      <Sekcja tytul="Lista">
        <ul className="space-y-2 text-sm">
          {kontrahenci.map((k) => (
            <li key={k.id} className="rounded-lg border border-linia px-3 py-2">{k.nazwa} · NIP {k.nip} · {k.kraj}</li>
          ))}
        </ul>
      </Sekcja>
      <Sekcja tytul="Raporty AML">
        {aml.map((r) => (
          <div key={r.id} className="mb-3 rounded-lg border border-linia p-3 text-sm">
            <p className="font-medium">{r.nazwa} ({r.nip}) — ryzyko: {r.ryzyko}</p>
            <ul className="mt-2 space-y-1 text-mosiadz">
              {r.kroki.map((k) => (
                <li key={k.krok}>{k.krok}. {k.nazwa}: <span className="text-atrament">{k.status}</span> — {k.szczegoly}</li>
              ))}
            </ul>
          </div>
        ))}
      </Sekcja>
    </div>
  );
}
