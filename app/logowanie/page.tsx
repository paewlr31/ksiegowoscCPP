"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function Formularz() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [blad, setBlad] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setBlad("");
    const r = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) {
      setBlad(d.blad || "Błąd");
      return;
    }
    router.push(params.get("next") || "/panel");
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-12 max-w-md rounded-2xl border border-linia bg-karta p-6 shadow-kartka">
      <h1 className="font-serif text-3xl">Logowanie</h1>
      <p className="mt-1 text-sm text-mosiadz">Admin bootstrap: admin@ksiegowosc.local / Admin123!</p>
      <label className="pole mt-6">
        E-mail
        <input className="mt-1" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label className="pole mt-4">
        Hasło
        <input className="mt-1" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </label>
      {blad && <p className="mt-3 text-sm text-burak">{blad}</p>}
      <button disabled={busy} type="submit" className="mt-6 w-full rounded-lg bg-las py-3 text-white hover:bg-lasciemny disabled:opacity-60">
        {busy ? "Loguję…" : "Zaloguj"}
      </button>
      <p className="mt-4 text-center text-sm text-mosiadz">
        Nie masz konta? <Link href="/rejestracja" className="text-las underline">Zarejestruj spółkę</Link>
      </p>
    </form>
  );
}

export default function Logowanie() {
  return (
    <Suspense>
      <Formularz />
    </Suspense>
  );
}
