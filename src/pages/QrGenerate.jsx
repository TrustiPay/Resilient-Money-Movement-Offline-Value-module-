import React, { useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { useNavigate } from "react-router-dom";
import { GlassCard } from "../components/Glass.jsx";
import { createOfflineQrPayload, pushInbox, getDraft } from "../lib/store.js";
import { money, initials } from "../lib/util.js";

export default function QrGenerate() {
  const nav = useNavigate();
  const d = getDraft();
  const [payloadJson, setPayloadJson] = useState("");
  const [info, setInfo] = useState("");

  async function generate() {
    setInfo("");
    try {
      const json = await createOfflineQrPayload();
      setPayloadJson(json);
      setInfo("QR payload created.");
    } catch (e) {
      setInfo(String(e.message ?? e));
    }
  }

  function copy() {
    if (!payloadJson) return;
    navigator.clipboard.writeText(payloadJson).catch(() => {});
    setInfo("Copied payload.");
  }

  function deliverToReceiver() {
    if (!payloadJson) return;
    pushInbox(payloadJson);
    setInfo("Delivered to receiver inbox (mock).");
  }

  return (
    <div className="grid gap-4">
      <GlassCard>
        <div className="text-base font-extrabold">QR payment</div>
        <div className="mt-1 text-sm text-trusti-muted">Generate a signed payload and show it as a QR.</div>

        <div className="mt-5 rounded-3xl border border-trusti-stroke bg-white/5 p-4 shadow-inset">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 font-extrabold">
              {initials(d.receiverLabel)}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold">{d.receiverLabel}</div>
              <div className="text-xs text-trusti-muted">{d.note ? d.note : "No note"}</div>
            </div>
            <div className="ml-auto text-right">
              <div className="text-sm font-extrabold text-trusti-text">- LKR {money(d.amount)}</div>
              <div className="text-[10px] text-trusti-muted">Offline • QR</div>
            </div>
          </div>
        </div>

        <button
          onClick={generate}
          className="mt-4 w-full rounded-3xl bg-trusti-accent px-4 py-4 text-sm font-extrabold text-black/80 shadow-soft hover:brightness-105 transition"
        >
          Generate QR
        </button>

        {info ? (
          <div className="mt-3 rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-3 text-sm text-trusti-text shadow-inset">
            {info}
          </div>
        ) : null}

        {payloadJson ? (
          <div className="mt-4 grid gap-3">
            <div className="grid place-items-center rounded-3xl border border-trusti-stroke bg-white/5 p-5 shadow-inset">
              <QRCodeCanvas value={payloadJson} size={240} />
              <div className="mt-3 text-xs text-trusti-muted">Receiver scans this QR</div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={copy}
                className="flex-1 rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-3 text-sm font-bold text-trusti-text shadow-inset hover:bg-white/10 transition"
              >
                Copy payload
              </button>
              <button
                onClick={deliverToReceiver}
                className="flex-1 rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-3 text-sm font-bold text-trusti-text shadow-inset hover:bg-white/10 transition"
              >
                Send to receiver
              </button>
            </div>

            <button
              onClick={() => nav("/offline/qr/receive")}
              className="w-full rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-3 text-sm font-extrabold text-trusti-text shadow-inset hover:bg-white/10 transition"
            >
              Open Receiver Screen
            </button>

            <textarea
              readOnly
              value={payloadJson}
              className="w-full rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-4 text-xs text-trusti-text outline-none shadow-inset"
              rows={8}
            />
          </div>
        ) : null}
      </GlassCard>
    </div>
  );
}
