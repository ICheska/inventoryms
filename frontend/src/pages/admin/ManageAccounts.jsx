import { useState, useEffect } from "react";
import axios from "axios";
import "./ManageAccounts.css";

export default function ManageAccounts() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const user = JSON.parse(localStorage.getItem("userInfo"));

  const fetchUsers = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/auth/users", {
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      setUsers(data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setError("Failed to fetch users.");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user || user.role !== "Admin") {
      setError("Access denied. Admins only.");
      setLoading(false);
      return;
    }
    fetchUsers();
    // eslint-disable-next-line
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/auth/users/${id}`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      setUsers(users.filter((u) => u._id !== id));
    } catch (err) {
      console.error("Failed to delete user:", err);
      alert("Failed to delete user.");
    }
  };

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Manage Accounts</h2>
        <span className="badge bg-primary">Total Users: {users.length}</span>
      </div>

      {loading && <div className="alert alert-info">Loading users...</div>}

      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && users.length === 0 && (
        <div className="alert alert-warning">No users found.</div>
      )}

      {!loading && !error && users.length > 0 && (
        <div className="table-responsive-wrapper">
          <table className="table table-hover table-striped shadow-sm">
            <thead className="table-dark">
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>

            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td data-label="Name">
                    <div className="fw-bold">{u.name}</div>
                  </td>
                  <td data-label="Email">{u.email}</td>
                  <td data-label="Role">
                    <span
                      className={`badge ${
                        u.role === "Admin" ? "bg-success" : "bg-secondary"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td data-label="Actions" className="text-md-end">
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(u._id)}
                    >
                      <i className="bi bi-trash"></i> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
