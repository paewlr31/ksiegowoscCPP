"use client";

import { useEffect, useState } from "react";

type Stan = { id: string; sku: string; name: string; unit: string; qty: number; value: number };

export default function MagazynPage() {
  const [stock, setStock] = useState<Stan[]>([]);
  const [docs, setDocs] = useState<{ id: string; typ: string; dane: unknown; utworzono: string }[]>([]);
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [productId, setProductId] = useState("");
  const [qty, setQty] = useState(10);
  const [unitCost, setUnitCost] = useState(100);
  const [msg, setMsg] = useState("");
  const [blad, setBlad] = useState("");

  async function odswiez() {
    const r = await fetch("/api/magazyn");
    const d = await r.json();
    if (!r.ok) {
      setBlad(d.blad || "Błąd");
      return;
    }
    setStock(d.stock || []);
    setDocs(d.docs || []);
    if (!productId && d.stock?.[0]) setProductId(d.stock[0].id);
  }

  useEffect(() => {
    odswiez();
  }, []);

  async function akcja(body: Record<string, unknown>) {
    setBlad("");
    setMsg("");
    const r = await fetch("/api/magazyn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const d = await r.json();
    if (!r.ok) setBlad(d.blad || "Błąd");
    else {
      setMsg("OK");
      await odswiez();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Magazyn</h1>
        <p className="mt-1 text-sm text-mosiadz">MVP księgowy: produkty, PZ/WZ, wycena FIFO, zakaz ujemnych stanów. Bez kurierów/BaseLinker.</p>
      </div>

      <section className="rounded-2xl border border-linia bg-karta p-5">
        <h2 className="font-medium">Nowy produkt</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <input placeholder="SKU" value={sku} onChange={(e) => setSku(e.target.value)} className="max-w-[8rem]" />
          <input placeholder="Nazwa" value={name} onChange={(e) => setName(e.target.value)} />
          <button type="button" className="rounded-lg bg-las px-4 py-2 text-white" onClick={() => akcja({ akcja: "produkt", sku, name })}>
            Dodaj
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-linia p-5">
        <h2 className="font-medium">PZ / WZ / RW / MM</h2>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="pole">
            Produkt
            <select className="mt-1" value={productId} onChange={(e) => setProductId(e.target.value)}>
              {stock.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.sku} — {s.name}
                </option>
              ))}
            </select>
          </label>
          <label className="pole">
            Ilość
            <input type="number" className="mt-1 w-24" value={qty} onChange={(e) => setQty(Number(e.target.value))} />
          </label>
          <label className="pole">
            Cena jdn (PZ)
            <input type="number" className="mt-1 w-28" value={unitCost} onChange={(e) => setUnitCost(Number(e.target.value))} />
          </label>
          <button type="button" className="rounded-lg bg-las px-4 py-2 text-white" onClick={() => akcja({ akcja: "PZ", productId, qty, unitCost })}>
            PZ
          </button>
          <button type="button" className="rounded-lg border border-las px-4 py-2 text-las" onClick={() => akcja({ akcja: "WZ", productId, qty })}>
            WZ (FIFO)
          </button>
          <button type="button" className="rounded-lg border border-linia px-4 py-2" onClick={() => akcja({ akcja: "RW", productId, qty })}>
            RW
          </button>
          <button type="button" className="rounded-lg border border-linia px-4 py-2" onClick={() => akcja({ akcja: "MM", productId, qty, note: "Przesunięcie" })}>
            MM
          </button>
        </div>
        {blad && <p className="mt-3 text-sm text-burak">{blad}</p>}
        {msg && <p className="mt-3 text-sm text-las">{msg}</p>}
      </section>

      <section className="overflow-x-auto rounded-2xl border border-linia">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-karta text-xs uppercase text-mosiadz">
            <tr>
              <th className="px-3 py-2">SKU</th>
              <th className="px-3 py-2">Nazwa</th>
              <th className="px-3 py-2">Ilość</th>
              <th className="px-3 py-2">Wartość</th>
            </tr>
          </thead>
          <tbody>
            {stock.map((s) => (
              <tr key={s.id} className="border-t border-linia">
                <td className="px-3 py-2">{s.sku}</td>
                <td className="px-3 py-2">{s.name}</td>
                <td className="px-3 py-2">
                  {s.qty} {s.unit}
                </td>
                <td className="px-3 py-2">{s.value.toFixed(2)} zł</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="font-medium">Ostatnie dokumenty</h2>
        <ul className="mt-2 space-y-2 text-sm text-mosiadz">
          {docs.map((d) => (
            <li key={d.id} className="rounded-lg border border-linia px-3 py-2">
              <strong className="text-atrament">{d.typ}</strong> · {new Date(d.utworzono).toLocaleString()} · {JSON.stringify(d.dane)}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
