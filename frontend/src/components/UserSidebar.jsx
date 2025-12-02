import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../components/sidebar.css"; // Imports the unique User CSS

import {
  Menu,
  LayoutDashboard,
  Package,
  ArrowDownCircle,
  Repeat,
  ShoppingCart,
  LogOut,
  History,
  X,
} from "lucide-react";

export default function UserSidebar() {
  const [collapsed, setCollapsed] = useState(true);
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  );

  const location = useLocation();
  const navigate = useNavigate();

  // Auto-collapse on mobile navigation
  useEffect(() => {
    if (window.innerWidth <= 768) {
      setCollapsed(true);
    }
  }, [location.pathname]);

  // Dark Mode Logic
  useEffect(() => {
    if (darkMode) document.body.classList.add("dark-mode");
    else document.body.classList.remove("dark-mode");
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      localStorage.removeItem("userInfo");
      navigate("/login");
    }
  };

  const toggleSidebar = () => setCollapsed(!collapsed);

  return (
    <>
      {/* SIDEBAR CONTAINER (Unique Class: user-sidebar) */}
      <aside className={`user-sidebar ${collapsed ? "collapsed" : ""}`}>
        {/* HEADER */}
        <div className="user-sidebar-header">
          {/* Toggle Button */}
          <button className="user-toggle-btn" onClick={toggleSidebar}>
            {!collapsed && window.innerWidth <= 768 ? (
              <X size={20} />
            ) : (
              <Menu size={20} />
            )}
          </button>

          {/* Logo Text */}
          {!collapsed && <span className="user-logo-text">Cashier Panel</span>}
        </div>

        {/* MENU LINKS (Unique Class: user-sidebar-menu) */}
        <ul className="user-sidebar-menu">
          <li>
            <Link to="/user-dashboard" className="user-menu-item">
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </Link>
          </li>

          <li>
            <Link to="/user/products" className="user-menu-item">
              <Package size={20} />
              <span>Products</span>
            </Link>
          </li>

          <li>
            <Link to="/user/stock-received" className="user-menu-item">
              <ArrowDownCircle size={20} />
              <span>Stock Received</span>
            </Link>
          </li>

          <li>
            <Link to="/user/stock-movements" className="user-menu-item">
              <Repeat size={20} />
              <span>Stock Movements</span>
            </Link>
          </li>

          <li>
            <Link to="/user/create-sales" className="user-menu-item">
              <ShoppingCart size={20} />
              <span>Create Sales</span>
            </Link>
          </li>

          <li>
            <Link to="/user/sales/history" className="user-menu-item">
              <History size={20} />
              <span>Sales History</span>
            </Link>
          </li>
        </ul>

        {/* LOGOUT */}
        <button className="user-logout-btn" onClick={handleLogout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>

        {/* DARK MODE TOGGLE */}
        <div className="user-darkmode-section">
          <span className="user-darkmode-text">Dark Mode</span>

          <label className="user-switch">
            <input
              type="checkbox"
              checked={darkMode}
              onChange={() => setDarkMode(!darkMode)}
            />
            <span className="user-slider"></span>
          </label>
        </div>
      </aside>
    </>
  );
}
