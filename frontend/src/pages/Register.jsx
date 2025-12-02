import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, Eye, EyeOff, Warehouse, Shield } from "lucide-react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Auth.css";

export default function Register() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/auth/register", form);
      alert("Registration successful! Please login.");
      navigate("/login");
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Registration failed!");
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
            <h2>Join IMS</h2>
            <p className="text-white-50 mb-0">
              Create your account to get started.
            </p>
          </div>

          {/* RIGHT: FORM */}
          <div className="col-md-6 auth-form-side">
            <div className="mb-4">
              <h3 className="fw-bold text-dark">Register</h3>
              <p className="text-muted small">Fill in your details below.</p>
            </div>

            <form onSubmit={handleSubmit}>
              {/* NAME */}
              <div className="mb-3">
                <div className="input-group">
                  <span className="input-group-text">
                    <User size={18} />
                  </span>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    placeholder="Full Name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div className="mb-3">
                <div className="input-group">
                  <span className="input-group-text">
                    <Mail size={18} />
                  </span>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="mb-3">
                <div className="input-group">
                  <span className="input-group-text">
                    <Lock size={18} />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    className="form-control"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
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

              {/* ROLE */}
              <div className="mb-4">
                <div className="input-group">
                  <span className="input-group-text">
                    <Shield size={18} />
                  </span>
                  <select
                    name="role"
                    className="form-select"
                    value={form.role}
                    onChange={handleChange}
                    required
                    style={{ cursor: "pointer" }}
                  >
                    <option value="" disabled>
                      Select Role
                    </option>
                    <option value="Admin">Admin</option>
                    <option value="User">Employee</option>
                  </select>
                </div>
              </div>

              {/* BUTTON */}
              <button className="btn btn-primary w-100 shadow-sm" type="submit">
                Register
              </button>
            </form>

            <div className="text-center mt-4">
              <span className="text-muted small">
                Already have an account?{" "}
              </span>
              <Link to="/login" className="fw-bold">
                Login here
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
