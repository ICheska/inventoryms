import { Link, useLocation, useNavigate } from "react-router-dom";
import React, { useState, useEffect } from "react";
import "bootstrap-icons/font/bootstrap-icons.css";
import "../components/sidebar.css";

export default function UserSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  );

  const location = useLocation();
  const navigate = useNavigate();

  // Close sidebar when route changes (mobile)
  useEffect(() => {
    if (window.innerWidth <= 768) {
      setIsOpen(false);
    }
  }, [location.pathname]);

  // Dark mode toggle
  useEffect(() => {
    if (darkMode) document.body.classList.add("dark-mode");
    else document.body.classList.remove("dark-mode");

    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  // Desktop expand / collapse logic
  const sidebarClass =
    window.innerWidth > 768
      ? isOpen
        ? "user-sidebar expanded"
        : "user-sidebar"
      : `user-sidebar ${isOpen ? "mobile-open" : ""}`;

  // LOGOUT HANDLER
  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to log out?");
    if (!confirmLogout) return;

    localStorage.removeItem("userInfo");
    navigate("/login");
  };

  return (
    <>
      {/* TOP NAV */}
      <div className="user-topnav">
        <button className="user-hamburger" onClick={() => setIsOpen(!isOpen)}>
          <i className={`bi ${isOpen ? "bi-x-lg" : "bi-list"}`}></i>
        </button>

        <span className="user-topbrand">User Panel</span>
      </div>

      {/* SIDEBAR */}
      <div className={sidebarClass}>
        <div className="sidebar-logo">
          <i className="bi bi-person-circle"></i>
          <span className="logo-text">User Panel</span>
        </div>

        <ul className="sidebar-links">
          <li>
            <Link className="menu-item" to="/user-dashboard">
              <i className="bi bi-speedometer2"></i>
              <span>Dashboard</span>
            </Link>
          </li>

          <li>
            <Link className="menu-item" to="/user/products">
              <i className="bi bi-box-seam"></i>
              <span>Product Management</span>
            </Link>
          </li>

          <li>
            <Link className="menu-item" to="/user/inventory">
              <i className="bi bi-graph-up-arrow"></i>
              <span>Inventory</span>
            </Link>
          </li>

          <li>
            <Link className="menu-item" to="/user/stock-received">
              <i className="bi bi-arrow-down-circle"></i>
              <span>Stock Received</span>
            </Link>
          </li>
        </ul>

        {/* DARK MODE */}
        <div className="darkmode-section">
          <div className="toggle-label">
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
        </div>

        {/* LOGOUT BUTTON */}
        <button className="logout-btn" onClick={handleLogout}>
          <i className="bi bi-box-arrow-right"></i>
          <span>Logout</span>
        </button>
      </div>
    </>
  );
}
