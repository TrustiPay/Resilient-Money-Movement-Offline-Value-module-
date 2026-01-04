// src/lib/store.js
// Offline store + mock crypto + hash-chain + double-spend prevention + mock sync

// -------------------- Storage keys --------------------
const K = {
  draft: "trustipay_draft_v1",
  inbox: "trustipay_inbox_v1",
  history: "trustipay_history_v1",

  senderLedger: "trustipay_sender_ledger_v1",
  receiverLedger: "trustipay_receiver_ledger_v1",

  spentTokens: "trustipay_spent_tokens_v1",
  senderChain: "trustipay_sender_chain_v1",
  keys: "trustipay_keys_v1",
  serverLedgerTokens: "trustipay_server_ledger_tokens_v1",

  connectivity: "trustipay_connectivity_v1",
  role: "trustipay_role_v1",
};

// -------------------- Small helpers --------------------
function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
function nowISO() {
  return new Date().toISOString();
}
function ensure(key, fallbackValue) {
  if (localStorage.getItem(key) == null) {
    writeJSON(key, fallbackValue);
  }
}
function uuid() {
  if (crypto?.randomUUID) return crypto.randomUUID();
  const a = crypto.getRandomValues(new Uint8Array(16));
  a[6] = (a[6] & 0x0f) | 0x40;
  a[8] = (a[8] & 0x3f) | 0x80;
  const hex = [...a].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
function utf8(s) {
  return new TextEncoder().encode(s);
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

// -------------------- Init (required by main.jsx) --------------------
export function initIfNeeded() {
  // basic app defaults
  ensure(K.role, { role: "sender", updatedAt: nowISO() });
  ensure(K.connectivity, { online: false, updatedAt: nowISO() });

  ensure(K.draft, { receiverLabel: "", amount: 0, note: "" });
  ensure(K.inbox, []);
  ensure(K.history, []);

  ensure(K.senderLedger, []);
  ensure(K.receiverLedger, []);

  ensure(K.spentTokens, []);
  ensure(K.senderChain, { lastHash: "GENESIS" });
  ensure(K.serverLedgerTokens, []);

  // identities default
  ensure("trustipay_identity_sender_v1", { name: "Sender" });
  ensure("trustipay_identity_receiver_v1", { name: "Receiver" });

  return true;
}

// -------------------- Connectivity --------------------
export function getConnectivity() {
  return readJSON(K.connectivity, { online: false });
}
export function setConnectivity(online) {
  writeJSON(K.connectivity, { online: !!online, updatedAt: nowISO() });
}

// -------------------- Role --------------------
export function getRole() {
  const v = readJSON(K.role, { role: "sender" });
  return v?.role === "receiver" ? "receiver" : "sender";
}
export function setRole(role) {
  const r = role === "receiver" ? "receiver" : "sender";
  writeJSON(K.role, { role: r, updatedAt: nowISO() });
}

// -------------------- Identity --------------------
export function getIdentity(role = "sender") {
  const base = role === "receiver" ? "Receiver" : "Sender";
  const idKey = `trustipay_identity_${role}_v1`;
  const saved = readJSON(idKey, null);
  if (saved?.name) return saved;
  return { name: base };
}
export function setIdentity(role = "sender", name = "Sender") {
  const idKey = `trustipay_identity_${role}_v1`;
  writeJSON(idKey, { name: name || (role === "receiver" ? "Receiver" : "Sender") });
}

// -------------------- Draft --------------------
export function getDraft() {
  return readJSON(K.draft, { receiverLabel: "", amount: 0, note: "" });
}
export function setDraft(d) {
  const cur = getDraft();
  writeJSON(K.draft, { ...cur, ...d });
}

// -------------------- Inbox --------------------
export function pushInbox(payloadJson) {
  const inbox = readJSON(K.inbox, []);
  inbox.unshift({ id: uuid(), createdAt: nowISO(), payloadJson });
  writeJSON(K.inbox, inbox);
}
export function popInbox() {
  const inbox = readJSON(K.inbox, []);
  const item = inbox.shift();
  writeJSON(K.inbox, inbox);
  return item || null;
}

// -------------------- History --------------------
export function getHistory() {
  return readJSON(K.history, []);
}
function addHistory(entry) {
  const hist = readJSON(K.history, []);
  hist.unshift(entry);
  writeJSON(K.history, hist);
}

// -------------------- Ledgers --------------------
export function getSenderLedger() {
  return readJSON(K.senderLedger, []);
}
export function getReceiverLedger() {
  return readJSON(K.receiverLedger, []);
}
function addSenderLedger(entry) {
  const led = readJSON(K.senderLedger, []);
  led.unshift(entry);
  writeJSON(K.senderLedger, led);
}
function addReceiverLedger(entry) {
  const led = readJSON(K.receiverLedger, []);
  led.unshift(entry);
  writeJSON(K.receiverLedger, led);
}
function updateReceiverLedgerStatuses(updaterFn) {
  const led = readJSON(K.receiverLedger, []);
  writeJSON(K.receiverLedger, led.map(updaterFn));
}

// -------------------- Spent token set --------------------
function getSpentTokenSet() {
  const arr = readJSON(K.spentTokens, []);
  return new Set(arr);
}
function addSpentToken(token) {
  const s = getSpentTokenSet();
  s.add(token);
  writeJSON(K.spentTokens, [...s]);
}
function hasSpentToken(token) {
  return getSpentTokenSet().has(token);
}

// -------------------- Mock server ledger token set --------------------
function getServerLedgerSet() {
  const arr = readJSON(K.serverLedgerTokens, []);
  return new Set(arr);
}
function serverHasToken(token) {
  return getServerLedgerSet().has(token);
}
function serverAddToken(token) {
  const s = getServerLedgerSet();
  s.add(token);
  writeJSON(K.serverLedgerTokens, [...s]);
}

// -------------------- Keys + signatures --------------------
async function loadOrCreateKeypair() {
  const saved = readJSON(K.keys, null);
  if (saved?.privateJwk && saved?.publicJwk) {
    const privateKey = await crypto.subtle.importKey(
      "jwk",
      saved.privateJwk,
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign"]
    );
    const publicKey = await crypto.subtle.importKey(
      "jwk",
      saved.publicJwk,
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["verify"]
    );
    return { privateKey, publicKey };
  }

  const kp = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["sign", "verify"]
  );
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
  const publicKey = await crypto.subtle.importKey(
    "jwk",
    publicJwk,
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["verify"]
  );
  return crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    publicKey,
    b64uDecode(sigB64u),
    utf8(text)
  );
}

