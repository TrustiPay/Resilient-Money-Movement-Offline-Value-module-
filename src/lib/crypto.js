import { lsGet, lsSet } from "./util.js";

function b64(bytes) {
  const bin = String.fromCharCode(...new Uint8Array(bytes));
  return btoa(bin);
}

function fromB64(s) {
  const bin = atob(s);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export async function sha256Hex(text) {
  const enc = new TextEncoder();
  const data = enc.encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const bytes = new Uint8Array(digest);
  return Array.from(bytes).map((x) => x.toString(16).padStart(2, "0")).join("");
}

// Persist ECDSA keypair in localStorage as JWK
export async function getOrCreateKeypair(storageKey) {
  const saved = lsGet(storageKey, null);
  if (saved?.publicJwk && saved?.privateJwk) {
    const publicKey = await crypto.subtle.importKey(
      "jwk",
      saved.publicJwk,
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["verify"]
    );
    const privateKey = await crypto.subtle.importKey(
      "jwk",
      saved.privateJwk,
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign"]
    );
    return { publicKey, privateKey, publicJwk: saved.publicJwk };
  }

  const kp = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["sign", "verify"]
  );

  const publicJwk = await crypto.subtle.exportKey("jwk", kp.publicKey);
  const privateJwk = await crypto.subtle.exportKey("jwk", kp.privateKey);

  lsSet(storageKey, { publicJwk, privateJwk });
  return { publicKey: kp.publicKey, privateKey: kp.privateKey, publicJwk };
}

export async function signText(privateKey, text) {
  const enc = new TextEncoder();
  const data = enc.encode(text);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, privateKey, data);
  return b64(sig);
}

export async function verifyText(publicJwk, text, signatureB64) {
  const publicKey = await crypto.subtle.importKey(
    "jwk",
    publicJwk,
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["verify"]
  );
  const enc = new TextEncoder();
  const data = enc.encode(text);
  const ok = await crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    publicKey,
    fromB64(signatureB64),
    data
  );
  return ok;
}
