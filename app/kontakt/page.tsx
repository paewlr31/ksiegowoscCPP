"use client";

import { useState } from "react";

export default function Kontakt() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState("");
  const [blad, setBlad] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setOk("");
    setBlad("");
    const r = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, email, message }),
    });
    const d = await r.json();
    if (!r.ok) setBlad(d.blad || "Błąd");
    else {
      setOk("Dzięki! Oddzwonimy na podany numer.");
      setMessage("");
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-serif text-4xl">Kontakt</h1>
      <p className="mt-2 text-mosiadz">Najlepiej zostaw <strong className="text-atrament">numer telefonu</strong> — oddzwonimy w sprawie księgowości spółki.</p>
      <form onSubmit={submit} className="mt-8 space-y-4 rounded-2xl border border-linia bg-karta p-6 shadow-kartka">
        <label className="pole">
          Imię
          <input className="mt-1" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="pole">
          Telefon (wymagany)
          <input className="mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} required />
        </label>
        <label className="pole">
          E-mail
          <input className="mt-1" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="pole">
          Wiadomość
          <textarea className="mt-1 min-h-28" value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>
        {blad && <p className="text-sm text-burak">{blad}</p>}
        {ok && <p className="text-sm text-las">{ok}</p>}
        <button type="submit" className="rounded-lg bg-las px-5 py-3 text-white">
          Wyślij
        </button>
      </form>
    </div>
  );
}
