import React from "react";

export function GlassCard({ children, className = "" }) {
  return (
    <div
      className={[
        "rounded-3xl border border-trusti-stroke bg-white/5 p-5 shadow-glow backdrop-blur",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}
