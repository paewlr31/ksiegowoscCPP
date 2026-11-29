"use client";

import { Alerty, Sekcja, useModuly, useMountOdswiez } from "@/components/ModulForm";

type Wiersz = { konto: string; saldo: number; "0-30": number; "31-60": number; "61-90": number; "90+": number };

export default function RozrachunkiPage() {
  const { dane, blad, msg, odswiez } = useModuly();
  useMountOdswiez(odswiez, "rozrachunki");
  const naleznosci = (dane?.naleznosci as Wiersz[]) || [];
  const zobowiazania = (dane?.zobowiazania as Wiersz[]) || [];

  function tabela(rows: Wiersz[]) {
    return (
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-linia text-mosiadz">
            <th className="py-2">Konto</th>
            <th className="text-right">Saldo</th>
            <th className="text-right">0–30</th>
            <th className="text-right">31–60</th>
            <th className="text-right">61–90</th>
            <th className="text-right">90+</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={6} className="py-3 text-mosiadz">Brak sald — zaksięguj faktury/płatności na 200/210.</td></tr>
          ) : rows.map((r) => (
            <tr key={r.konto} className="border-b border-linia/60">
              <td className="py-2 font-mono">{r.konto}</td>
              <td className="text-right">{r.saldo.toFixed(2)}</td>
              <td className="text-right">{r["0-30"].toFixed(2)}</td>
              <td className="text-right">{r["31-60"].toFixed(2)}</td>
              <td className="text-right">{r["61-90"].toFixed(2)}</td>
              <td className="text-right">{r["90+"].toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Rozrachunki</h1>
        <p className="mt-1 text-sm text-mosiadz">Wiekowanie należności i zobowiązań (M09). Ulga za złe długi — oznacz w dekretach po 90+ dniach.</p>
      </div>
      <Alerty blad={blad} msg={msg} />
      <Sekcja tytul="Należności (200)">{tabela(naleznosci)}</Sekcja>
      <Sekcja tytul="Zobowiązania (210)">{tabela(zobowiazania)}</Sekcja>
    </div>
  );
}
