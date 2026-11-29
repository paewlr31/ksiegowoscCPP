import { promises as fs } from "fs";
import path from "path";
import { v4 as uuid } from "uuid";

type Lot = { id: string; productId: string; qty: number; unitCost: number; remaining: number; createdAt: string };
type Product = { id: string; sku: string; name: string; unit: string };
type Doc = { id: string; typ: string; status: string; dane: Record<string, unknown>; utworzono: string };

type Store = { products: Product[]; lots: Lot[]; docs: Doc[] };

function plik(companyId: string) {
  return path.join(process.cwd(), ".data", "warehouse", `${companyId}.json`);
}

async function load(companyId: string): Promise<Store> {
  try {
    return JSON.parse(await fs.readFile(plik(companyId), "utf8")) as Store;
  } catch {
    return { products: [], lots: [], docs: [] };
  }
}

async function save(companyId: string, s: Store) {
  await fs.mkdir(path.dirname(plik(companyId)), { recursive: true });
  await fs.writeFile(plik(companyId), JSON.stringify(s, null, 2), "utf8");
}

export async function fileDodajProdukt(companyId: string, sku: string, name: string, unit = "szt") {
  const s = await load(companyId);
  const id = uuid();
  s.products.push({ id, sku, name, unit });
  await save(companyId, s);
  return id;
}

export async function fileListaProduktow(companyId: string) {
  return (await load(companyId)).products.map((p) => ({ ...p, company_id: companyId }));
}

export async function filePrzyjmijPZ(companyId: string, productId: string, qty: number, unitCost: number) {
  if (qty <= 0) throw new Error("Ilość musi być > 0");
  const s = await load(companyId);
  const lotId = uuid();
  const docId = uuid();
  s.lots.push({ id: lotId, productId, qty, unitCost, remaining: qty, createdAt: new Date().toISOString() });
  s.docs.unshift({ id: docId, typ: "PZ", status: "zatwierdzony", dane: { productId, qty, unitCost, lotId }, utworzono: new Date().toISOString() });
  await save(companyId, s);
  return { docId, lotId };
}

export async function fileWydaj(companyId: string, productId: string, qty: number, typ: "WZ" | "RW" = "WZ") {
  if (qty <= 0) throw new Error("Ilość musi być > 0");
  const s = await load(companyId);
  const lots = s.lots.filter((l) => l.productId === productId && l.remaining > 0).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  let left = qty;
  let kws = 0;
  const zuzyte: { lotId: string; qty: number; unitCost: number }[] = [];
  for (const lot of lots) {
    if (left <= 0) break;
    const take = Math.min(lot.remaining, left);
    kws += take * lot.unitCost;
    lot.remaining -= take;
    zuzyte.push({ lotId: lot.id, qty: take, unitCost: lot.unitCost });
    left -= take;
  }
  if (left > 0) throw new Error("Za mało stanu magazynowego (zakaz ujemnych stanów).");
  const docId = uuid();
  s.docs.unshift({ id: docId, typ, status: "zatwierdzony", dane: { productId, qty, kws, zuzyte }, utworzono: new Date().toISOString() });
  await save(companyId, s);
  return { docId, kws, zuzyte };
}

export async function fileMM(companyId: string, productId: string, qty: number, note = "MM") {
  // MM w MVP = dokument przeniesienia bez zmiany wartości (oznaczenie)
  const s = await load(companyId);
  const docId = uuid();
  s.docs.unshift({ id: docId, typ: "MM", status: "zatwierdzony", dane: { productId, qty, note }, utworzono: new Date().toISOString() });
  await save(companyId, s);
  return { docId };
}

export async function fileStany(companyId: string) {
  const s = await load(companyId);
  return s.products.map((p) => {
    const lots = s.lots.filter((l) => l.productId === p.id && l.remaining > 0);
    const qty = lots.reduce((a, l) => a + l.remaining, 0);
    const value = lots.reduce((a, l) => a + l.remaining * l.unitCost, 0);
    return { id: p.id, sku: p.sku, name: p.name, unit: p.unit, qty, value };
  });
}

export async function fileListaDokumentow(companyId: string) {
  const s = await load(companyId);
  return s.docs.map((d) => ({ id: d.id, typ: d.typ, dane: d.dane, utworzono: d.utworzono }));
}
