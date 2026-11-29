import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { v4 as uuid } from "uuid";
import { jakoObiekt, sqlKlient } from "./db";
import type { RolaPlatformy, RolaSpolki, SesjaKontekst } from "./role";
import { ensureSchema } from "./schema";

const COOKIE = "ks_sesja";

function secretKey() {
  const s = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "dev-zmien-mnie-natychmiast-32znaki!!";
  return new TextEncoder().encode(s);
}

export type UserRow = {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  platform_role: RolaPlatformy;
  created_at: string;
};

export type CompanyRow = {
  id: string;
  public_id: string;
  name: string;
  nip: string;
  dane: unknown;
  created_at: string;
};

export type MembershipRow = {
  id: string;
  user_id: string;
  company_id: string;
  role: RolaSpolki;
  created_at: string;
};

export async function hashHasla(haslo: string) {
  return bcrypt.hash(haslo, 10);
}

export async function sprawdzHaslo(haslo: string, hash: string) {
  return bcrypt.compare(haslo, hash);
}

export async function utworzToken(payload: {
  userId: string;
  companyId?: string | null;
}) {
  return new SignJWT({
    uid: payload.userId,
    cid: payload.companyId ?? null,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(secretKey());
}

export async function ustawCookieSesji(token: string) {
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function usunCookieSesji() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

async function odczytajToken(): Promise<{ uid: string; cid: string | null } | null> {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return null;
  try {
    const { payload } = await jwtVerify(raw, secretKey());
    const uid = String(payload.uid || "");
    if (!uid) return null;
    return { uid, cid: payload.cid ? String(payload.cid) : null };
  } catch {
    return null;
  }
}

async function sqlLubNull() {
  try {
    return sqlKlient();
  } catch {
    return null;
  }
}

export async function znajdzUserPoEmail(email: string): Promise<UserRow | null> {
  await ensureSchema();
  const sql = await sqlLubNull();
  if (!sql) return znajdzUserPlik(email);
  try {
    const rows = await sql`select * from users where lower(email) = ${email.toLowerCase()} limit 1`;
    return (rows[0] as UserRow) || null;
  } catch {
    return znajdzUserPlik(email);
  }
}

export async function znajdzUserPoId(id: string): Promise<UserRow | null> {
  await ensureSchema();
  const sql = await sqlLubNull();
  if (!sql) return znajdzUserPlikId(id);
  try {
    const rows = await sql`select * from users where id = ${id} limit 1`;
    return (rows[0] as UserRow) || null;
  } catch {
    return znajdzUserPlikId(id);
  }
}

export async function aktualnaSesja(): Promise<SesjaKontekst | null> {
  await ensureSchema();
  const tok = await odczytajToken();
  if (!tok) return null;
  const user = await znajdzUserPoId(tok.uid);
  if (!user) return null;

  let companyId = tok.cid;
  let companyPublicId: string | null = null;
  let companyName: string | null = null;
  let companyRole: RolaSpolki | null = null;

  const sql = sqlKlient();
  if (user.platform_role === "platform_admin" && companyId) {
    const c = await pobierzSpolke(companyId);
    if (c) {
      companyPublicId = c.public_id;
      companyName = c.name;
      companyRole = "prezes";
    }
  } else if (companyId) {
    const m = await membership(user.id, companyId);
    if (!m) {
      companyId = null;
    } else {
      companyRole = m.role;
      const c = await pobierzSpolke(companyId);
      if (c) {
        companyPublicId = c.public_id;
        companyName = c.name;
      }
    }
  }

  if (!companyId && user.platform_role !== "platform_admin") {
    const first = await pierwszeMembership(user.id);
    if (first) {
      companyId = first.company_id;
      companyRole = first.role;
      const c = await pobierzSpolke(first.company_id);
      if (c) {
        companyPublicId = c.public_id;
        companyName = c.name;
      }
    }
  }

  return {
    userId: user.id,
    email: user.email,
    name: user.name,
    platformRole: user.platform_role,
    companyId,
    companyPublicId,
    companyName,
    companyRole,
  };
}

export async function wymagajSesji(): Promise<SesjaKontekst> {
  const s = await aktualnaSesja();
  if (!s) throw new Error("UNAUTHORIZED");
  return s;
}

export async function pobierzSpolke(id: string): Promise<CompanyRow | null> {
  const sql = sqlKlient();
  if (!sql) return pobierzSpolkePlik(id);
  try {
    const rows = await sql`select * from companies where id = ${id} limit 1`;
    return (rows[0] as CompanyRow) || null;
  } catch {
    return pobierzSpolkePlik(id);
  }
}

export async function pobierzSpolkePoPublicId(publicId: string): Promise<CompanyRow | null> {
  const sql = sqlKlient();
  if (!sql) {
    const d = await wczytajAuthPlik();
    return d.companies.find((c) => c.public_id === publicId) || null;
  }
  try {
    const rows = await sql`select * from companies where public_id = ${publicId} limit 1`;
    return (rows[0] as CompanyRow) || null;
  } catch {
    const d = await wczytajAuthPlik();
    return d.companies.find((c) => c.public_id === publicId) || null;
  }
}

async function membership(userId: string, companyId: string): Promise<MembershipRow | null> {
  const sql = sqlKlient();
  if (!sql) return membershipPlik(userId, companyId);
  try {
    const rows = await sql`
      select * from memberships
      where user_id = ${userId} and company_id = ${companyId}
      limit 1
    `;
    return (rows[0] as MembershipRow) || null;
  } catch {
    return membershipPlik(userId, companyId);
  }
}

async function pierwszeMembership(userId: string): Promise<MembershipRow | null> {
  const sql = sqlKlient();
  if (!sql) return pierwszeMembershipPlik(userId);
  try {
    const rows = await sql`
      select * from memberships where user_id = ${userId} order by created_at asc limit 1
    `;
    return (rows[0] as MembershipRow) || null;
  } catch {
    return pierwszeMembershipPlik(userId);
  }
}

export async function listaMemberships(userId: string): Promise<(MembershipRow & { company_name: string; public_id: string })[]> {
  const sql = sqlKlient();
  if (!sql) return listaMembershipsPlik(userId);
  try {
    const rows = await sql`
      select m.*, c.name as company_name, c.public_id
      from memberships m
      join companies c on c.id = m.company_id
      where m.user_id = ${userId}
      order by c.name
    `;
    return rows as (MembershipRow & { company_name: string; public_id: string })[];
  } catch {
    return listaMembershipsPlik(userId);
  }
}

export async function ensureBootstrapAdmin() {
  await ensureSchema();
  const email = (process.env.ADMIN_EMAIL || "admin@ksiegowosc.local").toLowerCase();
  const existing = await znajdzUserPoEmail(email);
  if (existing) return existing;
  const haslo = process.env.ADMIN_PASSWORD || "Admin123!";
  return utworzUser({
    email,
    name: "Administrator",
    password: haslo,
    platformRole: "platform_admin",
  });
}

export async function utworzUser(input: {
  email: string;
  name: string;
  password: string;
  platformRole?: RolaPlatformy;
}): Promise<UserRow> {
  await ensureSchema();
  const id = uuid();
  const password_hash = await hashHasla(input.password);
  const platform_role = input.platformRole || "user";
  const sql = sqlKlient();
  if (!sql) {
    return utworzUserPlik({ id, email: input.email, name: input.name, password_hash, platform_role });
  }
  try {
    await sql`
      insert into users (id, email, name, password_hash, platform_role)
      values (${id}, ${input.email.toLowerCase()}, ${input.name}, ${password_hash}, ${platform_role})
    `;
    const u = await znajdzUserPoId(id);
    if (!u) throw new Error("Nie utworzono użytkownika");
    return u;
  } catch {
    return utworzUserPlik({ id, email: input.email, name: input.name, password_hash, platform_role });
  }
}

export async function utworzSpolkeZPrezesem(input: {
  userId: string;
  companyName: string;
  nip?: string;
  daneFirmy: unknown;
}): Promise<{ company: CompanyRow }> {
  await ensureSchema();
  const id = uuid();
  const public_id = "SP-" + uuid().slice(0, 8).toUpperCase();
  const sql = sqlKlient();
  const nip = input.nip || "";
  const dane = JSON.stringify(input.daneFirmy);
  if (!sql) {
    return utworzSpolkePlik({ id, public_id, name: input.companyName, nip, dane: input.daneFirmy, userId: input.userId });
  }
  try {
    await sql`
      insert into companies (id, public_id, name, nip, dane)
      values (${id}, ${public_id}, ${input.companyName}, ${nip}, ${dane}::jsonb)
    `;
    const mid = uuid();
    await sql`
      insert into memberships (id, user_id, company_id, role)
      values (${mid}, ${input.userId}, ${id}, ${"prezes"})
    `;
    const company = await pobierzSpolke(id);
    if (!company) throw new Error("Nie utworzono spółki");
    return { company };
  } catch {
    return utworzSpolkePlik({ id, public_id, name: input.companyName, nip, dane: input.daneFirmy, userId: input.userId });
  }
}

export async function dodajMembership(input: {
  userId: string;
  companyId: string;
  role: RolaSpolki;
}) {
  await ensureSchema();
  const id = uuid();
  const sql = sqlKlient();
  if (!sql) {
    await dodajMembershipPlik(input);
    return;
  }
  try {
    await sql`
      insert into memberships (id, user_id, company_id, role)
      values (${id}, ${input.userId}, ${input.companyId}, ${input.role})
      on conflict (user_id, company_id) do update set role = excluded.role
    `;
  } catch {
    await dodajMembershipPlik(input);
  }
}

export async function zapiszDaneSpolkiPlik(companyId: string, dane: unknown, name?: string, nip?: string) {
  const d = await wczytajAuthPlik();
  const c = d.companies.find((x) => x.id === companyId);
  if (!c) throw new Error("Brak spółki");
  c.dane = dane;
  if (name) c.name = name;
  if (nip !== undefined) c.nip = nip;
  await zapiszAuthPlik(d);
}

export async function przełaczSpolke(userId: string, companyId: string | null) {
  const token = await utworzToken({ userId, companyId });
  await ustawCookieSesji(token);
}

/* ——— fallback plikowy (bez Neon) ——— */
import { promises as fs } from "fs";
import path from "path";

type PlikAuth = {
  users: UserRow[];
  companies: CompanyRow[];
  memberships: MembershipRow[];
};

const PLIK_AUTH = path.join(process.cwd(), ".data", "auth.json");

async function wczytajAuthPlik(): Promise<PlikAuth> {
  try {
    return JSON.parse(await fs.readFile(PLIK_AUTH, "utf8")) as PlikAuth;
  } catch {
    return { users: [], companies: [], memberships: [] };
  }
}

async function zapiszAuthPlik(d: PlikAuth) {
  await fs.mkdir(path.dirname(PLIK_AUTH), { recursive: true });
  await fs.writeFile(PLIK_AUTH, JSON.stringify(d, null, 2), "utf8");
}

async function znajdzUserPlik(email: string) {
  const d = await wczytajAuthPlik();
  return d.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
}
async function znajdzUserPlikId(id: string) {
  const d = await wczytajAuthPlik();
  return d.users.find((u) => u.id === id) || null;
}
async function pobierzSpolkePlik(id: string) {
  const d = await wczytajAuthPlik();
  return d.companies.find((c) => c.id === id) || null;
}
async function membershipPlik(userId: string, companyId: string) {
  const d = await wczytajAuthPlik();
  return d.memberships.find((m) => m.user_id === userId && m.company_id === companyId) || null;
}
async function pierwszeMembershipPlik(userId: string) {
  const d = await wczytajAuthPlik();
  return d.memberships.find((m) => m.user_id === userId) || null;
}
async function listaMembershipsPlik(userId: string) {
  const d = await wczytajAuthPlik();
  return d.memberships
    .filter((m) => m.user_id === userId)
    .map((m) => {
      const c = d.companies.find((x) => x.id === m.company_id)!;
      return { ...m, company_name: c.name, public_id: c.public_id };
    });
}
async function utworzUserPlik(u: Omit<UserRow, "created_at"> & { platform_role: RolaPlatformy }) {
  const d = await wczytajAuthPlik();
  const row: UserRow = { ...u, created_at: new Date().toISOString() };
  d.users.push(row);
  await zapiszAuthPlik(d);
  return row;
}
async function utworzSpolkePlik(input: {
  id: string;
  public_id: string;
  name: string;
  nip: string;
  dane: unknown;
  userId: string;
}) {
  const d = await wczytajAuthPlik();
  const company: CompanyRow = {
    id: input.id,
    public_id: input.public_id,
    name: input.name,
    nip: input.nip,
    dane: input.dane,
    created_at: new Date().toISOString(),
  };
  d.companies.push(company);
  d.memberships.push({
    id: uuid(),
    user_id: input.userId,
    company_id: input.id,
    role: "prezes",
    created_at: new Date().toISOString(),
  });
  await zapiszAuthPlik(d);
  return { company };
}
function dodajMembershipPlik(input: { userId: string; companyId: string; role: RolaSpolki }) {
  return wczytajAuthPlik().then(async (d) => {
    const existing = d.memberships.find((m) => m.user_id === input.userId && m.company_id === input.companyId);
    if (existing) existing.role = input.role;
    else
      d.memberships.push({
        id: uuid(),
        user_id: input.userId,
        company_id: input.companyId,
        role: input.role,
        created_at: new Date().toISOString(),
      });
    await zapiszAuthPlik(d);
  });
}

export { jakoObiekt };
