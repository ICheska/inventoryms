import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, Warehouse } from "lucide-react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Auth.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post(
        "http://localhost:5000/api/auth/login",
        { email, password }
      );

      localStorage.setItem("token", data.token);
      localStorage.setItem("userInfo", JSON.stringify(data));

      alert(`Welcome, ${data.name}!`);
      navigate(data.role === "Admin" ? "/admin/dashboard" : "/user-dashboard");
    } catch {
      alert("Invalid login credentials");
    }
  };

  return (
    <div className="container-fluid auth-container">
      <div className="card shadow-lg border-0">
        <div className="row g-0">
          {/* LEFT: BRANDING */}
          <div className="col-md-6 auth-brand-side">
            <div className="logo-circle">
              <Warehouse size={36} />
            </div>
            <h2>IMS Cosmetics</h2>
            <p className="text-white-50 mb-0">Inventory Management System</p>
          </div>

          {/* RIGHT: FORM */}
          <div className="col-md-6 auth-form-side">
            <div className="mb-4">
              <h3 className="fw-bold text-dark">Welcome Back!</h3>
              <p className="text-muted small">
                Please login to access your dashboard.
              </p>
            </div>

            <form onSubmit={handleLogin}>
              {/* EMAIL */}
              <div className="mb-3">
                <label className="form-label text-muted small fw-bold">
                  Email Address
                </label>
                <div className="input-group">
                  <span className="input-group-text">
                    <Mail size={18} />
                  </span>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="mb-4">
                <label className="form-label text-muted small fw-bold">
                  Password
                </label>
                <div className="input-group">
                  <span className="input-group-text">
                    <Lock size={18} />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    className="form-control"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    className="btn"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* BUTTON */}
              <button className="btn btn-primary w-100 shadow-sm" type="submit">
                Login
              </button>
            </form>

            <div className="text-center mt-4">
              <span className="text-muted small">Don't have an account? </span>
              <Link to="/register" className="fw-bold">
                Register here
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
