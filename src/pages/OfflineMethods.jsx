import React from "react";
import { useNavigate } from "react-router-dom";
import { GlassCard } from "../components/Glass.jsx";

function MethodRow({ icon, title, right, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-3xl border border-trusti-stroke2 bg-white/6 p-4 text-left shadow-inset transition hover:bg-white/10"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-trusti-accent font-extrabold text-black/80">
            {icon}
          </div>
          <div>
            <div className="text-base font-extrabold text-trusti-text">{title}</div>
          </div>
        </div>
        <div className="text-xs font-bold text-trusti-muted">{right}</div>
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
          Choose a method to record a secure offline payment.
        </div>

        <div className="mt-5 grid gap-3">
          <MethodRow
            icon="QR"
            title="QR payment"
            right="Tap to continue"
            onClick={() => nav("/offline/details?method=qr")}
          />
          <MethodRow
            icon="Wi"
            title="Wi-Fi Direct"
            right="Tap to continue"
            onClick={() => nav("/offline/details?method=wifi")}
          />
          <MethodRow
            icon="Bt"
            title="Bluetooth"
            right="Tap to continue"
            onClick={() => nav("/offline/details?method=bt")}
          />
        </div>
      </GlassCard>
    </div>
  );
}
