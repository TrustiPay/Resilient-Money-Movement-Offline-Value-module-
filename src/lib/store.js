// src/lib/store.js
// RMMOV: Offline payload, crypto (ECDSA P-256), hash-chain, double-spend checks, mock sync

const K = {
  role: "trustipay_role_v1",
  connectivity: "trustipay_connectivity_v1",
  identitySender: "trustipay_identity_sender_v1",
  identityReceiver: "trustipay_identity_receiver_v1",

  draft: "trustipay_draft_v1",
  inbox: "trustipay_inbox_v1",
  history: "trustipay_history_v1",

  spentTokens: "trustipay_spent_tokens_v1",
  senderChain: "trustipay_sender_chain_v1",
  keys: "trustipay_keys_v1",

  serverLedgerTokens: "trustipay_server_ledger_tokens_v1",
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function initIfNeeded() {
  if (!localStorage.getItem(K.role)) writeJSON(K.role, "sender");
  if (!localStorage.getItem(K.connectivity)) writeJSON(K.connectivity, { online: false });

  if (!localStorage.getItem(K.identitySender)) writeJSON(K.identitySender, { name: "Chinthana" });
  if (!localStorage.getItem(K.identityReceiver)) writeJSON(K.identityReceiver, { name: "Kevin at work" });

  if (!localStorage.getItem(K.draft)) writeJSON(K.draft, { receiverLabel: "Kevin at work", amount: 500, note: "" });
  if (!localStorage.getItem(K.inbox)) writeJSON(K.inbox, []);
  if (!localStorage.getItem(K.history)) writeJSON(K.history, []);
  if (!localStorage.getItem(K.spentTokens)) writeJSON(K.spentTokens, []);
  if (!localStorage.getItem(K.senderChain)) writeJSON(K.senderChain, { lastHash: "GENESIS" });
  if (!localStorage.getItem(K.serverLedgerTokens)) writeJSON(K.serverLedgerTokens, []);
}

// ---------------- Role / connectivity ----------------
export function getRole() {
  return readJSON(K.role, "sender");
}
export function setRole(role) {
  writeJSON(K.role, role === "receiver" ? "receiver" : "sender");
}
export function getConnectivity() {
  return readJSON(K.connectivity, { online: false });
}
export function setConnectivity(v) {
  writeJSON(K.connectivity, { online: !!v?.online });
}

// ---------------- Identity ----------------
export function getIdentity(role = "sender") {
  const key = role === "receiver" ? K.identityReceiver : K.identitySender;
  return readJSON(key, { name: role === "receiver" ? "Receiver" : "Sender" });
}
export function setIdentity(role = "sender", name = "User") {
  const key = role === "receiver" ? K.identityReceiver : K.identitySender;
  writeJSON(key, { name: String(name || "").trim() || (role === "receiver" ? "Receiver" : "Sender") });
}

// ---------------- Draft ----------------
export function getDraft() {
  return readJSON(K.draft, { receiverLabel: "", amount: 0, note: "" });
}
export function setDraft(d) {
  const cur = getDraft();
  writeJSON(K.draft, { ...cur, ...d });
}

// ---------------- Inbox (mock transport) ----------------
function nowISO() {
  return new Date().toISOString();
}
function uuid() {
  if (crypto?.randomUUID) return crypto.randomUUID();
  const a = crypto.getRandomValues(new Uint8Array(16));
  a[6] = (a[6] & 0x0f) | 0x40;
  a[8] = (a[8] & 0x3f) | 0x80;
  const hex = [...a].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
export function pushInbox(payloadJson) {
  const inbox = readJSON(K.inbox, []);
  inbox.unshift({ id: uuid(), createdAt: nowISO(), payloadJson: String(payloadJson || "") });
  writeJSON(K.inbox, inbox);
}
export function popInbox() {
  const inbox = readJSON(K.inbox, []);
  const item = inbox.shift();
  writeJSON(K.inbox, inbox);
  return item || null;
}

// ---------------- History ----------------
export function getHistory() {
  return readJSON(K.history, []);
}
function addHistory(entry) {
  const hist = readJSON(K.history, []);
  hist.unshift(entry);
  writeJSON(K.history, hist);
}

// ---------------- Double-spend sets ----------------
function getSpentTokenSet() {
  return new Set(readJSON(K.spentTokens, []));
}
function hasSpentToken(token) {
  return getSpentTokenSet().has(token);
}
function addSpentToken(token) {
  const s = getSpentTokenSet();
  s.add(token);
  writeJSON(K.spentTokens, [...s]);
}

// Mock server ledger set (sync time)
function getServerLedgerSet() {
  return new Set(readJSON(K.serverLedgerTokens, []));
}
function serverHasToken(token) {
  return getServerLedgerSet().has(token);
}
function serverAddToken(token) {
  const s = getServerLedgerSet();
  s.add(token);
  writeJSON(K.serverLedgerTokens, [...s]);
}

// ---------------- Crypto helpers ----------------
function utf8(s) {
  return new TextEncoder().encode(s);
}
async function sha256Hex(text) {
  const hash = await crypto.subtle.digest("SHA-256", utf8(text));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function stableStringify(obj) {
  const allKeys = [];
  JSON.stringify(obj, (k, v) => (allKeys.push(k), v));
  allKeys.sort();
  return JSON.stringify(obj, allKeys);
}
function b64uEncode(bytes) {
  const bin = String.fromCharCode(...bytes);
  const b64 = btoa(bin);
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function b64uDecode(s) {
  const pad = s.length % 4 ? "=".repeat(4 - (s.length % 4)) : "";
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

// Keys (ECDSA P-256)
async function loadOrCreateKeypair() {
  const saved = readJSON(K.keys, null);
  if (saved?.privateJwk && saved?.publicJwk) {
    const privateKey = await crypto.subtle.importKey("jwk", saved.privateJwk, { name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]);
    const publicKey = await crypto.subtle.importKey("jwk", saved.publicJwk, { name: "ECDSA", namedCurve: "P-256" }, true, ["verify"]);
    return { privateKey, publicKey };
  }

  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const privateJwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
  const publicJwk = await crypto.subtle.exportKey("jwk", kp.publicKey);
  writeJSON(K.keys, { privateJwk, publicJwk });
  return { privateKey: kp.privateKey, publicKey: kp.publicKey };
}
async function signText(text) {
  const { privateKey } = await loadOrCreateKeypair();
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, privateKey, utf8(text));
  return b64uEncode(new Uint8Array(sig));
}
async function verifyText(text, sigB64u, publicJwk) {
  const publicKey = await crypto.subtle.importKey("jwk", publicJwk, { name: "ECDSA", namedCurve: "P-256" }, true, ["verify"]);
  return crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, publicKey, b64uDecode(sigB64u), utf8(text));
}

// ---------------- Hash-chain head (sender side) ----------------
function getSenderLastHash() {
  return readJSON(K.senderChain, { lastHash: "GENESIS" })?.lastHash || "GENESIS";
}
function setSenderLastHash(h) {
  writeJSON(K.senderChain, { lastHash: String(h || "GENESIS") });
}
export function getSenderChainHead() {
  return getSenderLastHash();
}

// ---------------- Create payload (generic) ----------------
export async function createOfflinePayload(channelLabel = "QR") {
  const d = getDraft();
  const sender = getIdentity("sender").name || "Sender";

  if (!d.receiverLabel || !Number(d.amount)) throw new Error("Missing receiver label or amount.");

  const spendToken = uuid();
  const txId = uuid();
  const createdAt = nowISO();
  const prevHash = getSenderLastHash();

  const tx = {
    version: 1,
    channel: channelLabel,
    txId,
    spendToken,
    createdAt,
    currency: "LKR",
    amount: Number(d.amount),
    sender,
    receiverLabel: d.receiverLabel,
    note: d.note || "",
    prevHash,
  };

  const txCanonical = stableStringify(tx);
  const hash = await sha256Hex(txCanonical);

  const { publicKey } = await loadOrCreateKeypair();
  const publicJwk = await crypto.subtle.exportKey("jwk", publicKey);
  const signature = await signText(hash);

  const payload = { tx, hash, signature, publicJwk };

  // advance sender chain head
  setSenderLastHash(hash);

  // record outgoing
  addHistory({
    direction: "OUT",
    status: "PENDING_DELIVERY",
    channel: channelLabel,
    createdAt,
    ...tx,
    hash,
  });

  return JSON.stringify(payload);
}

// Convenience alias (so your QR pages look explicit)
export async function createOfflineQrPayload() {
  return createOfflinePayload("QR");
}
export async function createOfflineWifiPayload() {
  return createOfflinePayload("WiFi");
}
export async function createOfflineBtPayload() {
  return createOfflinePayload("Bluetooth");
}

// ---------------- Verify incoming payload ----------------
export async function verifyIncomingPayload(payloadJson) {
  let payload;
  try {
    payload = JSON.parse(payloadJson);
  } catch {
    throw new Error("Invalid payload JSON.");
  }

  const { tx, hash, signature, publicJwk } = payload || {};
  if (!tx || !hash || !signature || !publicJwk) throw new Error("Payload missing required fields.");

  const computed = await sha256Hex(stableStringify(tx));
  if (computed !== hash) throw new Error("Hash mismatch (payload tampered).");

  const ok = await verifyText(hash, signature, publicJwk);
  if (!ok) throw new Error("Invalid signature.");

  return { ...tx, hash, signature, publicJwk };
}

// ---------------- Accept / Reject incoming ----------------
export function acceptIncoming(tx) {
  if (!tx?.spendToken) throw new Error("Missing spendToken.");

  if (hasSpentToken(tx.spendToken)) {
    addHistory({
      direction: "IN",
      status: "DOUBLE_SPEND_LOCAL",
      channel: tx.channel,
      createdAt: nowISO(),
      ...tx,
    });
    throw new Error("Double spend detected (token already used on this device).");
  }

  addSpentToken(tx.spendToken);

  addHistory({
    direction: "IN",
    status: "PENDING_SYNC",
    channel: tx.channel,
    createdAt: nowISO(),
    ...tx,
  });

  return true;
}

export function rejectIncoming(tx) {
  addHistory({
    direction: "IN",
    status: "REJECTED",
    channel: tx.channel,
    createdAt: nowISO(),
    ...tx,
  });
  return true;
}

// For compatibility / convenience: "receiver ledger" = accepted incoming records
export function getReceiverLedger() {
  return getHistory().filter((h) => h.direction === "IN");
}

// ---------------- Mock sync ----------------
export function syncNowMock() {
  const hist = readJSON(K.history, []);
  let confirmed = 0;
  let doubleSpent = 0;

  const updated = hist.map((h) => {
    if (h.status !== "PENDING_SYNC") return h;
    const token = h.spendToken;

    if (!token) return { ...h, status: "FAILED_SYNC" };

    if (serverHasToken(token)) {
      doubleSpent++;
      return { ...h, status: "DOUBLE_SPEND" };
    }

    serverAddToken(token);
    confirmed++;
    return { ...h, status: "CONFIRMED" };
  });

  writeJSON(K.history, updated);
  return { confirmed, doubleSpent };
}
