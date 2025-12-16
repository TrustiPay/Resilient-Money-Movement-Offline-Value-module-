import React, { useState } from "react";
import { GlassCard } from "../components/Glass.jsx";
import {
  popInbox,
  verifyIncomingPayload,
  acceptIncoming,
  rejectIncoming,
} from "../lib/store.js";
import { initials, money, shortHash } from "../lib/util.js";

export default function QrReceive() {
  const [payload, setPayload] = useState("");
  const [parsed, setParsed] = useState(null);
  const [msg, setMsg] = useState("");

  function pullIncoming() {
    const item = popInbox();
    if (!item) {
      setMsg("No incoming payload.");
      return;
    }
    setPayload(item.payloadJson);
    setParsed(null);
    setMsg("Payload loaded.");
  }

  async function verify() {
    setMsg("");
    try {
      const tx = await verifyIncomingPayload(payload);
      setParsed(tx);
      setMsg("Verified: hash + signature OK.");
    } catch (e) {
      setParsed(null);
      setMsg(String(e.message ?? e));
    }
  }

  function accept() {
    if (!parsed) return;
    try {
      // ✅ acceptIncoming can throw for double-spend now
      acceptIncoming(parsed);
      setMsg("Accepted and recorded (pending sync).");
      setParsed(null);
      setPayload("");
    } catch (e) {
      setMsg(String(e.message ?? e));
    }
  }

  function reject() {
    if (!parsed) return;
    rejectIncoming(parsed);
    setMsg("Rejected and recorded.");
    setParsed(null);
    setPayload("");
  }

  return (
    <div className="grid gap-4">
      <GlassCard>
        <div className="text-base font-extrabold">Receive via QR</div>
        <div className="mt-1 text-sm text-trusti-muted">
          Pull incoming (mock scan) or paste payload JSON.
        </div>

        <div className="mt-4 flex gap-2">
          <button
            onClick={pullIncoming}
            className="flex-1 rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-3 text-sm font-bold text-trusti-text shadow-inset hover:bg-white/10 transition"
          >
            Pull Incoming
          </button>
          <button
            onClick={verify}
            className="flex-1 rounded-3xl bg-trusti-accent px-4 py-3 text-sm font-extrabold text-black/80 shadow-soft hover:brightness-105 transition"
          >
            Verify
          </button>
        </div>

        <textarea
          className="mt-3 w-full rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-4 text-xs text-trusti-text outline-none shadow-inset placeholder:text-white/25"
          rows={9}
          value={payload}
          onChange={(e) => setPayload(e.target.value)}
          placeholder="Paste payload JSON here…"
        />

        {msg ? (
          <div className="mt-3 rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-3 text-sm text-trusti-text shadow-inset">
            {msg}
          </div>
        ) : null}

        {parsed ? (
          <div className="mt-4 rounded-3xl border border-trusti-stroke bg-white/5 p-4 shadow-inset">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 font-extrabold">
                {initials(parsed.sender)}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-extrabold">{parsed.sender}</div>
                <div className="text-xs text-trusti-muted">
                  {parsed.note ? parsed.note : "No note"}
                </div>
              </div>
              <div className="ml-auto text-right">
                <div className="text-sm font-extrabold text-trusti-mint">
                  + {parsed.currency} {money(parsed.amount)}
                </div>
                <div className="text-[10px] text-trusti-muted">QR</div>
              </div>
            </div>

            <div className="mt-3 grid gap-1 text-[11px] text-trusti-muted">
              {/* ✅ helpful for double-spend demo */}
              <div>
                <span className="text-trusti-faint">SpendToken:</span>{" "}
                {parsed.spendToken}
              </div>
              <div>
                <span className="text-trusti-faint">TxId:</span> {parsed.txId}
              </div>
              <div>
                <span className="text-trusti-faint">PrevHash:</span>{" "}
                {shortHash(parsed.prevHash)}
              </div>
              <div>
                <span className="text-trusti-faint">Hash:</span> {shortHash(parsed.hash)}
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={accept}
                className="flex-1 rounded-3xl bg-trusti-accent px-4 py-3 text-sm font-extrabold text-black/80 shadow-soft hover:brightness-105 transition"
              >
                Accept
              </button>
              <button
                onClick={reject}
                className="flex-1 rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-3 text-sm font-extrabold text-trusti-text shadow-inset hover:bg-white/10 transition"
              >
                Reject
              </button>
            </div>
          </div>
        ) : null}
      </GlassCard>
    </div>
  );
}
