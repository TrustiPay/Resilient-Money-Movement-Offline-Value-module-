import React, { useMemo } from "react";
import { GlassCard } from "../components/Glass.jsx";
import { getHistory, getSenderChainHead } from "../lib/store.js";
import { shortHash } from "../lib/util.js";

export default function Ledger() {
  const head = getSenderChainHead();
  const out = useMemo(() => getHistory().filter((h) => h.direction === "OUT"), []);

  // chain check (simple): each item’s prevHash should equal next item's hash (in time order)
  // our history is newest-first, so reverse for chain check
  const ordered = [...out].reverse();
  const checks = ordered.map((tx, i) => {
    if (i === 0) return { ok: tx.prevHash === "GENESIS" || tx.prevHash, msg: "Start" };
    const prev = ordered[i - 1];
    return { ok: tx.prevHash === prev.hash, msg: tx.prevHash === prev.hash ? "Linked" : "Broken" };
  });

  return (
    <div className="grid gap-4">
      <GlassCard>
        <div className="text-base font-extrabold">Ledger (Hash-chain view)</div>
        <div className="mt-1 text-sm text-trusti-muted">
          Outgoing transactions are linked via <span className="text-trusti-text font-bold">prevHash → hash</span>.
        </div>

        <div className="mt-4 rounded-3xl border border-trusti-stroke bg-white/5 p-4 shadow-inset">
          <div className="text-xs text-trusti-muted font-bold">Sender chain head</div>
          <div className="mt-1 text-sm font-extrabold">{shortHash(head)}</div>
        </div>
      </GlassCard>

      <div className="grid gap-3">
        {ordered.map((h, i) => (
          <GlassCard key={`${h.txId || i}-${i}`} className="p-4">
            <div className="flex items-center">
              <div className="text-sm font-extrabold">Tx {i + 1}</div>
              <div className="ml-auto text-xs font-extrabold">
                {checks[i]?.ok ? <span className="text-trusti-mint">LINK OK</span> : <span className="text-trusti-bad">BROKEN</span>}
              </div>
            </div>

            <div className="mt-3 grid gap-1 text-[12px] text-trusti-muted">
              <div><span className="text-trusti-faint">TxId:</span> {h.txId}</div>
              <div><span className="text-trusti-faint">PrevHash:</span> {shortHash(h.prevHash)}</div>
              <div><span className="text-trusti-faint">Hash:</span> {shortHash(h.hash)}</div>
            </div>
          </GlassCard>
        ))}

        {!ordered.length ? (
          <GlassCard>
            <div className="text-sm text-trusti-muted">No outgoing transactions yet. Generate a payload to build the chain.</div>
          </GlassCard>
        ) : null}
      </div>
    </div>
  );
}
