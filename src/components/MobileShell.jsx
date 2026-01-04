import React from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { getIdentity, getRole, setRole, getConnectivity, setConnectivity } from "../lib/store.js";

function Tab({ to, label, icon }) {
  const cls = ({ isActive }) =>
    [
      "flex-1 rounded-2xl px-4 py-3 text-sm font-semibold transition",
      "border border-trusti-stroke shadow-inset",
      isActive
        ? "bg-white/5 text-trusti-text ring-1 ring-trusti-mint/40"
        : "bg-white/0 text-trusti-muted hover:bg-white/5",
    ].join(" ");

  return (
    <NavLink to={to} className={cls}>
      <div className="flex items-center justify-center gap-2">
        <span className="text-base">{icon}</span>
        <span>{label}</span>
      </div>
    </NavLink>
  );
}

function getTitle(path) {
  if (path.startsWith("/offline/ledger")) return "Ledger";
  if (path.startsWith("/offline/history")) return "History";
  if (path.startsWith("/offline/qr/receive")) return "Receive";
  if (path.startsWith("/offline/qr/generate")) return "QR payment";
  if (path.startsWith("/offline/details")) return "Payment details";
  if (path.startsWith("/offline/wifi/send")) return "Wi-Fi Direct";
  if (path.startsWith("/offline/wifi/receive")) return "Wi-Fi Receive";
  if (path.startsWith("/offline/bluetooth/send")) return "Bluetooth";
  if (path.startsWith("/offline/bluetooth/receive")) return "BT Receive";

  return "Offline payment";
}

export default function MobileShell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const role = getRole();
  const identity = getIdentity(role);
  const conn = getConnectivity();

  const title = getTitle(pathname);
  const showBack = pathname !== "/offline/methods";

  return (
    <div className="min-h-screen bg-trusti-hero text-trusti-text">
      <div className="mx-auto min-h-screen w-full max-w-[430px] px-4 pb-28 pt-5">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-trusti-accent shadow-glow">
              <span className="text-sm font-extrabold text-black/80">T</span>
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold">TrustiPay</div>
              <div className="text-xs text-trusti-muted">Offline secure payments</div>
            </div>
          </div>

          <div className="text-sm font-extrabold tracking-wide">{title}</div>

          {/* Role + Online toggle */}
          <div className="flex items-center gap-2 rounded-2xl border border-trusti-stroke bg-white/5 px-3 py-2 shadow-inset">
            <button
              onClick={() => setRole(role === "sender" ? "receiver" : "sender")}
              className="rounded-xl border border-trusti-stroke bg-white/5 px-3 py-1 text-[11px] font-extrabold text-trusti-text hover:bg-white/10 transition"
              title="Switch view"
            >
              {role === "sender" ? "Sender" : "Receiver"}
            </button>

            <button
              onClick={() => setConnectivity({ online: !conn.online })}
              className={[
                "rounded-xl border px-3 py-1 text-[11px] font-extrabold transition",
                conn.online
                  ? "border-trusti-stroke2 bg-white/10 text-trusti-mint"
                  : "border-trusti-stroke bg-white/5 text-trusti-muted hover:bg-white/10",
              ].join(" ")}
              title="Toggle connectivity"
            >
              {conn.online ? "Online" : "Offline"}
            </button>

            <div className="grid h-8 w-8 place-items-center rounded-full bg-trusti-accent">
              <span className="text-xs font-extrabold text-black/80">
                {identity.name.slice(0, 1).toUpperCase()}
              </span>
            </div>
          </div>
        </header>

        {showBack ? (
          <div className="mt-3">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 rounded-2xl border border-trusti-stroke bg-white/5 px-4 py-2 text-sm font-semibold text-trusti-text shadow-inset hover:bg-white/10"
            >
              ← Back
            </button>
          </div>
        ) : null}

        <main className="mt-4">
          <Outlet />
        </main>
      </div>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40">
        <div className="mx-auto w-full max-w-[430px] px-4 pb-5">
          <div className="rounded-3xl border border-trusti-stroke bg-white/5 p-3 shadow-glow backdrop-blur">
            <div className="flex gap-3">
              <Tab to="/offline/methods" label="Methods" icon="⌁" />
              <Tab to="/offline/history" label="History" icon="⏱" />
              <Tab to="/offline/ledger" label="Ledger" icon="⛓" />
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
}
