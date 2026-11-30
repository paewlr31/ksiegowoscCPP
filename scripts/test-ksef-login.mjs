import crypto from "crypto";
import fs from "fs";
import path from "path";

const tekst = fs.readFileSync(path.join(process.cwd(), "klucze.hpp"), "utf8");
const token = process.env.KSEF_TOKEN || tekst.match(/token\s*=\s*"([^"]+)"/)?.[1] || "";
const nip = token.match(/nip-(\d{10})/)?.[1] || "1111111111";
const api = process.env.KSEF_API || "https://api-test.ksef.mf.gov.pl/api/v2";

function pemZDer(b64) {
  const czysty = b64.replace(/\s/g, "");
  const linie = czysty.match(/.{1,64}/g)?.join("\n") ?? czysty;
  return `-----BEGIN CERTIFICATE-----\n${linie}\n-----END CERTIFICATE-----`;
}

function szyfrujRsa(certB64, dane) {
  return crypto
    .publicEncrypt(
      { key: pemZDer(certB64), padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" },
      dane,
    )
    .toString("base64");
}

async function ksef(sciezka, opcje = {}) {
  const r = await fetch(`${api}${sciezka}`, {
    ...opcje,
    headers: { "Content-Type": "application/json", Accept: "application/json", ...(opcje.headers || {}) },
  });
  const tekstOdp = await r.text();
  let dane = {};
  try {
    dane = tekstOdp ? JSON.parse(tekstOdp) : {};
  } catch {
    dane = { raw: tekstOdp };
  }
  if (!r.ok) {
    const msg = dane.exception?.exceptionDetailList?.[0]?.exceptionDescription || tekstOdp || r.statusText;
    throw new Error(`${r.status} ${msg}`);
  }
  return dane;
}

async function main() {
  console.log("API", api);
  console.log("NIP", nip);
  console.log("TOKEN_LEN", token.length);
  if (!token) throw new Error("Brak tokena");

  const certyfikaty = await ksef("/security/public-key-certificates", { method: "GET" });
  const doTokena = certyfikaty.find((c) => c.usage?.includes("KsefTokenEncryption"));
  if (!doTokena) throw new Error("Brak cert token");

  const wyzwanie = await ksef("/auth/challenge", { method: "POST", body: "{}" });
  const start = await ksef("/auth/ksef-token", {
    method: "POST",
    body: JSON.stringify({
      challenge: wyzwanie.challenge,
      contextIdentifier: { type: "Nip", value: nip },
      encryptedToken: szyfrujRsa(doTokena.certificate, Buffer.from(`${token}|${wyzwanie.timestampMs}`, "utf8")),
    }),
  });
  console.log("AUTH_REF", start.referenceNumber);

  let code = 0;
  let desc = "";
  for (let i = 0; i < 15; i++) {
    const status = await ksef(`/auth/${start.referenceNumber}`, {
      headers: { Authorization: `Bearer ${start.authenticationToken.token}` },
    });
    code = status.status?.code;
    desc = status.status?.description;
    console.log("AUTH_STATUS", code, desc);
    if (code === 200) break;
    if (code >= 400) throw new Error(desc);
    await new Promise((r) => setTimeout(r, 1000));
  }
  if (code !== 200) throw new Error("Auth nie dokończony: " + desc);
  console.log("LOGIN_OK");
}

main().catch((e) => {
  console.error("LOGIN_FAIL", e.message);
  process.exit(1);
});
