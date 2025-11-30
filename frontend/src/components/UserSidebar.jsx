import { Link, useLocation, useNavigate } from "react-router-dom";
import React, { useState, useEffect } from "react";
import "bootstrap-icons/font/bootstrap-icons.css";
import "../components/sidebar.css";

// ICONS
import {
  LayoutDashboard,
  Package,
  BarChart,
  ArrowDownCircle,
  Repeat,
  ShoppingCart,
  User,
  LogOut
} from "lucide-react";

export default function UserSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  );

  const location = useLocation();
  const navigate = useNavigate();

  // Close sidebar on route change (mobile)
  useEffect(() => {
    if (window.innerWidth <= 768) setIsOpen(false);
  }, [location.pathname]);

  // Apply dark mode
  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  const sidebarClass =
    window.innerWidth > 768
      ? isOpen
        ? "user-sidebar expanded"
        : "user-sidebar"
      : `user-sidebar ${isOpen ? "mobile-open" : ""}`;

  const handleLogout = () => {
    if (!window.confirm("Are you sure you want to log out?")) return;
    localStorage.removeItem("userInfo");
    navigate("/login");
  };

  return (
    <>
      {/* TOP NAV (Mobile) */}
      <div className="user-topnav">
        <button className="user-hamburger" onClick={() => setIsOpen(!isOpen)}>
          <i className={`bi ${isOpen ? "bi-x-lg" : "bi-list"}`}></i>
        </button>

        <span className="user-topbrand">User Panel</span>
      </div>

      {/* SIDEBAR */}
      <aside className={sidebarClass}>
        <div className="sidebar-logo">
          <User size={30} />
          <span className="logo-text">Cashier</span>
        </div>

        <ul className="sidebar-links">
          <li>
            <Link className="menu-item" to="/user-dashboard">
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </Link>
          </li>

          <li>
            <Link className="menu-item" to="/user/products">
              <Package size={20} />
              <span>Products</span>
            </Link>
          </li>

        {/*}  <li>
            <Link className="menu-item" to="/user/inventory">
              <BarChart size={20} />
              <span>Inventory</span>
            </Link>
          </li>
*/}
          <li>
            <Link className="menu-item" to="/user/stock-received">
              <ArrowDownCircle size={20} />
              <span>Stock Received</span>
            </Link>
          </li>

          <li>
            <Link className="menu-item" to="/user/stock-movements">
              <Repeat size={20} />
              <span>Stock Movements</span>
            </Link>
          </li>

          <li>
            <Link className="menu-item" to="/user/create-sales">
              <ShoppingCart size={20} />
              <span>Create Sales</span>
            </Link>
          </li>

            <li>
            <Link className="menu-item" to="/user/sales/history">
              <ShoppingCart size={20} />
              <span>Sales History</span>
            </Link>
          </li>
        </ul>

        {/* DARK MODE */}
        <div className="darkmode-section">
          <span>{isOpen && window.innerWidth > 768 ? "Dark Mode" : ""}</span>
          <label className="switch">
            <input
              type="checkbox"
              checked={darkMode}
              onChange={() => setDarkMode(!darkMode)}
            />
            <span className="slider"></span>
          </label>
        </div>

        {/* LOGOUT */}
        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </aside>
    </>
  );
}
