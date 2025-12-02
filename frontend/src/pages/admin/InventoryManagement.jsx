import { useState } from "react";
import StockIn from "../admin/StockIn";
import StockOut from "../admin/StockOut";
import InventoryLogs from "../admin/InventoryLogs";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  ClipboardList,
  Layers,
} from "lucide-react";

export default function InventoryManagement() {
  const [tab, setTab] = useState("stockin");

  return (
    <div className="container-fluid p-4">
      {/* Page Header */}
      <div className="mb-4">
        <h2 className="text-dark fw-bold d-flex align-items-center gap-2">
          <Layers size={28} className="text-primary" /> Stock Movements
        </h2>
        <p className="text-muted">
          Manage inventory flow, record transactions, and view history.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white p-2 rounded shadow-sm mb-4">
        <ul className="nav nav-pills nav-fill gap-2">
          {/* Stock In Tab (Green Active) */}
          <li className="nav-item">
            <button
              className={`nav-link d-flex align-items-center justify-content-center gap-2 fw-semibold ${
                tab === "stockin" ? "active bg-success" : "text-secondary"
              }`}
              onClick={() => setTab("stockin")}
            >
              <ArrowDownCircle size={18} /> Stock In
            </button>
          </li>

          {/* Stock Out Tab (Red Active) */}
          <li className="nav-item">
            <button
              className={`nav-link d-flex align-items-center justify-content-center gap-2 fw-semibold ${
                tab === "stockout" ? "active bg-danger" : "text-secondary"
              }`}
              onClick={() => setTab("stockout")}
            >
              <ArrowUpCircle size={18} /> Stock Out
            </button>
          </li>

          {/* Logs Tab (Primary Active) */}
          <li className="nav-item">
            <button
              className={`nav-link d-flex align-items-center justify-content-center gap-2 fw-semibold ${
                tab === "logs" ? "active bg-primary" : "text-secondary"
              }`}
              onClick={() => setTab("logs")}
            >
              <ClipboardList size={18} /> Inventory Logs
            </button>
          </li>
        </ul>
      </div>

      {/* Dynamic Content Area */}
      <div className="tab-content animate-fade-in">
        {tab === "stockin" && (
          <div className="fade-in">
            <StockIn />
          </div>
        )}

        {tab === "stockout" && (
          <div className="fade-in">
            <StockOut />
          </div>
        )}

        {tab === "logs" && (
          <div className="fade-in">
            <InventoryLogs />
          </div>
        )}
      </div>
    </div>
  );
}
