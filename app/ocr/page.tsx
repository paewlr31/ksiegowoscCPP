"use client";

import { useState } from "react";
import { Alerty, Pole, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

export default function OcrPage() {
  const { dane, blad, msg, odswiez, akcja } = useModuly();
  useMountOdswiez(odswiez);
  const ocr = (dane?.ocr as { id: string; nazwaPliku: string; status: string; score: number; odczyt: Record<string, string | number>; utworzono: string }[]) || [];
  const [nazwa, setNazwa] = useState("faktura.pdf");
  const [text, setText] = useState("Faktura VAT\nNIP 5252445767\nData 2026-03-15\nDo zapłaty 1234,56 PLN");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Dokumenty / OCR</h1>
        <p className="mt-1 text-sm text-mosiadz">Wgraj tekst z PDF (warstwa tekstowa) lub wynik OCR. Kolejka do weryfikacji księgowego (M04).</p>
      </div>
      <Alerty blad={blad} msg={msg} />
      <Sekcja tytul="Upload (tekst / OCR)">
        <Pole label="Nazwa pliku"><input value={nazwa} onChange={(e) => setNazwa(e.target.value)} /></Pole>
        <Pole label="Treść rozpoznana">
          <textarea className="min-h-[120px] w-full" value={text} onChange={(e) => setText(e.target.value)} />
        </Pole>
        <button type="button" className="rounded-lg bg-las px-4 py-2 text-white" onClick={() => akcja({ akcja: "ocr_upload", nazwaPliku: nazwa, text, typ: "faktura" })}>
          Wyślij do kolejki
        </button>
      </Sekcja>
      <Sekcja tytul="Kolejka">
        <ul className="space-y-2 text-sm">
          {ocr.map((d) => (
            <li key={d.id} className="rounded-lg border border-linia px-3 py-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">{d.nazwaPliku} · score {d.score}% · {d.status}</p>
                  <p className="text-mosiadz">NIP {String(d.odczyt.nip || "—")} · kwota {String(d.odczyt.kwota || "—")} · {String(d.odczyt.data || "")}</p>
                </div>
                {d.status === "do_weryfikacji" ? (
                  <div className="flex gap-2">
                    <button type="button" className="rounded-lg bg-las px-3 py-1 text-white" onClick={() => akcja({ akcja: "ocr_status", id: d.id, status: "zatwierdzony" })}>Zatwierdź</button>
                    <button type="button" className="rounded-lg border border-linia px-3 py-1" onClick={() => akcja({ akcja: "ocr_status", id: d.id, status: "odrzucony" })}>Odrzuć</button>
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </Sekcja>
    </div>
  );
}
