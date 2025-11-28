import { Link, useNavigate } from "react-router-dom";
import "../components/Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("userInfo"));

  const handleLogout = () => {
    localStorage.removeItem("userInfo");
    navigate("/login");
  };

  return (
    <nav className="top-navbar">
      <div className="brand">💄 IMS Cosmetics</div>

      <div className="nav-links">
        {!user ? (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        ) : (
          <>
            {user.role === "Admin" && (
              <Link to="/admin/dashboard">Admin Dashboard</Link>
            )}

            {user.role === "User" && (
              <Link to="/user-dashboard">User Dashboard</Link>
            )}

            <button onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}
