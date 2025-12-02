import { useEffect, useState } from "react";
import axios from "axios";
import {
  UserCircle,
  User,
  Mail,
  Lock,
  Save,
  CheckCircle,
  AlertCircle,
  Shield,
} from "lucide-react";

export default function Profile() {
  const [user, setUser] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  // Get Token
  const token = JSON.parse(localStorage.getItem("userInfo"))?.token;

  // Load Profile Data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:5000/api/users/profile",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        // Pre-fill form (excluding password)
        setUser({
          name: data.name || "",
          username: data.username || "",
          email: data.email || "",
          password: "",
        });
      } catch (error) {
        console.error(error);
        setMessage({ type: "danger", text: "Failed to load user profile." });
      }
    };

    if (token) fetchProfile();
  }, [token]);

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const { data } = await axios.put(
        "http://localhost:5000/api/users/profile",
        user,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({ type: "success", text: "Profile updated successfully!" });

      // Update local storage if name/email changed (optional, depends on your app logic)
      const userInfo = JSON.parse(localStorage.getItem("userInfo"));
      if (userInfo) {
        userInfo.name = data.name;
        userInfo.email = data.email;
        localStorage.setItem("userInfo", JSON.stringify(userInfo));
      }

      // Clear success message after 3 seconds
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      console.error(error);
      setMessage({
        type: "danger",
        text:
          error.response?.data?.message || "Update failed. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-lg-6 col-md-8">
          <div className="card shadow border-0">
            {/* Header */}
            <div className="card-header bg-primary text-white py-3">
              <h4 className="mb-0 d-flex align-items-center gap-2">
                <UserCircle size={24} /> My Profile
              </h4>
            </div>

            <div className="card-body p-4">
              {/* Alert Message */}
              {message.text && (
                <div
                  className={`alert alert-${message.type} d-flex align-items-center gap-2`}
                  role="alert"
                >
                  {message.type === "success" ? (
                    <CheckCircle size={18} />
                  ) : (
                    <AlertCircle size={18} />
                  )}
                  {message.text}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Name */}
                <div className="mb-3">
                  <label className="form-label fw-bold">Full Name</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light">
                      <User size={18} />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      name="name"
                      value={user.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Username */}
                <div className="mb-3">
                  <label className="form-label fw-bold">Username</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light">
                      <Shield size={18} />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      name="username"
                      value={user.username}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="mb-3">
                  <label className="form-label fw-bold">Email Address</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light">
                      <Mail size={18} />
                    </span>
                    <input
                      type="email"
                      className="form-control"
                      name="email"
                      value={user.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="mb-4">
                  <label className="form-label fw-bold">New Password</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light">
                      <Lock size={18} />
                    </span>
                    <input
                      type="password"
                      className="form-control"
                      name="password"
                      placeholder="Leave blank to keep current password"
                      value={user.password}
                      onChange={handleChange}
                    />
                  </div>
                  <small className="text-muted">
                    Only enter a password if you want to change it.
                  </small>
                </div>

                {/* Submit Button */}
                <button
                  className="btn btn-primary w-100 py-2 fw-bold shadow-sm"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? (
                    <span>Updating...</span>
                  ) : (
                    <span className="d-flex align-items-center justify-content-center gap-2">
                      <Save size={20} /> Save Changes
                    </span>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
