import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import "./AdminSidebar.css";


import {
  Menu,
  X,
  LayoutDashboard,
  Package,
  PlusCircle,
  Users,
  Receipt,
  BarChart3,
  LogOut,
  Repeat
} from "lucide-react";

export default function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(true);
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  );
  const location = useLocation();

  // Auto-collapse on mobile when changing pages
  useEffect(() => {
    if (window.innerWidth <= 768) {
      setCollapsed(true);
    }
  }, [location.pathname]);

  // Apply dark mode
  useEffect(() => {
    if (darkMode) document.body.classList.add("dark-mode");
    else document.body.classList.remove("dark-mode");

    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("userInfo");
      window.location.href = "/login";
    }
  };

  return (

    <>

      {/* HAMBURGER BUTTON */}
      <div className="admin-top-controls">
        <button
          className="admin-hamburger"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <Menu size={26} /> : <X size={26} />}
        </button>
      </div>



      {/* SIDEBAR */}
      <aside className={`admin-sidebar ${collapsed ? "collapsed" : ""}`}>
        {/* LOGO */}
        <div className="admin-sidebar-logo">
          <Package size={22} />
          {!collapsed && <span>IMS Cosmetics</span>}
        </div>

        {/* MENU */}
        <ul className="admin-sidebar-menu">

         <li>
          <Link to="/profile">
            <i className="icon-user"></i>  My Profile
          </Link>
        </li>


          <li>
            <Link to="/admin/dashboard" className="admin-menu-item">
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </Link>
          </li>

          <li>
            <Link to="/admin/products" className="admin-menu-item">
              <Package size={20} />
              <span>Manage Products</span>
            </Link>
          </li>

          <li>
            <Link to="/admin/add" className="admin-menu-item">
              <PlusCircle size={20} />
              <span>Add Product</span>
            </Link>
          </li>

          <li>
            <Link to="/admin/accounts" className="admin-menu-item">
              <Users size={20} />
              <span>Manage Accounts</span>
            </Link>
          </li>

          <li>
            <Link to="/admin/sales/create" className="admin-menu-item">
              <Receipt size={20} />
              <span>Create Sales</span>
            </Link>
          </li>

          <li>
            <Link to="/admin/sales/history" className="admin-menu-item">
              <BarChart3 size={20} />
              <span>Sales History</span>
            </Link>
          </li>

          <li>
            <Link className="menu-item" to="/admin/inventory">
              <Repeat size={20} />
              <span>Stock Movements</span>
            </Link>
          </li>

          <Link to="/admin/suppliers">Suppliers</Link>

        </ul>

 


        {/* LOGOUT */}
        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>

        {/* DARK MODE TOGGLE */}
        <div className="admin-darkmode-section">
          <span className="darkmode-text">Dark Mode</span>

          <label className="switch">
            <input
              type="checkbox"
              checked={darkMode}
              onChange={() => setDarkMode(!darkMode)}
            />
            <span className="slider"></span>
          </label>
        </div>
      </aside>
    </>
  );
}
