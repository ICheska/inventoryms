import { useState, useEffect } from "react";
import axios from "axios";
import {
  Package,
  Hash,
  User,
  FileText,
  Calendar,
  LogOut,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

export default function StockOut() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" }); // Alert state

  const [form, setForm] = useState({
    product: "",
    quantity: "",
    releasedTo: "",
    purpose: "",
    date: new Date().toISOString().slice(0, 10),
  });

  const token = JSON.parse(localStorage.getItem("userInfo"))?.token;

  // Load products
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/products", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setProducts(Array.isArray(res.data.products) ? res.data.products : []);
      } catch (err) {
        console.error("Error loading products:", err);
        setMessage({ type: "danger", text: "Failed to load products." });
      } finally {
        setLoadingProducts(false);
      }
    };

    if (token) loadProducts();
  }, [token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    // 1. Find the selected product to check stock
    const selected = products.find((p) => p._id === form.product);
    if (!selected) {
      setMessage({ type: "danger", text: "Invalid product selected." });
      return;
    }

    // 2. Client-side Stock Check
    if (Number(form.quantity) > selected.stock) {
      setMessage({
        type: "warning",
        text: `Insufficient stock! You only have ${selected.stock} available.`,
      });
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/api/inventory/stockout",
        {
          product: form.product,
          quantity: Number(form.quantity),
          releasedTo: form.releasedTo,
          purpose: form.purpose,
          date: form.date,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Success Message
      setMessage({ type: "success", text: "Stock-Out recorded successfully!" });

      // Reset Form
      setForm({
        product: "",
        quantity: "",
        releasedTo: "",
        purpose: "",
        date: new Date().toISOString().slice(0, 10),
      });

      // Clear success message after 3 seconds
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (err) {
      console.error("Stock-out error:", err);
      setMessage({
        type: "danger",
        text: err.response?.data?.message || "Failed to record stock-out.",
      });
    }
  };

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card shadow border-0">
            {/* Header - Red for "Out" */}
            <div className="card-header bg-danger text-white py-3">
              <h4 className="mb-0 d-flex align-items-center gap-2">
                <LogOut size={24} /> Stock Out Entry
              </h4>
            </div>

            <div className="card-body p-4">
              {/* Alerts */}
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

              <form onSubmit={submit}>
                <div className="row g-3">
                  {/* Product Select */}
                  <div className="col-md-7">
                    <label className="form-label fw-bold">Product</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <Package size={18} />
                      </span>
                      <select
                        className="form-select"
                        name="product"
                        value={form.product}
                        onChange={handleChange}
                        required
                        disabled={loadingProducts}
                      >
                        <option value="">
                          {loadingProducts
                            ? "Loading..."
                            : "-- Choose Product --"}
                        </option>
                        {products.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.name} (Available: {p.stock})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Quantity */}
                  <div className="col-md-5">
                    <label className="form-label fw-bold">
                      Quantity to Release
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <Hash size={18} />
                      </span>
                      <input
                        type="number"
                        className="form-control"
                        name="quantity"
                        min="1"
                        value={form.quantity}
                        onChange={handleChange}
                        required
                        placeholder="0"
                      />
                    </div>
                  </div>

                  {/* Released To */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Released To</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <User size={18} />
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        name="releasedTo"
                        value={form.releasedTo}
                        onChange={handleChange}
                        required
                        placeholder="Name / Dept / Client"
                      />
                    </div>
                  </div>

                  {/* Date */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Date Released</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <Calendar size={18} />
                      </span>
                      <input
                        type="date"
                        className="form-control"
                        name="date"
                        value={form.date}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  {/* Purpose */}
                  <div className="col-12">
                    <label className="form-label fw-bold">
                      Purpose / Remarks
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <FileText size={18} />
                      </span>
                      <textarea
                        className="form-control"
                        name="purpose"
                        value={form.purpose}
                        onChange={handleChange}
                        required
                        rows="3"
                        placeholder="Reason for releasing this stock..."
                      ></textarea>
                    </div>
                  </div>

                  {/* Submit Button - Red */}
                  <div className="col-12 mt-4">
                    <button
                      className="btn btn-danger w-100 py-2 fw-bold shadow-sm"
                      type="submit"
                    >
                      <LogOut size={20} className="me-2" /> Confirm Stock Out
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
