"use client";

import { useState } from "react";

export default function AdminPanel() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("Admin");
  const [password, setPassword] = useState("Admin123!");
  const [companyPublicId, setCompanyPublicId] = useState("");
  const [msg, setMsg] = useState("");
  const [blad, setBlad] = useState("");

  async function pair() {
    setBlad("");
    setMsg("");
    const r = await fetch("/api/auth/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name, role: "ksiegowy", companyPublicId, tempPassword: password }),
    });
    const d = await r.json();
    if (!r.ok) setBlad(d.blad || "Błąd");
    else setMsg("Sparowano księgowego ze spółką (po public_id).");
  }

  return (
    <div className="max-w-xl space-y-4">
      <h1 className="font-serif text-4xl">Admin platformy</h1>
      <p className="text-sm text-mosiadz">
        Bootstrap: <code>admin@ksiegowosc.local</code> / <code>Admin123!</code> (lub ADMIN_EMAIL / ADMIN_PASSWORD w env). Tylko admin dodaje kolejnych adminów (przez seed/env na razie).
      </p>
      <div className="rounded-2xl border border-linia p-5">
        <h2 className="font-medium">Parowanie księgowy ↔ spółka po ID systemowym</h2>
        <label className="pole mt-3">
          Public ID spółki (np. SP-XXXXXXXX)
          <input className="mt-1" value={companyPublicId} onChange={(e) => setCompanyPublicId(e.target.value)} />
        </label>
        <label className="pole mt-3">
          E-mail księgowego
          <input className="mt-1" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="pole mt-3">
          Imię
          <input className="mt-1" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button type="button" onClick={pair} className="mt-4 rounded-lg bg-las px-4 py-2 text-white">
          Sparuj
        </button>
        {blad && <p className="mt-3 text-sm text-burak">{blad}</p>}
        {msg && <p className="mt-3 text-sm text-las">{msg}</p>}
      </div>
    </div>
  );
}
