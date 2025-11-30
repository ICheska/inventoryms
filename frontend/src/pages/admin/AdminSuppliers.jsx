import { useState, useEffect } from "react";
import axios from "axios";

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    contact: "",
    email: "",
    address: ""
  });

  const token = JSON.parse(localStorage.getItem("userInfo"))?.token;

  // Load suppliers
  const loadSuppliers = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/suppliers", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSuppliers(data);
    } catch (err) {
      console.log("Error loading suppliers:", err);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  // Input update
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Submit form
  const addSupplier = async (e) => {
    e.preventDefault();

    try {
      await axios.post("http://localhost:5000/api/suppliers",
        {
          name: form.name,
          contact: form.contact,
          email: form.email,
          address: form.address,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

       

      alert("Supplier added!");
      setForm({ name: "", contact: "", email: "", address: "" });
      loadSuppliers();
    } catch (err) {
      console.log("Error adding supplier:", err);
      alert("Failed to add supplier");
    }
  };

  return (
    <div className="container mt-4">
      <h2>📦 Suppliers</h2>

      {/* ADD SUPPLIER FORM */}
      <form onSubmit={addSupplier} className="border p-3 rounded mb-4">
        <h5>Add New Supplier</h5>

        <div className="mb-2">
          <label>Name</label>
          <input
            type="text"
            className="form-control"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-2">
          <label>Contact</label>
          <input
            type="text"
            className="form-control"
            name="contact"
            value={form.contact}
            onChange={handleChange}
          />
        </div>

        <div className="mb-2">
          <label>Email</label>
          <input
            type="email"
            className="form-control"
            name="email"
            value={form.email}
            onChange={handleChange}
          />
        </div>

        <div className="mb-2">
          <label>Address</label>
          <input
            type="text"
            className="form-control"
            name="address"
            value={form.address}
            onChange={handleChange}
          />
        </div>

        <button className="btn btn-primary" type="submit">
          Save Supplier
        </button>
      </form>

      {/* SUPPLIER LIST */}
      <h5>Supplier List</h5>
      <table className="table table-bordered table-striped mt-2">
        <thead>
          <tr>
            <th>Name</th>
            <th>Contact</th>
            <th>Email</th>
            <th>Address</th>
          </tr>
        </thead>
        <tbody>
          {suppliers.length === 0 ? (
            <tr>
              <td colSpan="4" className="text-center">
                No suppliers found.
              </td>
            </tr>
          ) : (
            suppliers.map((s) => (
              <tr key={s._id}>
                <td>{s.name}</td>
                <td>{s.contact}</td>
                <td>{s.email}</td>
                <td>{s.address}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
