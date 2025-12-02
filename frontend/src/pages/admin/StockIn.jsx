import { useState, useEffect } from "react";
import axios from "axios";
import {
  Package,
  Truck,
  Hash,
  FileText,
  Calendar,
  Save,
  ArrowDownCircle,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

export default function StockIn() {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [message, setMessage] = useState({ type: "", text: "" }); // Alert state
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    product: "",
    supplier: "",
    quantity: "",
    invoice: "",
    date: new Date().toISOString().slice(0, 10),
    notes: "",
  });

  const token = JSON.parse(localStorage.getItem("userInfo"))?.token;

  // Load products + suppliers
  useEffect(() => {
    const loadData = async () => {
      try {
        const { data: productData } = await axios.get(
          "http://localhost:5000/api/products",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const { data: supplierData } = await axios.get(
          "http://localhost:5000/api/suppliers",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setProducts(productData.products || []);
        // Handle various API response structures for suppliers
        setSuppliers(
          supplierData.suppliers || supplierData.products || supplierData || []
        );
      } catch (err) {
        console.error("Load error:", err);
      }
    };

    if (token) loadData();
  }, [token]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await axios.post(
        "http://localhost:5000/api/inventory/stockin",
        {
          product: form.product,
          supplier: form.supplier,
          quantity: Number(form.quantity),
          invoice: form.invoice,
          date: form.date,
          notes: form.notes,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({ type: "success", text: "Stock-In recorded successfully!" });

      setForm({
        product: "",
        supplier: "",
        quantity: "",
        invoice: "",
        date: new Date().toISOString().slice(0, 10),
        notes: "",
      });

      // Clear message after 3 seconds
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (err) {
      console.error("Error:", err);
      setMessage({
        type: "danger",
        text: "Failed to record stock-in. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card shadow border-0">
            {/* Header - Green for "Stock In" */}
            <div className="card-header bg-success text-white py-3">
              <h4 className="mb-0 d-flex align-items-center gap-2">
                <ArrowDownCircle size={24} /> Stock In Entry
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

              <form onSubmit={submit}>
                <div className="row g-3">
                  {/* Product Select */}
                  <div className="col-md-6">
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
                      >
                        <option value="">-- Choose Product --</option>
                        {products.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.name} (Current Stock: {p.stock})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Supplier Select */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Supplier</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <Truck size={18} />
                      </span>
                      <select
                        className="form-select"
                        name="supplier"
                        value={form.supplier}
                        onChange={handleChange}
                        required
                      >
                        <option value="">-- Choose Supplier --</option>
                        {suppliers.map((s) => (
                          <option key={s._id} value={s._id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Quantity */}
                  <div className="col-md-4">
                    <label className="form-label fw-bold">
                      Quantity Received
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <Hash size={18} />
                      </span>
                      <input
                        type="number"
                        className="form-control"
                        name="quantity"
                        value={form.quantity}
                        onChange={handleChange}
                        required
                        min="1"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  {/* Invoice */}
                  <div className="col-md-4">
                    <label className="form-label fw-bold">Invoice #</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <FileText size={18} />
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        name="invoice"
                        value={form.invoice}
                        onChange={handleChange}
                        placeholder="Optional"
                      />
                    </div>
                  </div>

                  {/* Date */}
                  <div className="col-md-4">
                    <label className="form-label fw-bold">Date Received</label>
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

                  {/* Notes */}
                  <div className="col-12">
                    <label className="form-label fw-bold">
                      Notes / Remarks
                    </label>
                    <textarea
                      className="form-control"
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      rows="3"
                      placeholder="Any additional details..."
                    ></textarea>
                  </div>

                  {/* Submit Button */}
                  <div className="col-12 mt-4">
                    <button
                      className="btn btn-success w-100 py-2 fw-bold shadow-sm"
                      type="submit"
                      disabled={loading}
                    >
                      {loading ? (
                        <span>Processing...</span>
                      ) : (
                        <span className="d-flex align-items-center justify-content-center gap-2">
                          <Save size={20} /> Save Stock In
                        </span>
                      )}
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
