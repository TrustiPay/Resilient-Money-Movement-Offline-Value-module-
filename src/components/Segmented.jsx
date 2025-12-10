import React from "react";

export default function Segmented({ value, onChange, items }) {
  return (
    <div className="flex gap-2 rounded-3xl border border-trusti-stroke bg-white/5 p-2 shadow-inset">
      {items.map((it) => {
        const active = it.value === value;
        return (
          <button
            key={it.value}
            onClick={() => onChange(it.value)}
            className={[
              "flex-1 rounded-2xl px-3 py-2 text-sm font-extrabold transition border",
              active
                ? "bg-white/5 border-trusti-stroke2 ring-1 ring-trusti-mint/35 text-trusti-text"
                : "bg-transparent border-trusti-stroke text-trusti-muted hover:bg-white/5",
            ].join(" ")}
          >
            {it.label}
          </button>
        );
      })}
    </div>
  );
}
