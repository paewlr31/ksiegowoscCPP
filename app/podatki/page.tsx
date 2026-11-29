"use client";

import { useState } from "react";
import { Alerty, Pole, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

export default function PodatkiPage() {
  const { dane, blad, msg, odswiez, akcja } = useModuly();
  useMountOdswiez(odswiez);
  const ust = (dane?.ustawieniaPodatkowe as { citEstonski: boolean; oss: boolean; whtDomyslne: number }) || { citEstonski: false, oss: false, whtDomyslne: 20 };
  const [wynik, setWynik] = useState<Record<string, unknown> | null>(null);
  const [kosztyNetto, setKosztyNetto] = useState(1000);
  const [vatNie, setVatNie] = useState(115);
  const [whtNetto, setWhtNetto] = useState(5000);
  const [ossNetto, setOssNetto] = useState(200);
  const [kraj, setKraj] = useState("DE");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Podatki: CIT estoński / WHT / OSS</h1>
        <p className="mt-1 text-sm text-mosiadz">Silniki M12 — klasyczny CIT/VAT masz w zakładkach CIT i VAT.</p>
      </div>
      <Alerty blad={blad} msg={msg} />

      <Sekcja tytul="Flagi spółki">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={ust.citEstonski} onChange={(e) => akcja({ akcja: "ustawienia_podatkowe", citEstonski: e.target.checked })} />
          CIT estoński (bez zaliczek CIT-8)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={ust.oss} onChange={(e) => akcja({ akcja: "ustawienia_podatkowe", oss: e.target.checked })} />
          VAT OSS (e-commerce B2C)
        </label>
        <Pole label="Domyślna stawka WHT %">
          <input type="number" defaultValue={ust.whtDomyslne} onBlur={(e) => akcja({ akcja: "ustawienia_podatkowe", whtDomyslne: Number(e.target.value) })} />
        </Pole>
      </Sekcja>

      <Sekcja tytul="Ukryty zysk — auto mieszane (E-CIT)">
        <div className="flex flex-wrap gap-2">
          <Pole label="Koszty netto paliwo/serwis"><input type="number" value={kosztyNetto} onChange={(e) => setKosztyNetto(Number(e.target.value))} /></Pole>
          <Pole label="VAT nieodliczony"><input type="number" value={vatNie} onChange={(e) => setVatNie(Number(e.target.value))} /></Pole>
          <button type="button" className="self-end rounded-lg bg-las px-4 py-2 text-white" onClick={async () => setWynik(await akcja({ akcja: "cit_ukryty_zysk", kosztyNetto, vatNieodliczony: vatNie }))}>
            Policz
          </button>
        </div>
      </Sekcja>

      <Sekcja tytul="WHT / import usług">
        <div className="flex flex-wrap gap-2">
          <Pole label="Netto"><input type="number" value={whtNetto} onChange={(e) => setWhtNetto(Number(e.target.value))} /></Pole>
          <button type="button" className="self-end rounded-lg border border-linia px-4 py-2" onClick={async () => setWynik(await akcja({ akcja: "wht", netto: whtNetto }))}>
            Policz WHT
          </button>
        </div>
      </Sekcja>

      <Sekcja tytul="OSS">
        <div className="flex flex-wrap gap-2">
          <Pole label="Netto B2C"><input type="number" value={ossNetto} onChange={(e) => setOssNetto(Number(e.target.value))} /></Pole>
          <Pole label="Kraj UE"><input value={kraj} onChange={(e) => setKraj(e.target.value)} /></Pole>
          <button type="button" className="self-end rounded-lg border border-linia px-4 py-2" onClick={async () => setWynik(await akcja({ akcja: "oss", netto: ossNetto, krajUE: kraj }))}>
            Policz OSS
          </button>
        </div>
      </Sekcja>

      {wynik ? (
        <Sekcja tytul="Wynik">
          <pre className="overflow-x-auto rounded-lg bg-karta p-3 text-xs">{JSON.stringify(wynik, null, 2)}</pre>
        </Sekcja>
      ) : null}
    </div>
  );
}
