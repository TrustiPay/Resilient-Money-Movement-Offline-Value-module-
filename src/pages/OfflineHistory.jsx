import React, { useEffect, useMemo, useState } from "react";
import { GlassCard } from "../components/Glass.jsx";
import { getHistory, syncNowMock, getConnectivity } from "../lib/store.js";
import { money, shortHash } from "../lib/util.js";

function safeStr(v) {
  return typeof v === "string" ? v : "";
}

function chipClass(status) {
  const base =
    "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-extrabold shadow-inset";
  if (status === "CONFIRMED") return `${base} border-emerald-400/40 bg-emerald-400/10 text-emerald-200`;
  if (status === "PENDING_SYNC") return `${base} border-amber-400/40 bg-amber-400/10 text-amber-200`;
  if (status?.startsWith("DOUBLE_SPEND")) return `${base} border-rose-400/40 bg-rose-400/10 text-rose-200`;
  if (status === "REJECTED") return `${base} border-zinc-300/30 bg-white/5 text-white/70`;
  if (status?.startsWith("PENDING")) return `${base} border-sky-400/40 bg-sky-400/10 text-sky-200`;
  return `${base} border-white/15 bg-white/5 text-white/70`;
}

export default function OfflineHistory() {
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState("");

  const connectivity = useMemo(() => getConnectivity?.() ?? { online: false }, []);

  function refresh() {
    const h = getHistory();
    setRows(Array.isArray(h) ? h : []);
  }

  useEffect(() => {
    refresh();
    // Optional: refresh when you come back to page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function doSync() {
    setMsg("");
    try {
      const r = syncNowMock();
      refresh();
      setMsg(`Sync completed: ${r.confirmed} confirmed, ${r.doubleSpent} double-spend.`);
    } catch (e) {
      setMsg(String(e?.message ?? e));
    }
  }

  return (
    <div className="grid gap-4">
      <GlassCard>
        <div className="flex items-start gap-3">
          <div className="min-w-0">
            <div className="text-base font-extrabold">Offline History</div>
            <div className="mt-1 text-sm text-trusti-muted">
              Shows locally recorded payments and their statuses.
            </div>
          </div>

          <div className="ml-auto flex flex-col items-end gap-2">
            <div className="text-xs text-trusti-muted">
              Internet:{" "}
              <span className={connectivity?.online ? "text-trusti-cyan font-bold" : "text-amber-200 font-bold"}>
                {connectivity?.online ? "Online" : "Offline"}
              </span>
            </div>

            <button
              onClick={doSync}
              className="rounded-3xl bg-trusti-accent px-4 py-2 text-sm font-extrabold text-black/80 shadow-soft hover:brightness-105 transition"
            >
              Sync Now
            </button>
          </div>
        </div>

        {msg ? (
          <div className="mt-3 rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-3 text-sm text-trusti-text shadow-inset">
            {msg}
          </div>
        ) : null}

        <div className="mt-4 grid gap-3">
          {rows.length === 0 ? (
            <div className="rounded-3xl border border-trusti-stroke bg-white/5 px-4 py-4 text-sm text-trusti-muted shadow-inset">
              No transactions yet.
            </div>
          ) : (
            rows.map((t, idx) => {
              const direction = safeStr(t.direction) || "—";
              const status = safeStr(t.status) || "—";
              const channel = safeStr(t.channel) || "—";
              const sender = safeStr(t.sender) || "—";
              const receiverLabel = safeStr(t.receiverLabel) || "—";
              const currency = safeStr(t.currency) || "LKR";
              const amount = Number(t.amount || 0);

              const txId = safeStr(t.txId);
              const spendToken = safeStr(t.spendToken);
              const prevHash = safeStr(t.prevHash);
              const hash = safeStr(t.hash);

              return (
                <div
                  key={t.id ?? `${t.txId ?? "row"}-${idx}`}
                  className="rounded-3xl border border-trusti-stroke bg-white/5 p-4 shadow-inset"
                >
                  <div className="flex items-center gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-extrabold text-trusti-text">
                        {direction === "OUT" ? "Sent" : "Received"} • {channel}
                      </div>
                      <div className="mt-0.5 text-xs text-trusti-muted">
                        {sender} → {receiverLabel}
                      </div>
                    </div>

                    <div className="ml-auto text-right">
                      <div className="text-sm font-extrabold text-trusti-cyan">
                        {currency} {money(amount)}
                      </div>
                      <div className={chipClass(status)}>{status}</div>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-1 text-[11px] text-trusti-muted">
                    {txId ? (
                      <div>
                        <span className="text-trusti-faint">TxId:</span> {txId}
                      </div>
                    ) : null}

                    {spendToken ? (
                      <div>
                        <span className="text-trusti-faint">SpendToken:</span> {spendToken}
                      </div>
                    ) : null}

                    {prevHash ? (
                      <div>
                        <span className="text-trusti-faint">PrevHash:</span> {shortHash(prevHash)}
                      </div>
                    ) : null}

                    {hash ? (
                      <div>
                        <span className="text-trusti-faint">Hash:</span> {shortHash(hash)}
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </GlassCard>
    </div>
  );
}
