import React, { useMemo, useState } from "react";
import { GlassCard } from "../components/Glass.jsx";
import { getHistory, syncNowMock } from "../lib/store.js";
import { money, initials, shortHash } from "../lib/util.js";

function Badge({ children, tone = "muted" }) {
  const cls =
    tone === "good"
      ? "text-trusti-mint"
      : tone === "bad"
      ? "text-trusti-bad"
      : tone === "warn"
      ? "text-trusti-warn"
      : "text-trusti-muted";
  return <span className={`text-[11px] font-extrabold ${cls}`}>{children}</span>;
}

export default function OfflineHistory() {
  const [tab, setTab] = useState("all");
  const [tick, setTick] = useState(0);
  const hist = useMemo(() => getHistory(), [tick]);

  const filtered = useMemo(() => {
    if (tab === "sent") return hist.filter((h) => h.direction === "OUT");
    if (tab === "received") return hist.filter((h) => h.direction === "IN");
    return hist;
  }, [hist, tab]);

  function runSync() {
    const res = syncNowMock();
    setTick((t) => t + 1);
    alert(`Sync complete.\nConfirmed: ${res.confirmed}\nDouble spend: ${res.doubleSpent}`);
  }

  function toneForStatus(s) {
    if (s === "CONFIRMED") return "good";
    if (String(s).includes("DOUBLE")) return "bad";
    if (s === "PENDING_SYNC" || s === "PENDING_DELIVERY") return "warn";
    return "muted";
  }

  return (
    <div className="grid gap-4">
      <GlassCard>
        <div className="flex items-center">
          <div className="text-base font-extrabold">History</div>
          <button
            onClick={runSync}
            className="ml-auto rounded-3xl bg-trusti-accent px-4 py-2 text-xs font-extrabold text-black/80 shadow-soft hover:brightness-105 transition"
          >
            Sync Now
          </button>
        </div>
        <div className="mt-1 text-sm text-trusti-muted">Shows offline records and sync outcomes.</div>

        <div className="mt-4 flex gap-2">
          {[
            ["all", "All"],
            ["sent", "Sent"],
            ["received", "Received"],
          ].map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={[
                "flex-1 rounded-3xl border border-trusti-stroke px-3 py-2 text-sm font-extrabold shadow-inset transition",
                tab === k ? "bg-white/10 text-trusti-text" : "bg-white/5 text-trusti-muted hover:bg-white/10",
              ].join(" ")}
            >
              {label}
            </button>
          ))}
        </div>
      </GlassCard>

      <div className="grid gap-3">
        {filtered.map((h, idx) => {
          const sender = String(h.sender || "");
          const receiverLabel = String(h.receiverLabel || "");
          const status = String(h.status || "—");
          const channel = String(h.channel || "—");
          const amount = Number(h.amount || 0);
          const currency = String(h.currency || "LKR");

          return (
            <GlassCard key={`${h.txId || idx}-${idx}`} className="p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 font-extrabold">
                  {initials(h.direction === "OUT" ? receiverLabel : sender)}
                </div>

                <div className="min-w-0">
                  <div className="truncate text-sm font-extrabold">
                    {h.direction === "OUT" ? `Sent to ${receiverLabel}` : `Received from ${sender}`}
                  </div>
                  <div className="text-xs text-trusti-muted truncate">
                    {h.note ? String(h.note) : "No note"} • {channel}
                  </div>
                </div>

                <div className="ml-auto text-right">
                  <div className={`text-sm font-extrabold ${h.direction === "OUT" ? "text-trusti-muted" : "text-trusti-mint"}`}>
                    {h.direction === "OUT" ? "-" : "+"} {currency} {money(amount)}
                  </div>
                  <Badge tone={toneForStatus(status)}>{status}</Badge>
                </div>
              </div>

              <div className="mt-3 grid gap-1 text-[11px] text-trusti-muted">
                <div><span className="text-trusti-faint">TxId:</span> {String(h.txId || "—")}</div>
                <div><span className="text-trusti-faint">PrevHash:</span> {shortHash(h.prevHash)}</div>
                <div><span className="text-trusti-faint">Hash:</span> {shortHash(h.hash)}</div>
              </div>
            </GlassCard>
          );
        })}

        {!filtered.length ? (
          <GlassCard>
            <div className="text-sm text-trusti-muted">No records yet. Create a payload and accept it as receiver.</div>
          </GlassCard>
        ) : null}
      </div>
    </div>
  );
}
