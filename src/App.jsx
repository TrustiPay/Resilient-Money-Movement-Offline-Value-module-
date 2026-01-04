import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import MobileShell from "./components/MobileShell.jsx";

import OfflineMethods from "./pages/OfflineMethods.jsx";
import PaymentDetails from "./pages/PaymentDetails.jsx";

import QrGenerate from "./pages/QrGenerate.jsx";
import QrReceive from "./pages/QrReceive.jsx";

import WifiSend from "./pages/WifiSend.jsx";
import WifiReceive from "./pages/WifiReceive.jsx";

import BluetoothSend from "./pages/BluetoothSend.jsx";
import BluetoothReceive from "./pages/BluetoothReceive.jsx";

import OfflineHistory from "./pages/OfflineHistory.jsx";
import Ledger from "./pages/Ledger.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<MobileShell />}>
        <Route path="/" element={<Navigate to="/offline/methods" replace />} />

        <Route path="/offline/methods" element={<OfflineMethods />} />
        <Route path="/offline/details" element={<PaymentDetails />} />

        {/* QR */}
        <Route path="/offline/qr/generate" element={<QrGenerate />} />
        <Route path="/offline/qr/receive" element={<QrReceive />} />

        {/* Wi-Fi Direct */}
        <Route path="/offline/wifi/send" element={<WifiSend />} />
        <Route path="/offline/wifi/receive" element={<WifiReceive />} />

        {/* Bluetooth */}
        <Route path="/offline/bluetooth/send" element={<BluetoothSend />} />
        <Route path="/offline/bluetooth/receive" element={<BluetoothReceive />} />

        {/* History + Ledger */}
        <Route path="/offline/history" element={<OfflineHistory />} />
        <Route path="/offline/ledger" element={<Ledger />} />
      </Route>

      <Route path="*" element={<Navigate to="/offline/methods" replace />} />
    </Routes>
  );
}
