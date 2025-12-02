import { useState, useEffect } from "react";
import axios from "axios";
import AdminSidebar from "../../components/AdminSidebar";
import {
  ClipboardList,
  Search,
  Filter,
  ArrowDownCircle,
  ArrowUpCircle,
  Calendar,
  Package,
  User,
  FileText,
  Hash,
} from "lucide-react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./InventoryLogs.css"; // We will create this CSS next

export default function InventoryLogs() {
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const token = JSON.parse(localStorage.getItem("userInfo"))?.token;

  // --- LOAD LOGS ---
  useEffect(() => {
    const loadLogs = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/inventory/logs",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        // FIX: Controller returns an array directly
        setLogs(Array.isArray(res.data) ? res.data : res.data.logs || []);
      } catch (err) {
        console.error("Error loading logs:", err);
      } finally {
        setLoading(false);
      }
    };

    if (token) loadLogs();
  }, [token]);

  // --- FILTER LOGIC ---
  const filteredLogs = logs.filter((log) => {
    const type = log.type || "";
    const prodName = log.product?.name || "";
    const notes = log.notes || "";
    const invoice = log.invoiceNumber || "";

    // Filter by Type (IN/OUT)
    const matchFilter =
      filter === "all" || type.toUpperCase() === filter.toUpperCase();

    // Search by Product Name, Notes, or Invoice
    const matchSearch =
      prodName.toLowerCase().includes(search.toLowerCase()) ||
      notes.toLowerCase().includes(search.toLowerCase()) ||
      invoice.toLowerCase().includes(search.toLowerCase());

    return matchFilter && matchSearch;
  });

  return (
    <div className="container-fluid bg-light min-vh-100 p-0">
      <AdminSidebar />

      <div className="admin-main-content">
        {/* HEADER */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 pt-3 pt-md-0">
          <div>
            <h2 className="fw-bold text-dark mb-1 d-flex align-items-center gap-2">
              <ClipboardList size={28} className="text-primary" /> Inventory
              Logs
            </h2>
            <p className="text-muted mb-0">
              Track stock movements, adjustments, and sales.
            </p>
          </div>
        </div>

        {/* CONTROLS CARD */}
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body p-3">
            <div className="row g-3 align-items-center">
              {/* Search */}
              <div className="col-md-6">
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0 text-muted">
                    <Search size={18} />
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0"
                    placeholder="Search Product, Invoice, or Notes..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Filter Buttons */}
              <div className="col-md-6 d-flex justify-content-md-end">
                <div className="btn-group" role="group">
                  <button
                    type="button"
                    className={`btn ${
                      filter === "all" ? "btn-primary" : "btn-outline-secondary"
                    }`}
                    onClick={() => setFilter("all")}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    className={`btn ${
                      filter === "IN" ? "btn-success" : "btn-outline-success"
                    }`}
                    onClick={() => setFilter("IN")}
                  >
                    <ArrowDownCircle size={16} className="me-1" /> Stock In
                  </button>
                  <button
                    type="button"
                    className={`btn ${
                      filter === "OUT" ? "btn-danger" : "btn-outline-danger"
                    }`}
                    onClick={() => setFilter("OUT")}
                  >
                    <ArrowUpCircle size={16} className="me-1" /> Stock Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TABLE CARD */}
        <div className="card shadow-sm border-0">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light text-muted small text-uppercase">
                  <tr>
                    <th className="ps-4">Date & Time</th>
                    <th>Type</th>
                    <th>Product</th>
                    <th>Details</th>
                    <th>Quantity</th>
                    <th>User</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="text-center py-5 text-muted">
                        Loading Logs...
                      </td>
                    </tr>
                  ) : filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-5 text-muted">
                        No records found.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log) => (
                      <tr key={log._id}>
                        {/* Date */}
                        <td className="ps-4" style={{ minWidth: "160px" }}>
                          <div className="d-flex align-items-center gap-2">
                            <Calendar size={16} className="text-muted" />
                            <div>
                              <div className="fw-bold text-dark">
                                {new Date(log.date).toLocaleDateString()}
                              </div>
                              <small className="text-muted">
                                {new Date(log.date).toLocaleTimeString()}
                              </small>
                            </div>
                          </div>
                        </td>

                        {/* Type */}
                        <td>
                          {log.type === "IN" ? (
                            <span className="badge bg-success-subtle text-success border border-success d-inline-flex align-items-center gap-1">
                              <ArrowDownCircle size={12} /> STOCK IN
                            </span>
                          ) : (
                            <span className="badge bg-danger-subtle text-danger border border-danger d-inline-flex align-items-center gap-1">
                              <ArrowUpCircle size={12} /> STOCK OUT
                            </span>
                          )}
                        </td>

                        {/* Product */}
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <div className="bg-light p-1 rounded border">
                              <Package size={16} className="text-secondary" />
                            </div>
                            <span className="fw-bold text-dark">
                              {log.product?.name || "Unknown Product"}
                            </span>
                          </div>
                        </td>

                        {/* Details (Supplier / Invoice / Notes) */}
                        <td
                          className="small text-muted"
                          style={{ maxWidth: "250px" }}
                        >
                          {log.supplier && (
                            <div className="d-flex gap-1">
                              <span className="fw-bold">Supplier:</span>{" "}
                              {log.supplier.name}
                            </div>
                          )}
                          {log.invoiceNumber && (
                            <div className="d-flex gap-1">
                              <FileText size={12} /> Inv#: {log.invoiceNumber}
                            </div>
                          )}
                          {log.notes && (
                            <div
                              className="text-truncate fst-italic"
                              title={log.notes}
                            >
                              "{log.notes}"
                            </div>
                          )}
                        </td>

                        {/* Quantity */}
                        <td>
                          <span
                            className={`fw-bold fs-6 ${
                              log.type === "IN" ? "text-success" : "text-danger"
                            }`}
                          >
                            {log.type === "IN" ? "+" : "-"}
                            {log.quantity}
                          </span>
                        </td>

                        {/* User */}
                        <td>
                          <div className="d-flex align-items-center gap-1 small text-muted">
                            <User size={14} /> {log.user?.name || "System"}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