// -------------------- Hash-chain state --------------------
function getSenderLastHash() {
  return readJSON(K.senderChain, { lastHash: "GENESIS" }).lastHash || "GENESIS";
}
function setSenderLastHash(h) {
  writeJSON(K.senderChain, { lastHash: h });
}

// -------------------- Payload creation --------------------
export async function createOfflineQrPayload(channelLabel = "QR") {
  const d = getDraft();
  const sender = getIdentity("sender").name || "Sender";

  if (!d.receiverLabel || !Number(d.amount)) {
    throw new Error("Missing receiver label or amount.");
  }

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

  setSenderLastHash(hash);

  const outEntry = {
    direction: "OUT",
    status: "PENDING_DELIVERY",
    channel: channelLabel,
    createdAt,
    ...tx,
    hash,
  };

  addHistory(outEntry);
  addSenderLedger(outEntry);

  return JSON.stringify(payload);
}

// -------------------- Verify incoming payload --------------------
export async function verifyIncomingPayload(payloadJson) {
  let payload;
  try {
    payload = JSON.parse(payloadJson);
  } catch {
    throw new Error("Invalid payload JSON.");
  }

  const { tx, hash, signature, publicJwk } = payload || {};
  if (!tx || !hash || !signature || !publicJwk) {
    throw new Error("Payload missing required fields.");
  }

  const txCanonical = stableStringify(tx);
  const computed = await sha256Hex(txCanonical);
  if (computed !== hash) throw new Error("Hash mismatch (payload tampered).");

  const ok = await verifyText(hash, signature, publicJwk);
  if (!ok) throw new Error("Invalid signature.");

  return { ...tx, hash, signature, publicJwk };
}

// -------------------- Accept/Reject incoming --------------------
export function acceptIncoming(tx) {
  if (!tx?.spendToken) throw new Error("Missing spendToken.");

  if (hasSpentToken(tx.spendToken)) {
    const entry = {
      direction: "IN",
      status: "DOUBLE_SPEND_LOCAL",
      channel: tx.channel,
      createdAt: nowISO(),
      ...tx,
    };
    addHistory(entry);
    addReceiverLedger(entry);
    throw new Error("Double spend detected (token already used on this device).");
  }

  addSpentToken(tx.spendToken);

  const entry = {
    direction: "IN",
    status: "PENDING_SYNC",
    channel: tx.channel,
    createdAt: nowISO(),
    ...tx,
  };

  addHistory(entry);
  addReceiverLedger(entry);

  return true;
}

export function rejectIncoming(tx) {
  const entry = {
    direction: "IN",
    status: "REJECTED",
    channel: tx.channel,
    createdAt: nowISO(),
    ...tx,
  };
  addHistory(entry);
  addReceiverLedger(entry);
  return true;
}

// -------------------- Mock sync --------------------
export function syncNowMock() {
  const hist = readJSON(K.history, []);
  let confirmed = 0;
  let doubleSpent = 0;

  function decide(item) {
    if (item.status !== "PENDING_SYNC") return item;

    const token = item.spendToken;
    if (!token) return { ...item, status: "FAILED_SYNC" };

    if (serverHasToken(token)) {
      doubleSpent++;
      return { ...item, status: "DOUBLE_SPEND" };
    }

    serverAddToken(token);
    confirmed++;
    return { ...item, status: "CONFIRMED" };
  }

  writeJSON(K.history, hist.map(decide));
  updateReceiverLedgerStatuses(decide);

  return { confirmed, doubleSpent };
}
