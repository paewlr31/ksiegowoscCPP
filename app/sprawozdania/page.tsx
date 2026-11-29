"use client";

import { Alerty, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

export default function SprawozdaniaPage() {
  const { dane, blad, msg, odswiez } = useModuly();
  useMountOdswiez(odswiez, "sprawozdanie");
  const bilans = dane?.bilans as { aktywaTrwale: number; aktywaObrotowe: number; aktywaRazem: number; wynik: number } | undefined;
  const rzis = dane?.rzis as { przychody: number; koszty: number; wynik: number } | undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Sprawozdania finansowe</h1>
        <p className="mt-1 text-sm text-mosiadz">Bilans i RZiS z kont KG — podstawa pod JPK_SF (M14).</p>
      </div>
      <Alerty blad={blad} msg={msg} />
      <Sekcja tytul="Bilans">
        {!bilans ? <p className="text-mosiadz text-sm">Brak danych.</p> : (
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div className="rounded-lg border border-linia p-3"><dt className="text-mosiadz">Aktywa trwałe</dt><dd className="font-serif text-2xl">{bilans.aktywaTrwale.toFixed(2)}</dd></div>
            <div className="rounded-lg border border-linia p-3"><dt className="text-mosiadz">Aktywa obrotowe</dt><dd className="font-serif text-2xl">{bilans.aktywaObrotowe.toFixed(2)}</dd></div>
            <div className="rounded-lg border border-linia p-3"><dt className="text-mosiadz">Aktywa razem</dt><dd className="font-serif text-2xl">{bilans.aktywaRazem.toFixed(2)}</dd></div>
            <div className="rounded-lg border border-linia p-3"><dt className="text-mosiadz">Wynik</dt><dd className="font-serif text-2xl">{bilans.wynik.toFixed(2)}</dd></div>
          </dl>
        )}
      </Sekcja>
      <Sekcja tytul="Rachunek zysków i strat">
        {!rzis ? <p className="text-mosiadz text-sm">Brak danych.</p> : (
          <dl className="grid gap-2 text-sm sm:grid-cols-3">
            <div className="rounded-lg border border-linia p-3"><dt className="text-mosiadz">Przychody</dt><dd className="font-serif text-2xl">{rzis.przychody.toFixed(2)}</dd></div>
            <div className="rounded-lg border border-linia p-3"><dt className="text-mosiadz">Koszty</dt><dd className="font-serif text-2xl">{rzis.koszty.toFixed(2)}</dd></div>
            <div className="rounded-lg border border-linia p-3"><dt className="text-mosiadz">Wynik</dt><dd className="font-serif text-2xl">{rzis.wynik.toFixed(2)}</dd></div>
          </dl>
        )}
      </Sekcja>
    </div>
  );
}
