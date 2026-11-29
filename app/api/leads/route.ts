import { NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { ensureSchema } from "@/lib/schema";
import { sqlKlient } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    await ensureSchema();
    const body = await req.json();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim();
    const message = String(body.message || "").trim();
    if (!name || !phone) {
      return NextResponse.json({ blad: "Podaj imię i numer telefonu (preferowany kontakt)." }, { status: 400 });
    }
    const sql = sqlKlient();
    const id = uuid();
    if (sql) {
      await sql`
        insert into leads (id, name, email, phone, message, source)
        values (${id}, ${name}, ${email}, ${phone}, ${message}, ${"landing"})
      `;
    }
    // Resend — jeśli skonfigurowany
    if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.EMAIL_FROM,
            to: [process.env.LEADS_TO || process.env.EMAIL_FROM],
            subject: `Lead księgowość: ${name} / ${phone}`,
            text: `${name}\nTel: ${phone}\nEmail: ${email}\n\n${message}`,
          }),
        });
      } catch {
        /* nie blokuj leada */
      }
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ blad: e instanceof Error ? e.message : "Błąd" }, { status: 500 });
  }
}
