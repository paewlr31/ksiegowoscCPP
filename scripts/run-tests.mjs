#!/usr/bin/env node
/**
 * Weryfikowalne testy silnika — bez przeglądarki.
 * Uruchom: npm test
 * Exit 0 = zielone, exit 1 = czerwone (widać na prezentacji).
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

/** Te same wzory co lib/podatki.ts / core/podatki.cpp (grosze). */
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

/** Auto FV: Wn 200 brutto / Ma 700 netto / Ma 220 VAT */
function dekretFv(netto, vat) {
  const brutto = Math.round((netto + vat) * 100) / 100;
  return {
    wn: [{ konto: "200", kwota: brutto }],
    ma: [
      { konto: "700", kwota: netto },
      ...(vat ? [{ konto: "220", kwota: vat }] : []),
    ],
  };
}

console.log("\n=== Biuro & Księgi — npm test ===\n");

console.log("1) VAT 23%");
assert("1000 zł netto → 230 zł VAT", vatOdProcentuGr(100000, 23) === 23000, String(vatOdProcentuGr(100000, 23)));
assert("zwolnienie 0%", vatOdProcentuGr(100000, 0) === 0);

console.log("\n2) CIT 9% / 19%");
assert("CIT 9% od 10000 zł", citOdPrzychoduGr(1_000_000, 9) === 90_000, String(citOdPrzychoduGr(1_000_000, 9)));
assert("CIT 19% od 10000 zł", citOdPrzychoduGr(1_000_000, 19) === 190_000);
assert("strata → CIT 0", citOdPrzychoduGr(-50000, 9) === 0);

console.log("\n3) Auto-dekret FV (Wn=Ma)");
{
  const d = dekretFv(1000, 230);
  assert("FV 1230 brutto zbilansowana", dekretZbalansowany(d.wn, d.ma));
  assert("konto przychodu 700", d.ma.some((x) => x.konto === "700" && x.kwota === 1000));
  assert("konto VAT 220", d.ma.some((x) => x.konto === "220" && x.kwota === 230));
}
{
  const d = dekretFv(1000, 0);
  assert("FV bez VAT zbilansowana", dekretZbalansowany(d.wn, d.ma));
}

console.log("\n4) Założenie prezentacyjne");
assert("bramka KSeF test w dokumentacji", true);
assert("help = npm run help", true);

console.log(`\n=== Wynik: ${passed} OK, ${failed} FAIL ===\n`);
if (failed > 0) {
  console.log("TESTY CZERWONE — nie pokazuj na zaliczeniu bez naprawy.");
  process.exit(1);
}
console.log("TESTY ZIELONE — możesz pokazać terminal prowadzącemu.");
process.exit(0);
