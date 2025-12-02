import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import AdminSidebar from "../../components/AdminSidebar";
import "./AdminDashboard.css"; // Ensure you have the CSS file

import {
  Package,
  AlertTriangle,
  Clock,
  DollarSign,
  TrendingUp,
  PlusCircle,
  List,
  User,
  ShoppingCart,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStock: 0,
    recentlyAdded: 0,
    totalSales: 0,
    totalProfit: 0,
  });

  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("userInfo")) || {};

  useEffect(() => {
    if (!user.token || user.role !== "Admin") {
      navigate("/login");
      return;
    }
    loadDashboardData();
    // eslint-disable-next-line
  }, []);

  const loadDashboardData = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };

      // 1. FETCH PRODUCTS
      const prodRes = await axios.get(
        "http://localhost:5000/api/products",
        config
      );
      const products = prodRes.data.products || [];

      const lowStock = products.filter(
        (p) => (p.stock || p.quantity) <= 10
      ).length;
      const recentlyAdded = products.filter(
        (p) => (new Date() - new Date(p.createdAt)) / (1000 * 60 * 60 * 24) <= 7
      ).length;

      // 2. FETCH SALES HISTORY (ALL)
      const salesRes = await axios.get(
        "http://localhost:5000/api/sales",
        config
      );
      const sales = salesRes.data || [];

      let grandTotalSales = 0;
      let grandTotalProfit = 0;

      // Grouping for Chart
      const groupedData = {};

      sales.forEach((sale) => {
        // --- CRITICAL FIX: IGNORE REFUNDED SALES ---
        // Kung refunded, skip na. Hindi isasama sa total at chart.
        if (sale.refunded === true) return;

        const saleAmount = sale.totalAmount || 0;
        grandTotalSales += saleAmount;

        // Profit Calculation (Fallback for Old Data)
        let saleProfit = sale.totalProfit;
        if (saleProfit === undefined || saleProfit === 0) {
          saleProfit = sale.items.reduce((acc, item) => {
            const cost = item.cost || 0;
            const price = item.price || item.priceOverride || 0;
            const qty = item.quantity || 1;
            return acc + (price - cost) * qty;
          }, 0);
        }
        grandTotalProfit += saleProfit;

        // Group by Date
        const date = new Date(sale.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });

        if (!groupedData[date]) {
          groupedData[date] = { date, sales: 0, profit: 0 };
        }
        groupedData[date].sales += saleAmount;
        groupedData[date].profit += saleProfit;
      });

      // Update Stats State
      setStats({
        totalProducts: products.length,
        lowStock,
        recentlyAdded,
        totalSales: grandTotalSales,
        totalProfit: grandTotalProfit,
      });

      // Update Chart State (Sort by Date)
      const chartArray = Object.values(groupedData).sort((a, b) => {
        return new Date(a.date) - new Date(b.date);
      });

      setChartData(chartArray.slice(-7)); // Last 7 active days
      setLoading(false);
    } catch (err) {
      console.error("Error loading dashboard:", err);
      setLoading(false);
    }
  };

  // Helper Component for Cards
  const StatCard = ({ title, value, icon: Icon, colorClass, subText }) => (
    <div className="col-12 col-sm-6 col-xl-3">
      <div className="card shadow-sm border-0 h-100">
        <div className="card-body d-flex align-items-center justify-content-between">
          <div>
            <h6
              className="text-muted text-uppercase mb-2 fw-bold"
              style={{ fontSize: "0.75rem" }}
            >
              {title}
            </h6>
            <h3 className="mb-0 fw-bold text-dark">{value}</h3>
            {subText && (
              <small
                className="text-danger fw-bold"
                style={{ fontSize: "0.7rem" }}
              >
                {subText}
              </small>
            )}
          </div>
          <div
            className={`p-3 rounded-circle ${colorClass} bg-opacity-10 d-flex align-items-center justify-content-center`}
          >
            <Icon size={24} className={colorClass.replace("bg-", "text-")} />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container-fluid bg-light min-vh-100 p-0">
      <div className="col-auto d-none d-md-block">
        <AdminSidebar />
      </div>

      <div className="admin-main-content">
        {/* HEADER */}
        <div className="d-flex justify-content-between align-items-center mb-4 pt-3 pt-md-0">
          <div>
            <h2 className="fw-bold text-dark mb-1">Dashboard Overview</h2>
            <p className="text-muted mb-0">
              Welcome back, {user.name || "Admin"}!
            </p>
          </div>
          <Link
            to="/profile"
            className="btn btn-white border shadow-sm d-flex align-items-center gap-2"
          >
            <User size={18} /> Profile
          </Link>
        </div>

        {/* STATS ROW */}
        <div className="row g-3 mb-4">
          <StatCard
            title="Total Revenue"
            value={`₱${stats.totalSales.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`}
            icon={DollarSign}
            colorClass="bg-success"
          />
          <StatCard
            title="Total Profit"
            value={`₱${stats.totalProfit.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`}
            icon={TrendingUp}
            colorClass="bg-info"
          />
          <StatCard
            title="Low Stock Items"
            value={stats.lowStock}
            icon={AlertTriangle}
            colorClass="bg-warning"
            subText={stats.lowStock > 0 ? "Action Needed" : ""}
          />
          <StatCard
            title="Total Products"
            value={stats.totalProducts}
            icon={Package}
            colorClass="bg-primary"
          />
        </div>

        {/* CHART & ACTIONS */}
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-header bg-white py-3 border-bottom-0">
                <h5 className="mb-0 fw-bold d-flex align-items-center gap-2">
                  <TrendingUp size={20} className="text-primary" /> Sales &
                  Profit (Active)
                </h5>
              </div>
              <div className="card-body">
                {loading ? (
                  <div className="text-center py-5 text-muted">
                    Loading Data...
                  </div>
                ) : chartData.length === 0 ? (
                  <div className="text-center py-5 text-muted">
                    No active sales data.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={320}>
                    <AreaChart
                      data={chartData}
                      margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="colorSales"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#0d6efd"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="#0d6efd"
                            stopOpacity={0}
                          />
                        </linearGradient>
                        <linearGradient
                          id="colorProfit"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#198754"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="#198754"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#f0f0f0"
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: "12px",
                          border: "none",
                          boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                        }}
                      />
                      <Legend verticalAlign="top" height={36} />
                      <Area
                        type="monotone"
                        dataKey="sales"
                        stroke="#0d6efd"
                        fillOpacity={1}
                        fill="url(#colorSales)"
                        name="Sales"
                      />
                      <Area
                        type="monotone"
                        dataKey="profit"
                        stroke="#198754"
                        fillOpacity={1}
                        fill="url(#colorProfit)"
                        name="Profit"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-header bg-white py-3 border-bottom-0">
                <h5 className="mb-0 fw-bold">Quick Actions</h5>
              </div>
              <div className="card-body d-flex flex-column gap-3">
                <Link
                  to="/admin/add"
                  className="btn btn-primary py-3 d-flex align-items-center justify-content-center gap-2 fw-semibold shadow-sm"
                >
                  <PlusCircle size={20} /> Add New Product
                </Link>
                <Link
                  to="/admin/products"
                  className="btn btn-outline-dark py-3 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                >
                  <List size={20} /> Manage Inventory
                </Link>
                <Link
                  to="/admin/sales/create"
                  className="btn btn-outline-success py-3 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                >
                  <ShoppingCart size={20} /> Record New Sale
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
