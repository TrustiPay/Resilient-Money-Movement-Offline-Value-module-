import React, { useState } from "react";
import { GlassCard } from "../components/Glass.jsx";
import { createOfflineQrPayload, pushInbox, getDraft } from "../lib/store.js";
import { initials, money } from "../lib/util.js";

const MOCK_DEVICES = [
  { id: "dev-1", name: "Kevin’s Phone" },
  { id: "dev-2", name: "Asha’s Phone" },
  { id: "dev-3", name: "Store POS Terminal" },
];

export default function WifiSend() {
  const d = getDraft();

  const [discovering, setDiscovering] = useState(false);
  const [selected, setSelected] = useState(null);
  const [connected, setConnected] = useState(false);

  const [payloadJson, setPayloadJson] = useState("");
  const [msg, setMsg] = useState("");

  async function preparePayload() {
    setMsg("");
    try {
      // ✅ Use the function that actually exists in your store
      const json = await createOfflineQrPayload("Wi-Fi");
      setPayloadJson(json);
      setMsg("Payload prepared (hash-chain + signature).");
    } catch (e) {
      setMsg(String(e.message ?? e));
    }
  }

  function startDiscovery() {
    setDiscovering(true);
    setSelected(null);
    setConnected(false);
    setMsg("Searching nearby devices (mock Wi-Fi Direct)...");
    setTimeout(() => setMsg("Devices found. Select one to connect."), 700);
  }

  function connectDevice(dev) {
    setSelected(dev);
    setConnected(false);
    setMsg(`Connecting to ${dev.name}...`);
    setTimeout(() => {
      setConnected(true);
      setMsg(`Connected to ${dev.name}. Ready to send.`);
    }, 700);
  }

  function send() {
    if (!payloadJson) return setMsg("Prepare payload first.");
    if (!connected || !selected) return setMsg("Connect to a device first.");
    pushInbox(payloadJson);
    setMsg(`Sent to ${selected.name} over Wi-Fi Direct (mock).`);
  }

  return (
    <div className="grid gap-4">
      <GlassCard>
        <div className="text-base font-extrabold">Wi-Fi Direct</div>
        <div className="mt-1 text-sm text-trusti-muted">
          Nearby transfer using local connection (mock transport).
        </div>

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
              <div className="text-[10px] text-trusti-muted">Offline • Wi-Fi</div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-2">
          <button
            onClick={preparePayload}
            className="w-full rounded-3xl bg-trusti-accent px-4 py-4 text-sm font-extrabold text-black/80 shadow-soft hover:brightness-105 transition"
          >
            Prepare Payload
          </button>

          <button
            onClick={startDiscovery}
            className="w-full rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-4 text-sm font-extrabold text-trusti-text shadow-inset hover:bg-white/10 transition"
          >
            Start Discovery
          </button>
        </div>

        {discovering ? (
          <div className="mt-4 grid gap-2">
            <div className="text-sm font-bold text-trusti-text">Nearby devices</div>
            {MOCK_DEVICES.map((dev) => (
              <button
                key={dev.id}
                onClick={() => connectDevice(dev)}
                className={[
                  "rounded-3xl border px-4 py-4 text-left shadow-inset transition",
                  selected?.id === dev.id
                    ? "border-trusti-stroke2 bg-white/10 ring-1 ring-trusti-mint/30"
                    : "border-trusti-stroke bg-white/5 hover:bg-white/10",
                ].join(" ")}
              >
                <div className="text-sm font-extrabold">{dev.name}</div>
                <div className="text-xs text-trusti-muted">Tap to connect</div>
              </button>
            ))}
          </div>
        ) : null}

        <div className="mt-4 flex gap-2">
          <button
            onClick={send}
            className="flex-1 rounded-3xl bg-trusti-accent px-4 py-3 text-sm font-extrabold text-black/80 shadow-soft hover:brightness-105 transition"
          >
            Send
          </button>
          <a
            href="/offline/wifi/receive"
            className="flex-1 rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-3 text-center text-sm font-extrabold text-trusti-text shadow-inset hover:bg-white/10 transition"
          >
            Open Receiver
          </a>
        </div>

        {msg ? (
          <div className="mt-3 rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-3 text-sm shadow-inset">
            {msg}
          </div>
        ) : null}
      </GlassCard>
    </div>
  );
}
