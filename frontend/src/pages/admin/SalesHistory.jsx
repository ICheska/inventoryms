import { useEffect, useState } from "react";
import axios from "axios";
import AdminSidebar from "../../components/AdminSidebar";
import "./SalesHistory.css";
import {
  History,
  Calendar,
  DollarSign,
  User,
  ShoppingBag,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Filter,
  RotateCcw, // Force refund icon
} from "lucide-react";

export default function SalesHistory() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const token = JSON.parse(localStorage.getItem("userInfo"))?.token;

  // --- FETCH SALES ---
  const fetchSales = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/sales/history", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSales(res.data.sales || []);
    } catch (error) {
      console.error("Error loading sales history:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchSales();
    // eslint-disable-next-line
  }, [token]);

  // --- ADMIN ACTIONS ---

  // 1. Process Refund Request (Approve/Reject)
  const handleProcessRefund = async (id, action) => {
    if (!window.confirm(`Are you sure you want to ${action} this refund?`))
      return;

    try {
      await axios.put(
        `http://localhost:5000/api/sales/process-refund/${id}`,
        { action }, // 'approve' or 'reject'
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(`Refund ${action}ed successfully.`);

      // Update UI locally
      setSales(
        sales.map((s) => {
          if (s._id === id) {
            return {
              ...s,
              refundStatus: action === "approve" ? "Approved" : "Rejected",
              refunded: action === "approve",
            };
          }
          return s;
        })
      );
    } catch (error) {
      console.error("Process error:", error);
      alert("Action failed. Check console.");
    }
  };

  // 2. Force Refund (Directly refund without request)
  const handleForceRefund = async (id) => {
    if (
      !window.confirm("Force refund this transaction? Stock will be returned.")
    )
      return;
    // We reuse 'approve' action to force refund
    handleProcessRefund(id, "approve");
  };

  // --- FILTERING ---
  const filteredSales = sales.filter((sale) => {
    const matchesSearch =
      sale._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (sale.createdBy?.name || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "All"
        ? true
        : filterStatus === "Pending"
        ? sale.refundStatus === "Pending"
        : filterStatus === "Refunded"
        ? sale.refunded
        : true;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="container-fluid bg-light min-vh-100 p-0">
      <div className="col-auto d-none d-md-block">
        <AdminSidebar />
      </div>

      <div className="col p-4" style={{ marginLeft: "250px" }}>
        {/* HEADER */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold text-dark d-flex align-items-center gap-2">
              <History size={28} className="text-primary" /> Sales History
            </h2>
            <p className="text-muted mb-0">
              Manage all transactions and refunds.
            </p>
          </div>
        </div>

        {/* TOOLBAR */}
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body p-3">
            <div className="row g-2">
              {/* Search */}
              <div className="col-md-8">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by Order ID or Cashier Name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              {/* Filter */}
              <div className="col-md-4">
                <div className="input-group">
                  <span className="input-group-text bg-white">
                    <Filter size={18} />
                  </span>
                  <select
                    className="form-select"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <option value="All">All Transactions</option>
                    <option value="Pending">Pending Refunds</option>
                    <option value="Refunded">Refunded Only</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="card shadow-sm border-0">
          <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
            <h5 className="mb-0 fw-bold">Transaction Logs</h5>
            <span className="badge bg-secondary">
              {filteredSales.length} Records
            </span>
          </div>

          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Date</th>
                    <th>Cashier</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th className="text-center">Status</th>
                    <th className="text-end pe-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="text-center py-5">
                        Loading...
                      </td>
                    </tr>
                  ) : filteredSales.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-5">
                        No records found.
                      </td>
                    </tr>
                  ) : (
                    filteredSales.map((sale) => (
                      <tr
                        key={sale._id}
                        className={
                          sale.refundStatus === "Pending" ? "table-warning" : ""
                        }
                      >
                        {/* DATE */}
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <Calendar size={16} className="text-muted" />
                            <div>
                              <div className="fw-bold">
                                {new Date(sale.createdAt).toLocaleDateString()}
                              </div>
                              <small className="text-muted">
                                {new Date(sale.createdAt).toLocaleTimeString()}
                              </small>
                            </div>
                          </div>
                        </td>

                        {/* CASHIER */}
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <div className="bg-light p-1 rounded-circle border">
                              <User size={14} />
                            </div>
                            <span className="fw-medium">
                              {sale.createdBy?.name || "Unknown"}
                            </span>
                          </div>
                        </td>

                        {/* ITEMS */}
                        <td>
                          <div className="d-flex flex-column gap-1">
                            {sale.items.slice(0, 2).map((item, idx) => (
                              <small
                                key={idx}
                                className="text-muted d-flex align-items-center gap-1"
                              >
                                <ShoppingBag size={12} /> {item.quantity}x{" "}
                                {item.name}
                              </small>
                            ))}
                            {sale.items.length > 2 && (
                              <small className="text-primary ps-3">
                                +{sale.items.length - 2} more...
                              </small>
                            )}
                          </div>
                        </td>

                        {/* TOTAL */}
                        <td>
                          <span className="fw-bold text-success d-flex align-items-center">
                            <DollarSign size={14} />{" "}
                            {sale.totalAmount.toLocaleString()}
                          </span>
                        </td>

                        {/* STATUS */}
                        <td className="text-center">
                          {sale.refundStatus === "Approved" ? (
                            <span className="badge bg-secondary">Refunded</span>
                          ) : sale.refundStatus === "Pending" ? (
                            <span className="badge bg-warning text-dark d-inline-flex align-items-center gap-1">
                              <AlertTriangle size={12} /> Requesting Refund
                            </span>
                          ) : sale.refundStatus === "Rejected" ? (
                            <span className="badge bg-danger">Rejected</span>
                          ) : (
                            <span className="badge bg-success">Completed</span>
                          )}
                        </td>

                        {/* ACTIONS */}
                        <td className="text-end pe-4">
                          {sale.refundStatus === "Pending" ? (
                            // SHOW APPROVE/REJECT BUTTONS
                            <div className="d-flex justify-content-end gap-2">
                              <button
                                className="btn btn-sm btn-success d-flex align-items-center gap-1"
                                onClick={() =>
                                  handleProcessRefund(sale._id, "approve")
                                }
                                title="Approve Refund"
                              >
                                <CheckCircle size={14} /> Approve
                              </button>
                              <button
                                className="btn btn-sm btn-danger d-flex align-items-center gap-1"
                                onClick={() =>
                                  handleProcessRefund(sale._id, "reject")
                                }
                                title="Reject Refund"
                              >
                                <XCircle size={14} /> Reject
                              </button>
                            </div>
                          ) : !sale.refunded &&
                            sale.refundStatus !== "Rejected" ? (
                            // SHOW FORCE REFUND (For Admin Power)
                            <button
                              className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                              onClick={() => handleForceRefund(sale._id)}
                            >
                              <RotateCcw size={14} /> Force Refund
                            </button>
                          ) : (
                            <span className="text-muted small">No Actions</span>
                          )}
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
