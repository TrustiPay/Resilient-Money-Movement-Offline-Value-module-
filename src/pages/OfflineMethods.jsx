import React from "react";
import { GlassCard } from "../components/Glass.jsx";
import { useNavigate } from "react-router-dom";

function MethodCard({ title, subtitle, right, onClick, disabled }) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      className={[
        "w-full text-left rounded-3xl border border-trusti-stroke px-4 py-4 shadow-inset transition",
        disabled ? "bg-white/5 opacity-60 cursor-not-allowed" : "bg-white/5 hover:bg-white/10",
      ].join(" ")}
    >
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 font-black">
          {title[0]}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-extrabold">{title}</div>
          <div className="text-xs text-trusti-muted">{subtitle}</div>
        </div>
        <div className="ml-auto text-xs text-trusti-muted">{right}</div>
      </div>
    </button>
  );
}

export default function OfflineMethods() {
  const nav = useNavigate();

  return (
    <div className="grid gap-4">
      <GlassCard>
        <div className="text-base font-extrabold">Offline payment methods</div>
        <div className="mt-1 text-sm text-trusti-muted">
          Choose a nearby method to record a payment without connectivity.
        </div>

        <div className="mt-4 grid gap-3">
          <MethodCard
            title="QR payment"
            subtitle="Scan or share signed payload"
            right="Tap to open"
            onClick={() => nav("/qr/send")}
          />
          <MethodCard
            title="Wi-Fi Direct"
            subtitle="Nearby transfer (mock)"
            right="Tap to open"
            onClick={() => nav("/wifi/send")}
          />
          <MethodCard
            title="Bluetooth"
            subtitle="Nearby transfer (mock)"
            right="Tap to open"
            onClick={() => nav("/bt/send")}
          />
        </div>

        <div className="mt-4 rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-3 text-xs text-trusti-muted shadow-inset">
          Tip: Use <span className="text-trusti-text font-bold">SENDER</span> to create payload, then switch to{" "}
          <span className="text-trusti-text font-bold">RECEIVER</span> to verify/accept.
        </div>
      </GlassCard>

      <GlassCard className="p-4">
        <div className="text-sm font-extrabold">Receiver shortcuts</div>
        <div className="mt-3 grid gap-2">
          <button
            onClick={() => nav("/qr/receive")}
            className="rounded-3xl bg-trusti-accent px-4 py-3 text-sm font-extrabold text-black/80 shadow-soft hover:brightness-105 transition"
          >
            Receive via QR
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => nav("/wifi/receive")}
              className="rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-3 text-sm font-extrabold text-trusti-text shadow-inset hover:bg-white/10 transition"
            >
              Receive (Wi-Fi)
            </button>
            <button
              onClick={() => nav("/bt/receive")}
              className="rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-3 text-sm font-extrabold text-trusti-text shadow-inset hover:bg-white/10 transition"
            >
              Receive (BT)
            </button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
