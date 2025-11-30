import { useEffect, useState } from "react";
import axios from "axios";
import AdminSidebar from "../components/AdminSidebar";

export default function Profile() {
  const [user, setUser] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    axios
      .get("/api/users/profile", { withCredentials: true })
      .then((res) => setUser({ ...user, ...res.data }))
      .catch(() => setMessage("Failed to load profile"));
  }, []);

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    axios
      .put("/api/users/profile", user, { withCredentials: true })
      .then(() => setMessage("Profile updated successfully"))
      .catch(() => setMessage("Update failed"));
  };

  return (
    <div className="profile-container">
     

      {/* WRAP THE CONTENT AND CENTER IT */}
      <div className="profile-wrapper">
        <div className="profile-card">
          <h2 className="profile-header">
            <i className="bi bi-person-circle"></i> My Profile
          </h2>

          {message && <p className="profile-message">{message}</p>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label><i className="bi bi-person"></i> Name</label>
              <input type="text" name="name" value={user.name} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label><i className="bi bi-person-badge"></i> Username</label>
              <input type="text" name="username" value={user.username} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label><i className="bi bi-envelope"></i> Email</label>
              <input type="email" name="email" value={user.email} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label><i className="bi bi-lock"></i> New Password</label>
              <input
                type="password"
                name="password"
                placeholder="Leave blank to keep current"
                value={user.password}
                onChange={handleChange}
              />
            </div>

            <button className="profile-save-btn" type="submit">
              <i className="bi bi-save"></i> Save Changes
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
