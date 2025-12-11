import React, { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import TopBar from "./TopBar.jsx";
import BottomNav from "./BottomNav.jsx";
import { initIfNeeded } from "../lib/store.js";

export default function MobileShell() {
  const loc = useLocation();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initIfNeeded();
    setReady(true);
  }, []);

  useEffect(() => {
    // Scroll top on route change (mobile feel)
    window.scrollTo(0, 0);
  }, [loc.pathname]);

  if (!ready) return null;

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-[430px] px-4 pb-24 pt-5">
        <TopBar />
        <div className="mt-4">
          <Outlet />
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
