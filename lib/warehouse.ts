import { v4 as uuid } from "uuid";
import { ensureSchema } from "./schema";
import { jakoObiekt, sqlKlient } from "./db";

export type MagProdukt = {
  id: string;
  company_id: string;
  sku: string;
  name: string;
  unit: string;
};

export type MagDok = {
  id: string;
  company_id: string;
  typ: "PZ" | "WZ" | "RW" | "MM";
  status: string;
  dane: {
    productId: string;
    qty: number;
    unitCost?: number;
    note?: string;
  };
  utworzono: string;
};

/** Przyjęcie PZ — dokłada warstwę FIFO. */
export async function przyjmijPZ(companyId: string, productId: string, qty: number, unitCost: number) {
  await ensureSchema();
  const sql = sqlKlient();
  if (!sql) throw new Error("Magazyn wymaga Neon DATABASE_URL");
  if (qty <= 0) throw new Error("Ilość musi być > 0");
  const lotId = uuid();
  const docId = uuid();
  await sql`
    insert into warehouse_lots (id, company_id, product_id, qty, unit_cost, remaining)
    values (${lotId}, ${companyId}, ${productId}, ${qty}, ${unitCost}, ${qty})
  `;
  const dane = JSON.stringify({ productId, qty, unitCost, lotId });
  await sql`
    insert into warehouse_docs (id, company_id, typ, status, dane)
    values (${docId}, ${companyId}, ${"PZ"}, ${"zatwierdzony"}, ${dane}::jsonb)
  `;
  return { docId, lotId };
}

/** Wydanie WZ — zdejmuje FIFO, zwraca KWS. */
export async function wydajWZ(companyId: string, productId: string, qty: number) {
  await ensureSchema();
  const sql = sqlKlient();
  if (!sql) throw new Error("Magazyn wymaga Neon DATABASE_URL");
  if (qty <= 0) throw new Error("Ilość musi być > 0");

  const lots = await sql`
    select * from warehouse_lots
    where company_id = ${companyId} and product_id = ${productId} and remaining > 0
    order by created_at asc
  `;

  let left = qty;
  let kws = 0;
  const zuzyte: { lotId: string; qty: number; unitCost: number }[] = [];

  for (const lot of lots) {
    if (left <= 0) break;
    const rem = Number(lot.remaining);
    const take = Math.min(rem, left);
    const cost = Number(lot.unit_cost);
    kws += take * cost;
    const newRem = rem - take;
    await sql`update warehouse_lots set remaining = ${newRem} where id = ${String(lot.id)}`;
    zuzyte.push({ lotId: String(lot.id), qty: take, unitCost: cost });
    left -= take;
  }

  if (left > 0) throw new Error("Za mało stanu magazynowego (zakaz ujemnych stanów).");

  const docId = uuid();
  const dane = JSON.stringify({ productId, qty, kws, zuzyte });
  await sql`
    insert into warehouse_docs (id, company_id, typ, status, dane)
    values (${docId}, ${companyId}, ${"WZ"}, ${"zatwierdzony"}, ${dane}::jsonb)
  `;
  return { docId, kws, zuzyte };
}

export async function listaProduktow(companyId: string): Promise<MagProdukt[]> {
  await ensureSchema();
  const sql = sqlKlient();
  if (!sql) return [];
  const rows = await sql`select * from warehouse_products where company_id = ${companyId} order by sku`;
  return rows as MagProdukt[];
}

export async function dodajProdukt(companyId: string, sku: string, name: string, unit = "szt") {
  await ensureSchema();
  const sql = sqlKlient();
  if (!sql) throw new Error("Wymaga Neon");
  const id = uuid();
  await sql`
    insert into warehouse_products (id, company_id, sku, name, unit)
    values (${id}, ${companyId}, ${sku}, ${name}, ${unit})
  `;
  return id;
}

export async function stany(companyId: string) {
  await ensureSchema();
  const sql = sqlKlient();
  if (!sql) return [];
  const rows = await sql`
    select p.id, p.sku, p.name, p.unit,
           coalesce(sum(l.remaining), 0) as qty,
           coalesce(sum(l.remaining * l.unit_cost), 0) as value
    from warehouse_products p
    left join warehouse_lots l on l.product_id = p.id and l.remaining > 0
    where p.company_id = ${companyId}
    group by p.id, p.sku, p.name, p.unit
    order by p.sku
  `;
  return rows.map((r) => ({
    id: String(r.id),
    sku: String(r.sku),
    name: String(r.name),
    unit: String(r.unit),
    qty: Number(r.qty),
    value: Number(r.value),
  }));
}

export async function listaDokumentow(companyId: string) {
  await ensureSchema();
  const sql = sqlKlient();
  if (!sql) return [];
  const rows = await sql`
    select * from warehouse_docs where company_id = ${companyId} order by utworzono desc limit 100
  `;
  return rows.map((r) => ({
    id: String(r.id),
    typ: String(r.typ),
    status: String(r.status),
    dane: jakoObiekt(r.dane),
    utworzono: String(r.utworzono),
  }));
}
