"use client";

import { useCallback, useEffect, useState } from "react";

export function useModuly() {
  const [dane, setDane] = useState<Record<string, unknown> | null>(null);
  const [blad, setBlad] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const odswiez = useCallback(async (widok?: string) => {
    setLoading(true);
    setBlad("");
    const q = widok ? `?widok=${encodeURIComponent(widok)}` : "";
    const r = await fetch(`/api/modules${q}`);
    const d = await r.json();
    if (!r.ok) setBlad(d.blad || "Błąd odczytu");
    else setDane(d);
    setLoading(false);
    return d;
  }, []);

  const akcja = useCallback(
    async (body: Record<string, unknown>, odswiezWidok?: string) => {
      setBlad("");
      setMsg("");
      const r = await fetch("/api/modules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const d = await r.json();
      if (!r.ok) {
        setBlad(d.blad || "Błąd");
        return null;
      }
      setMsg("Zapisano.");
      await odswiez(odswiezWidok);
      return d;
    },
    [odswiez],
  );

  return { dane, blad, msg, setMsg, loading, odswiez, akcja, setBlad };
}

export function Alerty({ blad, msg }: { blad?: string; msg?: string }) {
  return (
    <>
      {blad ? <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{blad}</p> : null}
      {msg ? <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{msg}</p> : null}
    </>
  );
}

export function Pole({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="text-mosiadz">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

export function Sekcja({ tytul, opis, children }: { tytul: string; opis?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-linia bg-white p-5 shadow-sm">
      <h2 className="font-medium text-atrament">{tytul}</h2>
      {opis ? <p className="mt-1 text-sm text-mosiadz">{opis}</p> : null}
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  );
}

export function useMountOdswiez(odswiez: (w?: string) => Promise<unknown>, widok?: string) {
  useEffect(() => {
    void odswiez(widok);
  }, [odswiez, widok]);
}
