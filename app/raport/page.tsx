"use client";

import { Alerty, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

export default function RaportPage() {
  const { dane, blad, msg, odswiez } = useModuly();
  useMountOdswiez(odswiez, "raport");

  const r = dane as {
    przychod?: number;
    koszty?: number;
    dochód?: number;
    vatDoZaplaty?: number;
    bankSaldo?: number;
    kasaSaldo?: number;
    bilans?: { aktywaTrwale: number; aktywaObrotowe: number; aktywaRazem: number; wynik: number };
    rzis?: { przychody: number; koszty: number; wynik: number };
    stopka?: string;
  } | null;

  const karty = [
    ["Przychód (FV)", r?.przychod],
    ["Koszty", r?.koszty],
    ["Dochód", r?.dochód],
    ["VAT do zapłaty", r?.vatDoZaplaty],
    ["Saldo bank", r?.bankSaldo],
    ["Saldo kasa", r?.kasaSaldo],
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Raport inwestorski</h1>
        <p className="mt-1 text-sm text-mosiadz">Snapshot miesiąca/kwartału z FV, kosztów, banku i KG (M21).</p>
      </div>
      <Alerty blad={blad} msg={msg} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {karty.map(([t, v]) => (
          <div key={t} className="rounded-2xl border border-linia bg-karta p-5">
            <p className="text-sm text-mosiadz">{t}</p>
            <p className="mt-1 font-serif text-3xl">{(v ?? 0).toFixed(2)}</p>
          </div>
        ))}
      </div>
      <Sekcja tytul="Bilans (uprość. z KG)">
        <pre className="text-sm">{JSON.stringify(r?.bilans || {}, null, 2)}</pre>
      </Sekcja>
      <Sekcja tytul="RZiS">
        <pre className="text-sm">{JSON.stringify(r?.rzis || {}, null, 2)}</pre>
      </Sekcja>
      <p className="text-center text-xs text-mosiadz">{r?.stopka}</p>
    </div>
  );
}
