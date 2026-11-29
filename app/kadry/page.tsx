"use client";

import { useState } from "react";
import { Alerty, Pole, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

type Prac = {
  id: string;
  imie: string;
  nazwisko: string;
  umowa: string;
  brutto: number;
  dataUrodzenia: string;
  student: boolean;
};

export default function KadryPage() {
  const { dane, blad, msg, odswiez, akcja } = useModuly();
  useMountOdswiez(odswiez);
  const pracownicy = (dane?.pracownicy as Prac[]) || [];
  const listy = (dane?.listyPlac as { id: string; okres: string; pracownikId: string; wyliczenie: Record<string, unknown> }[]) || [];
  const [imie, setImie] = useState("Jan");
  const [nazwisko, setNazwisko] = useState("Kowalski");
  const [umowa, setUmowa] = useState("UoP");
  const [brutto, setBrutto] = useState(8000);
  const [dataUrodzenia, setDataUrodzenia] = useState("1995-05-01");
  const [student, setStudent] = useState(false);
  const [ppk, setPpk] = useState(true);
  const [pit2, setPit2] = useState(300);
  const [okres, setOkres] = useState(new Date().toISOString().slice(0, 7));
  const [pracownikId, setPracownikId] = useState("");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Kadry i płace</h1>
        <p className="mt-1 text-sm text-mosiadz">Macierz UoP/UZ/UoD × wiek × student, listy płac, dekretacja (M15).</p>
      </div>
      <Alerty blad={blad} msg={msg} />

      <Sekcja tytul="Nowy pracownik / umowa">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Pole label="Imię"><input value={imie} onChange={(e) => setImie(e.target.value)} /></Pole>
          <Pole label="Nazwisko"><input value={nazwisko} onChange={(e) => setNazwisko(e.target.value)} /></Pole>
          <Pole label="Data urodzenia"><input type="date" value={dataUrodzenia} onChange={(e) => setDataUrodzenia(e.target.value)} /></Pole>
          <Pole label="Umowa">
            <select value={umowa} onChange={(e) => setUmowa(e.target.value)}>
              <option value="UoP">UoP</option>
              <option value="UZ">UZ</option>
              <option value="UoD">UoD</option>
            </select>
          </Pole>
          <Pole label="Brutto"><input type="number" value={brutto} onChange={(e) => setBrutto(Number(e.target.value))} /></Pole>
          <Pole label="PIT-2">
            <select value={pit2} onChange={(e) => setPit2(Number(e.target.value))}>
              <option value={300}>300</option>
              <option value={150}>150</option>
              <option value={100}>100</option>
              <option value={0}>0</option>
            </select>
          </Pole>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={student} onChange={(e) => setStudent(e.target.checked)} /> Student / uczeń</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={ppk} onChange={(e) => setPpk(e.target.checked)} /> PPK</label>
        <button
          type="button"
          className="rounded-lg bg-las px-4 py-2 text-white"
          onClick={async () => {
            const r = await akcja({ akcja: "pracownik", imie, nazwisko, umowa, brutto, dataUrodzenia, student, ppk, pit2, ulgaMlodych: true });
            if (r && (r as { pracownik?: { id: string } }).pracownik) setPracownikId((r as { pracownik: { id: string } }).pracownik.id);
          }}
        >
          Dodaj i podgląd
        </button>
      </Sekcja>

      <Sekcja tytul="Lista płac">
        <div className="flex flex-wrap gap-2">
          <Pole label="Okres">
            <input value={okres} onChange={(e) => setOkres(e.target.value)} />
          </Pole>
          <Pole label="Pracownik">
            <select value={pracownikId} onChange={(e) => setPracownikId(e.target.value)}>
              <option value="">— wybierz —</option>
              {pracownicy.map((p) => (
                <option key={p.id} value={p.id}>{p.imie} {p.nazwisko} ({p.umowa})</option>
              ))}
            </select>
          </Pole>
          <button type="button" className="self-end rounded-lg bg-las px-4 py-2 text-white" onClick={() => akcja({ akcja: "lista_plac", okres, pracownikId })}>
            Wylicz i zaksięguj
          </button>
        </div>
      </Sekcja>

      <Sekcja tytul="Kartoteka">
        <ul className="space-y-2 text-sm">
          {pracownicy.map((p) => (
            <li key={p.id} className="rounded-lg border border-linia px-3 py-2">
              {p.imie} {p.nazwisko} · {p.umowa} · brutto {p.brutto} · ur. {p.dataUrodzenia}{p.student ? " · student" : ""}
            </li>
          ))}
        </ul>
      </Sekcja>

      <Sekcja tytul="Ostatnie listy">
        <ul className="space-y-2 text-sm">
          {listy.slice(0, 20).map((l) => (
            <li key={l.id} className="rounded-lg border border-linia px-3 py-2">
              {l.okres} · netto {String(l.wyliczenie.netto)} · PIT {String(l.wyliczenie.pit)} · {String(l.wyliczenie.tytul)}
            </li>
          ))}
        </ul>
      </Sekcja>
    </div>
  );
}
