"use client";

import { useState } from "react";
import { Alerty, Pole, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

export default function FreelancerPage() {
  const { dane, blad, msg, odswiez, akcja } = useModuly();
  useMountOdswiez(odswiez);
  const jobs = (dane?.freelancerJobs as { id: string; status: string; kwotaBrutto: number; prowizja: number; zaliczkaPit: number; doWyplaty: number; opis: string; kraj: string }[]) || [];
  const [kwota, setKwota] = useState(1000);
  const [opis, setOpis] = useState("Usługa freelancerska");
  const [kraj, setKraj] = useState("PL");
  const [klientTyp, setKlientTyp] = useState("firma");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Freelancer</h1>
        <p className="mt-1 text-sm text-mosiadz">Proforma → płatność → FV VAT · prowizja 2% (min 10 zł) · zaliczka PIT (M20).</p>
      </div>
      <Alerty blad={blad} msg={msg} />
      <Sekcja tytul="Nowe zlecenie">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Pole label="Kwota brutto"><input type="number" value={kwota} onChange={(e) => setKwota(Number(e.target.value))} /></Pole>
          <Pole label="Opis"><input value={opis} onChange={(e) => setOpis(e.target.value)} /></Pole>
          <Pole label="Kraj klienta">
            <select value={kraj} onChange={(e) => setKraj(e.target.value)}>
              <option value="PL">PL</option>
              <option value="UE">UE</option>
              <option value="poza">Poza UE</option>
            </select>
          </Pole>
          <Pole label="Typ klienta">
            <select value={klientTyp} onChange={(e) => setKlientTyp(e.target.value)}>
              <option value="firma">Firma</option>
              <option value="osoba">Osoba</option>
            </select>
          </Pole>
        </div>
        <button type="button" className="rounded-lg bg-las px-4 py-2 text-white" onClick={() => akcja({ akcja: "freelancer_job", kwotaBrutto: kwota, opis, kraj, klientTyp })}>
          Utwórz proformę
        </button>
      </Sekcja>
      <Sekcja tytul="Zlecenia">
        <ul className="space-y-2 text-sm">
          {jobs.map((j) => (
            <li key={j.id} className="rounded-lg border border-linia px-3 py-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">{j.opis} · {j.status} · {j.kraj}</p>
                  <p className="text-mosiadz">Brutto {j.kwotaBrutto} · prowizja {j.prowizja} · PIT {j.zaliczkaPit} · wypłata {j.doWyplaty}</p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {(["oplacona", "fv_vat", "wyplacona"] as const).map((s) => (
                    <button key={s} type="button" className="rounded border border-linia px-2 py-1 text-xs" onClick={() => akcja({ akcja: "freelancer_status", id: j.id, status: s })}>
                      → {s}
                    </button>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Sekcja>
    </div>
  );
}
