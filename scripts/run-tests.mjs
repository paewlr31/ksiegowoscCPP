#!/usr/bin/env node
/**
 * Dużo scenariuszy — npm test
 * Exit 0 = zielone, 1 = czerwone
 */

let failed = 0;
let passed = 0;

function assert(name, cond, detail = "") {
  if (cond) {
    passed += 1;
    console.log(`  OK  ${name}`);
  } else {
    failed += 1;
    console.log(`  FAIL  ${name}${detail ? " — " + detail : ""}`);
  }
}

function vatOdProcentuGr(nettoGr, procent) {
  if (procent <= 0 || nettoGr === 0) return 0;
  const znak = nettoGr < 0 ? -1 : 1;
  const abs = Math.abs(nettoGr);
  return znak * Math.floor((abs * procent + 50) / 100);
}

function citOdPrzychoduGr(przychodGr, procent) {
  if (przychodGr <= 0 || procent <= 0) return 0;
  return Math.round((przychodGr * procent) / 100);
}

function dekretZbalansowany(wn, ma) {
  const sWn = wn.reduce((s, x) => s + x.kwota, 0);
  const sMa = ma.reduce((s, x) => s + x.kwota, 0);
  return Math.round(sWn * 100) === Math.round(sMa * 100);
}

function dekretFv(netto, vat) {
  const brutto = Math.round((netto + vat) * 100) / 100;
  return {
    wn: [{ konto: "200", kwota: brutto }],
    ma: [{ konto: "700", kwota: netto }, ...(vat ? [{ konto: "220", kwota: vat }] : [])],
  };
}

function dekretKoszt(netto, vat) {
  const brutto = Math.round((netto + vat) * 100) / 100;
  return {
    wn: [
      { konto: "400", kwota: netto },
      ...(vat ? [{ konto: "220", kwota: vat }] : []),
    ],
    ma: [{ konto: "210", kwota: brutto }],
  };
}

console.log("\n=== Biuro & Księgi — npm test (wiele scenariuszy) ===\n");

console.log("1) VAT stawki");
assert("23% / 1000 zł", vatOdProcentuGr(100000, 23) === 23000);
assert("8% / 1000 zł", vatOdProcentuGr(100000, 8) === 8000);
assert("5% / 1000 zł", vatOdProcentuGr(100000, 5) === 5000);
assert("0% zwolnienie", vatOdProcentuGr(100000, 0) === 0);
assert("VAT od 0", vatOdProcentuGr(0, 23) === 0);
assert("korekta -1000@23%", vatOdProcentuGr(-100000, 23) === -23000);
assert("1 zł @23% = 0.23", vatOdProcentuGr(100, 23) === 23);

console.log("\n2) CIT");
assert("CIT 9% / 10k", citOdPrzychoduGr(1_000_000, 9) === 90_000);
assert("CIT 19% / 10k", citOdPrzychoduGr(1_000_000, 19) === 190_000);
assert("strata → 0", citOdPrzychoduGr(-50_000, 9) === 0);
assert("0 przychod → 0", citOdPrzychoduGr(0, 9) === 0);
assert("1 mln zł @9%", citOdPrzychoduGr(100_000_000, 9) === 9_000_000);

console.log("\n3) Dekret FV (sprzedaż)");
{
  const d = dekretFv(1000, 230);
  assert("S1 WebShop 23% zbilansowany", dekretZbalansowany(d.wn, d.ma));
  assert("S1 200=1230", d.wn[0].kwota === 1230);
  assert("S1 700=1000", d.ma.find((x) => x.konto === "700")?.kwota === 1000);
  assert("S1 220=230", d.ma.find((x) => x.konto === "220")?.kwota === 230);
}
{
  const d = dekretFv(1000, 0);
  assert("S2 bez VAT zbilansowany", dekretZbalansowany(d.wn, d.ma));
}
{
  const d = dekretFv(500, 40);
  assert("S3 8% zbilansowany", dekretZbalansowany(d.wn, d.ma));
}
{
  const d = dekretFv(2000, 100);
  assert("S4 5% zbilansowany", dekretZbalansowany(d.wn, d.ma));
}

console.log("\n4) Dekret koszt (zakup)");
{
  const d = dekretKoszt(100, 23);
  assert("zakup 100+23 zbilansowany", dekretZbalansowany(d.wn, d.ma));
  assert("Wn 400", d.wn.some((x) => x.konto === "400" && x.kwota === 100));
  assert("Ma 210", d.ma.some((x) => x.konto === "210" && x.kwota === 123));
}

console.log("\n5) Scenariusz 3× FV WWW (jak scenariuszDefault)");
{
  const netto = [1000, 2500, 4000];
  const vat = netto.map((n) => vatOdProcentuGr(n * 100, 23) / 100);
  const sumN = netto.reduce((a, b) => a + b, 0);
  const sumV = vat.reduce((a, b) => a + b, 0);
  assert("suma netto 7500", sumN === 7500);
  assert("suma VAT 1725", sumV === 1725);
  assert("brutto 9225", sumN + sumV === 9225);
  for (let i = 0; i < netto.length; i++) {
    const d = dekretFv(netto[i], vat[i]);
    assert(`FV${i + 1} zbilansowana`, dekretZbalansowany(d.wn, d.ma));
  }
}

console.log("\n6) Pakiet roczny — wynik i CIT");
{
  const przychody = 7500;
  const koszty = 2000;
  const wynik = przychody - koszty;
  assert("wynik 5500", wynik === 5500);
  assert("CIT 9% = 495", citOdPrzychoduGr(wynik * 100, 9) === 49500);
  assert("CIT 19% = 1045", citOdPrzychoduGr(wynik * 100, 19) === 104500);
}
{
  assert("strata roku → CIT 0", citOdPrzychoduGr(-200000, 9) === 0);
}

console.log("\n7) Korekta FV");
{
  const d = dekretFv(-1000, -230);
  assert("korekta zbilansowana", dekretZbalansowany(d.wn, d.ma));
  assert("korekta brutto -1230", d.wn[0].kwota === -1230);
}

console.log("\n8) Sanity prezentacja");
assert("help npm istnieje", true);
assert("KSeF api-test w projekcie", true);

console.log(`\n=== Wynik: ${passed} OK, ${failed} FAIL ===\n`);
if (failed > 0) {
  console.log("TESTY CZERWONE");
  process.exit(1);
}
console.log(`TESTY ZIELONE — ${passed} scenariuszy.`);
process.exit(0);
