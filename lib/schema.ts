import { sqlKlient } from "./db";
import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";

/** Bump when DDL changes — cold start then does 1 SELECT instead of 15 round-trips. */
const SCHEMA_VERSION = "4";

let gotowe = false;
let trwajace: Promise<void> | null = null;

export async function ensureSchema(): Promise<void> {
  if (gotowe) return;
  if (trwajace) return trwajace;
  trwajace = uruchom().finally(() => {
    trwajace = null;
  });
  return trwajace;
}

async function uruchom(): Promise<void> {
  const sql = sqlKlient();
  if (!sql) {
    gotowe = true;
    return;
  }

  try {
    // Szybka ścieżka: 1 round-trip. Jak tabela/wersja OK — koniec.
    try {
      const rows = await sql`select v from app_meta where k = 'schema_version' limit 1`;
      if (rows[0] && String(rows[0].v) === SCHEMA_VERSION) {
        gotowe = true;
        return;
      }
    } catch {
      /* app_meta jeszcze nie istnieje */
    }

    await sql`
      create table if not exists app_meta (
        k text primary key,
        v text not null
      )
    `;
    await sql`
      create table if not exists users (
        id text primary key,
        email text not null unique,
        name text not null,
        password_hash text not null,
        platform_role text not null default 'user',
        created_at timestamptz not null default now()
      )
    `;
    await sql`
      create table if not exists companies (
        id text primary key,
        public_id text not null unique,
        name text not null,
        nip text not null default '',
        dane jsonb not null default '{}'::jsonb,
        created_at timestamptz not null default now()
      )
    `;
    await sql`
      create table if not exists memberships (
        id text primary key,
        user_id text not null references users(id) on delete cascade,
        company_id text not null references companies(id) on delete cascade,
        role text not null,
        created_at timestamptz not null default now(),
        unique (user_id, company_id)
      )
    `;
    await sql`
      create table if not exists leads (
        id text primary key,
        name text not null,
        email text not null default '',
        phone text not null default '',
        message text not null default '',
        source text not null default 'kontakt',
        created_at timestamptz not null default now()
      )
    `;
    await sql`
      create table if not exists warehouse_products (
        id text primary key,
        company_id text not null references companies(id) on delete cascade,
        sku text not null,
        name text not null,
        unit text not null default 'szt',
        dane jsonb not null default '{}'::jsonb,
        created_at timestamptz not null default now(),
        unique (company_id, sku)
      )
    `;
    await sql`
      create table if not exists warehouse_docs (
        id text primary key,
        company_id text not null references companies(id) on delete cascade,
        typ text not null,
        status text not null default 'zatwierdzony',
        dane jsonb not null,
        utworzono timestamptz not null default now()
      )
    `;
    await sql`
      create table if not exists warehouse_lots (
        id text primary key,
        company_id text not null references companies(id) on delete cascade,
        product_id text not null references warehouse_products(id) on delete cascade,
        qty numeric not null,
        unit_cost numeric not null,
        remaining numeric not null,
        created_at timestamptz not null default now()
      )
    `;
    await sql`
      create table if not exists company_modules (
        company_id text primary key,
        dane jsonb not null,
        updated_at timestamptz not null default now()
      )
    `;

    await sql`alter table faktury add column if not exists company_id text`;
    await sql`alter table koszty add column if not exists company_id text`;
    await sql`alter table wysylki add column if not exists company_id text`;

    await seedAdmin(sql);
    await migrujStaraFirme(sql);

    await sql`
      insert into app_meta (k, v) values ('schema_version', ${SCHEMA_VERSION})
      on conflict (k) do update set v = excluded.v
    `;
    gotowe = true;
  } catch (e) {
    console.error("[ensureSchema] Neon niedostępny — tryb plikowy", e);
    gotowe = true;
  }
}

async function seedAdmin(sql: NonNullable<ReturnType<typeof sqlKlient>>) {
  const email = (process.env.ADMIN_EMAIL || "admin@ksiegowosc.local").toLowerCase();
  const haslo = process.env.ADMIN_PASSWORD || "Admin123!";
  const existing = await sql`select id from users where lower(email) = ${email} limit 1`;
  if (existing[0]) return;
  const id = uuid();
  // 8 rounds — seed tylko raz; 10 było zbędnie wolne na cold starcie
  const hash = await bcrypt.hash(haslo, 8);
  await sql`
    insert into users (id, email, name, password_hash, platform_role)
    values (${id}, ${email}, ${"Administrator"}, ${hash}, ${"platform_admin"})
  `;
}

async function migrujStaraFirme(sql: NonNullable<ReturnType<typeof sqlKlient>>) {
  const companies = await sql`select id from companies limit 1`;
  if (companies[0]) return;
  try {
    const firma = await sql`select dane from firma where id = 1 limit 1`;
    if (!firma[0]) return;
    const dane = firma[0].dane;
    const obj = typeof dane === "string" ? JSON.parse(dane) : dane;
    const id = uuid();
    const public_id = "SP-LEGACY1";
    const name = String(obj?.nazwa || "Spółka legacy");
    const nip = String(obj?.nip || "");
    const json = JSON.stringify(obj);
    await sql`
      insert into companies (id, public_id, name, nip, dane)
      values (${id}, ${public_id}, ${name}, ${nip}, ${json}::jsonb)
    `;
    await sql`update faktury set company_id = ${id} where company_id is null`;
    await sql`update koszty set company_id = ${id} where company_id is null`;
    await sql`update wysylki set company_id = ${id} where company_id is null`;
  } catch {
    /* brak starej tabeli firma */
  }
}
