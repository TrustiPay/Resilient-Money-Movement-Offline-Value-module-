import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { GlassCard } from "../components/Glass.jsx";
import { getDraft, setDraft, getIdentity, setIdentity } from "../lib/store.js";

function Chip({ label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="rounded-2xl border border-trusti-stroke bg-white/5 px-4 py-2 text-sm font-semibold text-trusti-text shadow-inset hover:bg-white/10 transition"
    >
      {label}
    </button>
  );
}

export default function PaymentDetails() {
  const nav = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const method = params.get("method") || "qr";

  const initial = getDraft();
  const [receiverLabel, setReceiverLabel] = useState(initial.receiverLabel || "");
  const [amount, setAmount] = useState(String(initial.amount || ""));
  const [note, setNote] = useState(initial.note || "");

  const senderName = getIdentity("sender").name;
  const [sender, setSender] = useState(senderName);

  function saveAndContinue() {
    const amt = parseInt(String(amount), 10);
    setIdentity("sender", sender.trim() || "Sender");
    setDraft({
      receiverLabel: receiverLabel.trim(),
      amount: amt,
      note: note.trim(),
    });

    if (method === "wifi") nav("/offline/wifi/send");
    else if (method === "bt") nav("/offline/bluetooth/send");
    else nav("/offline/qr/generate");
  }

  const ok = receiverLabel.trim() && Number(amount) > 0;

  return (
    <div className="grid gap-4">
      <GlassCard className="bg-white/6">
        <div className="text-base font-extrabold">Payment details</div>
        <div className="mt-1 text-sm text-trusti-muted">
          Enter payment info before generating the offline payload.
        </div>

        <div className="mt-4 grid gap-4">
          <div>
            <div className="text-sm font-bold">Sender name</div>
            <input
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              className="mt-2 w-full rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-4 text-sm text-trusti-text outline-none shadow-inset placeholder:text-white/30 focus:ring-2 focus:ring-trusti-mint/30"
            />
          </div>

          <div>
            <div className="text-sm font-bold">Send to</div>
            <input
              value={receiverLabel}
              onChange={(e) => setReceiverLabel(e.target.value)}
              placeholder="Type contact label (e.g., Kevin at work)"
              className="mt-2 w-full rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-4 text-sm text-trusti-text outline-none shadow-inset placeholder:text-white/30 focus:ring-2 focus:ring-trusti-mint/30"
            />
            <div className="mt-2 text-xs text-trusti-faint">
              Use a label that the receiver can recognize.
            </div>
          </div>

          <div>
            <div className="text-sm font-bold">Amount</div>
            <div className="mt-2 flex items-center gap-3 rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-4 shadow-inset">
              <div className="text-sm font-bold text-trusti-muted">LKR</div>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-transparent text-lg font-extrabold text-trusti-text outline-none placeholder:text-white/25"
              />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <Chip label="LKR 500.00" onClick={() => setAmount("500")} />
              <Chip label="LKR 1,000.00" onClick={() => setAmount("1000")} />
              <Chip label="LKR 2,000.00" onClick={() => setAmount("2000")} />
              <Chip label="LKR 5,000.00" onClick={() => setAmount("5000")} />
            </div>
          </div>

          <div>
            <div className="text-sm font-bold">Note</div>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note (optional)"
              className="mt-2 w-full rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-4 text-sm text-trusti-text outline-none shadow-inset placeholder:text-white/30 focus:ring-2 focus:ring-trusti-mint/30"
            />
          </div>

          <button
            disabled={!ok}
            onClick={saveAndContinue}
            className="rounded-3xl bg-trusti-accent px-4 py-4 text-sm font-extrabold text-black/80 shadow-soft hover:brightness-105 transition disabled:opacity-40"
          >
            Continue
          </button>
        </div>
      </GlassCard>
    </div>
  );
}
