import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import MobileShell from "./components/MobileShell.jsx";

import OfflineMethods from "./pages/OfflineMethods.jsx";
import OfflineHistory from "./pages/OfflineHistory.jsx";
import Ledger from "./pages/Ledger.jsx";

import QrSend from "./pages/QrSend.jsx";
import QrReceive from "./pages/QrReceive.jsx";
import WifiSend from "./pages/WifiSend.jsx";
import WifiReceive from "./pages/WifiReceive.jsx";
import BtSend from "./pages/BtSend.jsx";
import BtReceive from "./pages/BtReceive.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<MobileShell />}>
        <Route path="/" element={<Navigate to="/offline" replace />} />

        <Route path="/offline" element={<OfflineMethods />} />
        <Route path="/history" element={<OfflineHistory />} />
        <Route path="/ledger" element={<Ledger />} />

        <Route path="/qr/send" element={<QrSend />} />
        <Route path="/qr/receive" element={<QrReceive />} />

        <Route path="/wifi/send" element={<WifiSend />} />
        <Route path="/wifi/receive" element={<WifiReceive />} />

        <Route path="/bt/send" element={<BtSend />} />
        <Route path="/bt/receive" element={<BtReceive />} />

        <Route path="*" element={<Navigate to="/offline" replace />} />
      </Route>
    </Routes>
  );
}
