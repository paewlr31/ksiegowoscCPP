"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Rejestracja() {
  const router = useRouter();
  const [typ, setTyp] = useState<"spolka" | "freelancer">("spolka");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [nip, setNip] = useState("");
  const [blad, setBlad] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setBlad("");
    const r = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ typ, name, email, password, companyName, nip }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) {
      setBlad(d.blad || "Błąd");
      return;
    }
    router.push("/panel");
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-12 max-w-lg rounded-2xl border border-linia bg-karta p-6 shadow-kartka">
      <h1 className="font-serif text-3xl">Rejestracja</h1>
      <p className="mt-1 text-sm text-mosiadz">Przy spółce automatycznie powstaje konto prezesa z pełnymi uprawnieniami w tej spółce.</p>

      <div className="mt-6 flex gap-2">
        <button type="button" onClick={() => setTyp("spolka")} className={`flex-1 rounded-lg px-3 py-2 text-sm ${typ === "spolka" ? "bg-las text-white" : "border border-linia"}`}>
          Spółka z o.o.
        </button>
        <button type="button" onClick={() => setTyp("freelancer")} className={`flex-1 rounded-lg px-3 py-2 text-sm ${typ === "freelancer" ? "bg-las text-white" : "border border-linia"}`}>
          Freelancer
        </button>
      </div>

      <label className="pole mt-4">
        Imię i nazwisko (prezes / osoba)
        <input className="mt-1" value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label className="pole mt-3">
        E-mail
        <input className="mt-1" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label className="pole mt-3">
        Hasło (min. 8)
        <input className="mt-1" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
      </label>
      {typ === "spolka" && (
        <>
          <label className="pole mt-3">
            Nazwa spółki
            <input className="mt-1" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
          </label>
          <label className="pole mt-3">
            NIP (opcjonalnie)
            <input className="mt-1" value={nip} onChange={(e) => setNip(e.target.value)} />
          </label>
        </>
      )}
      {blad && <p className="mt-3 text-sm text-burak">{blad}</p>}
      <button disabled={busy} type="submit" className="mt-6 w-full rounded-lg bg-las py-3 text-white hover:bg-lasciemny">
        {busy ? "Tworzę…" : "Utwórz konto"}
      </button>
      <p className="mt-4 text-center text-sm text-mosiadz">
        Masz konto? <Link href="/logowanie" className="text-las underline">Zaloguj</Link>
      </p>
    </form>
  );
}
