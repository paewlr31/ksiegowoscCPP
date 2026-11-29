"use client";

import { useState } from "react";
import { Alerty, Pole, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

export default function BankPage() {
  const { dane, blad, msg, odswiez, akcja } = useModuly();
  useMountOdswiez(odswiez);
  const bank = (dane?.bank as { rachunek: string; transakcje: { id: string; data: string; opis: string; kwota: number; fakturaId?: string }[] }) || { rachunek: "", transakcje: [] };
  const [text, setText] = useState(`:20:START
:25:PL61109010140000071219812874
:28C:1/1
:60F:C260101PLN1000,00
:61:2601150115CN500,00NTRFNONREF
:86:Wplata od kontrahenta FV/1/2026
:61:2601200120DD200,00NTRFNONREF
:86:Przelew do dostawcy
:62F:C260131PLN1300,00
-`);
  const [format, setFormat] = useState("mt940");
  const [rachunek, setRachunek] = useState("");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Bankowość</h1>
        <p className="mt-1 text-sm text-mosiadz">Import MT940/CSV, linkowanie do faktur. Enable Banking — później (M06/D3).</p>
      </div>
      <Alerty blad={blad} msg={msg} />

      <Sekcja tytul="Import wyciągu">
        <Pole label="Rachunek (opcjonalnie)"><input value={rachunek} onChange={(e) => setRachunek(e.target.value)} placeholder="PL..." /></Pole>
        <Pole label="Format">
          <select value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="mt940">MT940</option>
            <option value="csv">CSV data;opis;kwota</option>
          </select>
        </Pole>
        <Pole label="Treść pliku">
          <textarea className="min-h-[160px] w-full font-mono text-xs" value={text} onChange={(e) => setText(e.target.value)} />
        </Pole>
        <button type="button" className="rounded-lg bg-las px-4 py-2 text-white" onClick={() => akcja({ akcja: "bank_import", text, format, rachunek })}>
          Importuj
        </button>
      </Sekcja>

      <Sekcja tytul={`Transakcje${bank.rachunek ? ` · ${bank.rachunek}` : ""}`}>
        <ul className="space-y-2 text-sm">
          {bank.transakcje.slice(0, 50).map((t) => (
            <li key={t.id} className="rounded-lg border border-linia px-3 py-2">
              <div className="flex flex-wrap justify-between gap-2">
                <span><span className="font-mono text-mosiadz">{t.data}</span> {t.opis}</span>
                <span className={t.kwota >= 0 ? "text-emerald-700" : "text-red-700"}>{t.kwota.toFixed(2)} PLN</span>
              </div>
              {t.fakturaId ? <p className="text-xs text-mosiadz">Powiązano: {t.fakturaId}</p> : (
                <button
                  type="button"
                  className="mt-1 text-xs text-las underline"
                  onClick={() => {
                    const fakturaId = prompt("ID faktury do powiązania");
                    if (fakturaId) void akcja({ akcja: "bank_link", txId: t.id, fakturaId });
                  }}
                >
                  Powiąż z fakturą
                </button>
              )}
            </li>
          ))}
        </ul>
      </Sekcja>
    </div>
  );
}
