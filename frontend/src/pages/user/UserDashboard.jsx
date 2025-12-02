import { useEffect, useState } from "react";
import axios from "axios";
import {
  LayoutDashboard,
  DollarSign,
  ShoppingCart,
  AlertTriangle,
  Package,
} from "lucide-react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./UserDashboard.css"; // We will update this CSS file next

export default function UserDashboard() {
  const [summary, setSummary] = useState({
    todaysSales: 0,
    transactions: 0,
    lowStock: [],
  });
  const [loading, setLoading] = useState(true);

  // Helper to get token safely
  const user = JSON.parse(localStorage.getItem("userInfo") || "null");

  useEffect(() => {
    const loadSummary = async () => {
      if (!user) return;

      try {
        const { data } = await axios.get(
          "http://localhost:5000/api/dashboard/user-summary",
          {
            headers: {
              Authorization: `Bearer ${user.token}`,
            },
          }
        );

        console.log("SUMMARY DATA:", data);

        setSummary({
          todaysSales: data.todaysSales ?? 0,
          transactions: data.transactions ?? 0,
          lowStock: Array.isArray(data.lowStock) ? data.lowStock : [],
        });
        setLoading(false);
      } catch (err) {
        console.error("User dashboard error:", err);
        setLoading(false);
      }
    };

    loadSummary();
    // eslint-disable-next-line
  }, []);

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      {/* HEADER */}
      <div className="d-flex align-items-center mb-4">
        <div className="bg-primary text-white p-2 rounded me-3 shadow-sm">
          <LayoutDashboard size={24} />
        </div>
        <div>
          <h2 className="fw-bold text-dark mb-0">User Dashboard</h2>
          <p className="text-muted mb-0">
            Welcome back, {user?.name || "User"}
          </p>
        </div>
      </div>

      {/* STAT CARDS ROW */}
      <div className="row g-3 mb-4">
        {/* Card 1: Sales */}
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100 border-start border-4 border-success">
            <div className="card-body d-flex align-items-center">
              <div className="bg-success-subtle text-success p-3 rounded-circle me-3">
                <DollarSign size={28} />
              </div>
              <div>
                <p className="text-muted mb-0 small text-uppercase fw-bold">
                  Today's Sales
                </p>
                <h3 className="fw-bold mb-0">
                  ₱{Number(summary.todaysSales).toLocaleString()}
                </h3>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Transactions */}
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100 border-start border-4 border-primary">
            <div className="card-body d-flex align-items-center">
              <div className="bg-primary-subtle text-primary p-3 rounded-circle me-3">
                <ShoppingCart size={28} />
              </div>
              <div>
                <p className="text-muted mb-0 small text-uppercase fw-bold">
                  Transactions
                </p>
                <h3 className="fw-bold mb-0">{summary.transactions}</h3>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Low Stock */}
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100 border-start border-4 border-warning">
            <div className="card-body d-flex align-items-center">
              <div className="bg-warning-subtle text-warning p-3 rounded-circle me-3">
                <AlertTriangle size={28} />
              </div>
              <div>
                <p className="text-muted mb-0 small text-uppercase fw-bold">
                  Low Stock Items
                </p>
                <h3 className="fw-bold mb-0">
                  {summary.lowStock?.length || 0}
                </h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LOW STOCK TABLE SECTION */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3 border-bottom">
          <h5 className="mb-0 fw-bold d-flex align-items-center gap-2">
            <Package size={20} className="text-secondary" /> Low Stock Alerts
          </h5>
        </div>

        <div className="card-body p-0">
          {loading ? (
            <div className="text-center p-4">Loading data...</div>
          ) : summary.lowStock.length === 0 ? (
            <div className="text-center p-5 text-success">
              <div className="mb-2">✔</div>
              <h6 className="fw-bold">All stocked up!</h6>
              <p className="mb-0 text-muted">
                No items are currently low on stock.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover table-striped align-middle mb-0">
                <thead className="bg-light text-uppercase small text-muted">
                  <tr>
                    <th className="ps-4">Product Name</th>
                    <th className="text-center">Current Stock</th>
                    <th className="text-end pe-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.lowStock.map((item, index) => (
                    <tr key={index}>
                      <td className="ps-4 fw-medium text-dark">{item.name}</td>
                      <td className="text-center">
                        <span className="badge bg-danger fs-6">
                          {item.stock}
                        </span>
                      </td>
                      <td className="text-end pe-4">
                        <span className="text-danger small fw-bold">
                          <AlertTriangle size={14} className="me-1 mb-1" />{" "}
                          Reorder
                        </span>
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
