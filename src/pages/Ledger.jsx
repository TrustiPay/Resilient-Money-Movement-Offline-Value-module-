import React, { useMemo, useState } from "react";
import { GlassCard } from "../components/Glass.jsx";
import Segmented from "../components/Segmented.jsx";
import { getSenderLedger, getReceiverLedger } from "../lib/store.js";
import { shortHash, fmtTime } from "../lib/util.js";

function LedgerRow({ e, side }) {
  return (
    <div className="rounded-3xl border border-trusti-stroke bg-white/5 p-4 shadow-inset">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-sm font-extrabold">
            {side === "sender" ? `To ${e.receiver}` : `From ${e.sender}`} • LKR {e.amount}
          </div>
          <div className="text-xs text-trusti-muted">{fmtTime(e.timestamp)} • {e.channel}</div>
          {e.note ? <div className="mt-1 text-xs text-trusti-faint">{e.note}</div> : null}
        </div>
        <div className="rounded-2xl border border-trusti-stroke bg-white/5 px-3 py-1 text-[11px] font-extrabold">
          {e.status}
        </div>
      </div>

      <div className="mt-3 grid gap-1 text-[11px] text-trusti-muted">
        <div>
          <span className="text-trusti-faint">PrevHash:</span>{" "}
          {shortHash(side === "sender" ? e.prevHash : e.receiverPrevHash)}
        </div>
        <div>
          <span className="text-trusti-faint">Hash:</span> {shortHash(e.hash)}
        </div>
        <div>
          <span className="text-trusti-faint">TxId:</span> {e.txId}
        </div>
      </div>
    </div>
  );
}

export default function Ledger() {
  const [tab, setTab] = useState("sender");

  const sender = getSenderLedger();
  const receiver = getReceiverLedger();

  const list = useMemo(() => (tab === "sender" ? sender : receiver), [tab, sender, receiver]);

  return (
    <div className="grid gap-4">
      <GlassCard>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-base font-extrabold">Ledger</div>
            <div className="text-sm text-trusti-muted">Hash-chained records (tamper-evident).</div>
          </div>
        </div>

        <div className="mt-4">
          <Segmented
            value={tab}
            onChange={setTab}
            items={[
              { value: "sender", label: "Sender ledger" },
              { value: "receiver", label: "Receiver ledger" },
            ]}
          />
        </div>

        <div className="mt-4 grid gap-3">
          {list.length ? list.map((e) => <LedgerRow key={e.txId + e.hash + e.status} e={e} side={tab} />) : (
            <div className="text-sm text-trusti-muted">No ledger entries yet.</div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
