"use client";

import { useState } from "react";

export default function Zespol() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("ksiegowy");
  const [tempPassword, setTempPassword] = useState("ZmienMnie123!");
  const [msg, setMsg] = useState("");
  const [blad, setBlad] = useState("");

  async function invite(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setBlad("");
    const r = await fetch("/api/auth/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name, role, tempPassword }),
    });
    const d = await r.json();
    if (!r.ok) setBlad(d.blad || "Błąd");
    else setMsg(`Dodano ${email} jako ${role}. Jeśli konto było nowe — hasło tymczasowe: ${tempPassword}`);
  }

  return (
    <div className="max-w-xl space-y-4">
      <h1 className="font-serif text-4xl">Zespół spółki</h1>
      <p className="text-sm text-mosiadz">
        Prezes może dodać <strong>księgowego</strong> i <strong>magazyniera</strong>. Admin platformy może wszystko. Konto spółki ≠ konto prezesa ≠ konto księgowego — to osobne loginy.
      </p>
      <form onSubmit={invite} className="rounded-2xl border border-linia bg-karta p-5 shadow-kartka">
        <label className="pole">
          E-mail
          <input className="mt-1" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="pole mt-3">
          Imię
          <input className="mt-1" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="pole mt-3">
          Rola
          <select className="mt-1" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="ksiegowy">Księgowy</option>
            <option value="magazynier">Magazynier</option>
          </select>
        </label>
        <label className="pole mt-3">
          Hasło tymczasowe (gdy nowe konto)
          <input className="mt-1" value={tempPassword} onChange={(e) => setTempPassword(e.target.value)} />
        </label>
        {blad && <p className="mt-3 text-sm text-burak">{blad}</p>}
        {msg && <p className="mt-3 text-sm text-las">{msg}</p>}
        <button type="submit" className="mt-5 rounded-lg bg-las px-4 py-2 text-white">
          Dodaj do spółki
        </button>
      </form>
    </div>
  );
}
