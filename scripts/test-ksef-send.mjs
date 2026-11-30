import crypto from "crypto";
import fs from "fs";
import path from "path";

const tekst = fs.readFileSync(path.join(process.cwd(), "klucze.hpp"), "utf8");
const token = process.env.KSEF_TOKEN || tekst.match(/token\s*=\s*"([^"]+)"/)?.[1] || "";
const nip = token.match(/nip-(\d{10})/)?.[1] || "1111111111";
const api = process.env.KSEF_API || "https://api-test.ksef.mf.gov.pl/api/v2";

function pemZDer(b64) {
  const linie = b64.replace(/\s/g, "").match(/.{1,64}/g)?.join("\n") ?? b64;
  return `-----BEGIN CERTIFICATE-----\n${linie}\n-----END CERTIFICATE-----`;
}
function szyfrujRsa(certB64, dane) {
  return crypto
    .publicEncrypt({ key: pemZDer(certB64), padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" }, dane)
    .toString("base64");
}
function sha256(buf) {
  return crypto.createHash("sha256").update(buf).digest("base64");
}
async function ksef(sciezka, opcje = {}) {
  const r = await fetch(`${api}${sciezka}`, {
    ...opcje,
    headers: { "Content-Type": "application/json", Accept: "application/json", ...(opcje.headers || {}) },
  });
  const t = await r.text();
  const dane = t ? JSON.parse(t) : {};
  if (!r.ok) throw new Error(dane.exception?.exceptionDetailList?.[0]?.exceptionDescription || t || r.statusText);
  return dane;
}

function xmlFa(numer) {
  const teraz = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
  const dzien = new Date().toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>
<Faktura xmlns="http://crd.gov.pl/wzor/2025/06/25/13775/">
  <Naglowek>
    <KodFormularza kodSystemowy="FA (3)" wersjaSchemy="1-0E">FA</KodFormularza>
    <WariantFormularza>3</WariantFormularza>
    <DataWytworzeniaFa>${teraz}</DataWytworzeniaFa>
    <SystemInfo>Ksiegowosc CPP test</SystemInfo>
  </Naglowek>
  <Podmiot1>
    <DaneIdentyfikacyjne><NIP>${nip}</NIP><Nazwa>WebShop Test Sp. z o.o.</Nazwa></DaneIdentyfikacyjne>
    <Adres><KodKraju>PL</KodKraju><AdresL1>ul. Testowa 1</AdresL1><AdresL2>00-001 Warszawa</AdresL2></Adres>
    <DaneKontaktowe><Email>test@example.com</Email><Telefon>500600700</Telefon></DaneKontaktowe>
  </Podmiot1>
  <Podmiot2>
    <DaneIdentyfikacyjne><NIP>5261040828</NIP><Nazwa>Klient Testowy SA</Nazwa></DaneIdentyfikacyjne>
    <Adres><KodKraju>PL</KodKraju><AdresL1>ul. Kliencka 2</AdresL1><AdresL2>00-002 Warszawa</AdresL2></Adres>
    <JST>2</JST>
    <GV>2</GV>
  </Podmiot2>
  <Fa>
    <KodWaluty>PLN</KodWaluty>
    <P_1>${dzien}</P_1>
    <P_2>${numer}</P_2>
    <P_6>${dzien}</P_6>
    <P_13_1>1000.00</P_13_1><P_14_1>230.00</P_14_1>
    <P_15>1230.00</P_15>
    <Adnotacje>
      <P_16>2</P_16><P_17>2</P_17><P_18>2</P_18><P_18A>2</P_18A>
      <Zwolnienie><P_19N>1</P_19N></Zwolnienie>
      <NoweSrodkiTransportu><P_22N>1</P_22N></NoweSrodkiTransportu>
      <P_23>2</P_23>
      <PMarzy><P_PMarzyN>1</P_PMarzyN></PMarzy>
    </Adnotacje>
    <RodzajFaktury>VAT</RodzajFaktury>
    <FaWiersz>
      <NrWierszaFa>1</NrWierszaFa>
      <P_7>Strona internetowa</P_7>
      <P_8A>szt.</P_8A>
      <P_8B>1.00</P_8B>
      <P_9A>1000.00</P_9A>
      <P_11>1000.00</P_11>
      <P_12>23</P_12>
    </FaWiersz>
  </Fa>
</Faktura>`;
}

async function main() {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
  const numer = `FV/${Date.now().toString(36).toUpperCase()}-T`;
  console.log("SEND_NUM", numer);

  const certs = await ksef("/security/public-key-certificates", { method: "GET" });
  const doTokena = certs.find((c) => c.usage?.includes("KsefTokenEncryption"));
  const doKlucza = certs.find((c) => c.usage?.includes("SymmetricKeyEncryption"));
  const wyzwanie = await ksef("/auth/challenge", { method: "POST", body: "{}" });
  const start = await ksef("/auth/ksef-token", {
    method: "POST",
    body: JSON.stringify({
      challenge: wyzwanie.challenge,
      contextIdentifier: { type: "Nip", value: nip },
      encryptedToken: szyfrujRsa(doTokena.certificate, Buffer.from(`${token}|${wyzwanie.timestampMs}`, "utf8")),
    }),
  });
  for (let i = 0; i < 15; i++) {
    const st = await ksef(`/auth/${start.referenceNumber}`, {
      headers: { Authorization: `Bearer ${start.authenticationToken.token}` },
    });
    if (st.status.code === 200) break;
    if (st.status.code >= 400) throw new Error(st.status.description);
    await new Promise((r) => setTimeout(r, 800));
  }
  const tokeny = await ksef("/auth/token/redeem", {
    method: "POST",
    headers: { Authorization: `Bearer ${start.authenticationToken.token}` },
  });
  const access = tokeny.accessToken.token;

  const plain = Buffer.from(xmlFa(numer), "utf8");
  const klucz = crypto.randomBytes(32);
  const iv = crypto.randomBytes(16);
  const szyfr = crypto.createCipheriv("aes-256-cbc", klucz, iv);
  const zaszyfrowana = Buffer.concat([szyfr.update(plain), szyfr.final()]);

  const sesja = await ksef("/sessions/online", {
    method: "POST",
    headers: { Authorization: `Bearer ${access}` },
    body: JSON.stringify({
      formCode: { systemCode: "FA (3)", schemaVersion: "1-0E", value: "FA" },
      encryption: {
        encryptedSymmetricKey: szyfrujRsa(doKlucza.certificate, klucz),
        initializationVector: iv.toString("base64"),
      },
    }),
  });

  const wysylka = await ksef(`/sessions/online/${sesja.referenceNumber}/invoices`, {
    method: "POST",
    headers: { Authorization: `Bearer ${access}` },
    body: JSON.stringify({
      invoiceHash: sha256(plain),
      invoiceSize: plain.length,
      encryptedInvoiceHash: sha256(zaszyfrowana),
      encryptedInvoiceSize: zaszyfrowana.length,
      encryptedInvoiceContent: zaszyfrowana.toString("base64"),
      offlineMode: false,
    }),
  });

  await ksef(`/sessions/online/${sesja.referenceNumber}/close`, {
    method: "POST",
    headers: { Authorization: `Bearer ${access}` },
  });

  let numerKsef = "";
  let opis = "";
  for (let i = 0; i < 20; i++) {
    const status = await ksef(`/sessions/${sesja.referenceNumber}/invoices/${wysylka.referenceNumber}`, {
      headers: { Authorization: `Bearer ${access}` },
    });
    opis = status.status?.description;
    numerKsef = status.ksefNumber || "";
    console.log("STATUS", status.status?.code, opis, numerKsef || "-");
    if (status.status?.code === 200 && numerKsef) break;
    if (status.status?.code >= 400) throw new Error(opis);
    await new Promise((r) => setTimeout(r, 1500));
  }
  if (!numerKsef) throw new Error("Brak numeru KSeF: " + opis);
  console.log("SUCCESS", numerKsef);
}

main().catch((e) => {
  console.error("FAIL", e.message);
  process.exit(1);
});
