import { useEffect, useState } from "react";
import axios from "axios";
import {
  History,
  Search,
  RotateCcw,
  Calendar,
  ShoppingBag,
  FileText,
  DollarSign,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";
import "bootstrap/dist/css/bootstrap.min.css";

export default function UserSalesHistory() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // --- LOAD SALES ---
  useEffect(() => {
    const fetchMySales = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          "http://localhost:5000/api/sales/my-sales",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setSales(res.data.sales || []);
      } catch (error) {
        console.error("Error loading user sales:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMySales();
  }, []);

  // --- HANDLE REFUND REQUEST ---
  const handleRequestRefund = async (id) => {
    if (
      !window.confirm(
        "Request refund for this transaction? Admin approval required."
      )
    )
      return;

    try {
      const token = localStorage.getItem("token");
      // CALL NEW ENDPOINT
      await axios.put(
        `http://localhost:5000/api/sales/request-refund/${id}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      alert("Refund request sent! Waiting for admin approval.");

      // Update UI locally to show "Pending" immediately
      setSales(
        sales.map((sale) =>
          sale._id === id ? { ...sale, refundStatus: "Pending" } : sale
        )
      );
    } catch (error) {
      console.error("Refund Request Error:", error);
      alert(error.response?.data?.message || "Failed to request refund.");
    }
  };

  // Filter sales by Item Name or ID
  const filteredSales = sales.filter(
    (sale) =>
      sale._id.includes(searchTerm) ||
      sale.items.some((item) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
  );

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <History className="text-primary" /> My Sales History
          </h2>
          <p className="text-muted mb-0">Review your past transactions.</p>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-3">
          <div className="input-group">
            <span className="input-group-text bg-white border-end-0">
              <Search size={18} className="text-muted" />
            </span>
            <input
              type="text"
              className="form-control border-start-0"
              placeholder="Search by Order ID or Product Name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* TABLE CARD */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5 text-muted">
              Loading history...
            </div>
          ) : filteredSales.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <FileText size={48} className="mb-3 opacity-25" />
              <p>No sales records found.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light text-uppercase small text-muted">
                  <tr>
                    <th className="ps-4">Date & Time</th>
                    <th>Order Details</th>
                    <th>Companies</th>
                    <th>Total Amount</th>
                    <th className="text-center">Status</th>
                    <th className="text-end pe-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSales.map((sale) => (
                    <tr
                      key={sale._id}
                      className={
                        sale.refunded ? "table-secondary opacity-75" : ""
                      }
                    >
                      <td className="ps-4">
                        <div className="d-flex align-items-center gap-2">
                          <Calendar size={16} className="text-muted" />
                          <span className="fw-medium text-dark">
                            {new Date(sale.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <small className="text-muted ms-4">
                          {new Date(sale.createdAt).toLocaleTimeString()}
                        </small>
                      </td>

                      <td>
                        {sale.items.map((item, index) => (
                          <div
                            key={index}
                            className="d-flex align-items-center gap-2 mb-1"
                          >
                            <span className="badge bg-light text-dark border">
                              {item.quantity}x
                            </span>
                            <span
                              className="text-truncate"
                              style={{ maxWidth: "200px" }}
                              title={item.name}
                            >
                              {item.name}
                            </span>
                            <small className="text-muted">
                              (₱{item.price})
                            </small>
                          </div>
                        ))}
                      </td>

                      <td>
                        {sale.items.map((item, index) => (
                          <div
                            key={index}
                            className="small text-muted d-flex align-items-center gap-1"
                          >
                            <ShoppingBag size={12} /> {item.company || "N/A"}
                          </div>
                        ))}
                      </td>

                      <td className="fw-bold text-primary">
                        <DollarSign size={14} className="me-1" />
                        {sale.totalAmount.toLocaleString()}
                      </td>

                      {/* STATUS BADGE */}
                      <td className="text-center">
                        {sale.refundStatus === "Approved" ? (
                          <span className="badge bg-success d-inline-flex align-items-center gap-1">
                            <CheckCircle size={12} /> Refunded
                          </span>
                        ) : sale.refundStatus === "Pending" ? (
                          <span className="badge bg-warning text-dark d-inline-flex align-items-center gap-1">
                            <Clock size={12} /> Pending Approval
                          </span>
                        ) : sale.refundStatus === "Rejected" ? (
                          <span className="badge bg-danger d-inline-flex align-items-center gap-1">
                            <XCircle size={12} /> Rejected
                          </span>
                        ) : (
                          <span className="badge bg-light text-dark border">
                            Completed
                          </span>
                        )}
                      </td>

                      {/* ACTION BUTTON */}
                      <td className="text-end pe-4">
                        {/* Show Refund Button ONLY if status is None (Not yet requested) */}
                        {!sale.refundStatus || sale.refundStatus === "None" ? (
                          <button
                            className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                            onClick={() => handleRequestRefund(sale._id)}
                            title="Request Refund"
                          >
                            <RotateCcw size={14} /> Refund
                          </button>
                        ) : (
                          <button
                            className="btn btn-sm btn-secondary disabled"
                            disabled
                          >
                            {sale.refundStatus === "Pending"
                              ? "Waiting..."
                              : "Done"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
