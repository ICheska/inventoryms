import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import {
  Package,
  Tag,
  DollarSign,
  Layers,
  FileText,
  Image as ImageIcon,
  Upload,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";

export default function AddProduct() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("userInfo"));

  // Form State
  const [form, setForm] = useState({
    name: "",
    brand: "",
    price: "",
    stock: "",
    description: "",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null); // For image preview
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Handle Text Inputs
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handle Image Selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file)); // Create preview URL
    }
  };

  // Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    const data = new FormData();
    Object.keys(form).forEach((key) => data.append(key, form[key]));
    if (image) data.append("image", image);

    try {
      await axios.post("http://localhost:5000/api/products", data, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${user?.token}`,
        },
      });

      setMessage({ type: "success", text: "Product added successfully!" });

      // Delay navigation slightly so user sees success message
      setTimeout(() => {
        navigate("/admin/products");
      }, 1500);
    } catch (err) {
      console.error(err);
      setMessage({
        type: "danger",
        text:
          err.response?.data?.message ||
          "Failed to add product. Please try again.",
      });
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          {/* Back Button */}
          <Link
            to="/admin/products"
            className="btn btn-outline-secondary mb-3 btn-sm d-inline-flex align-items-center gap-1"
          >
            <ArrowLeft size={16} /> Back to Products
          </Link>

          <div className="card shadow border-0">
            <div className="card-header bg-primary text-white py-3">
              <h4 className="mb-0 d-flex align-items-center gap-2">
                <Package size={22} /> Add New Product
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

              <form onSubmit={handleSubmit} encType="multipart/form-data">
                <div className="row g-3">
                  {/* Product Name */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Product Name</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <Package size={18} />
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        placeholder="e.g. Matte Lipstick"
                      />
                    </div>
                  </div>

                  {/* Brand */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Brand</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <Tag size={18} />
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        name="brand"
                        value={form.brand}
                        onChange={handleChange}
                        placeholder="e.g. L'Oreal"
                      />
                    </div>
                  </div>

                  {/* Price */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Price (₱)</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <DollarSign size={18} />
                      </span>
                      <input
                        type="number"
                        className="form-control"
                        name="price"
                        value={form.price}
                        onChange={handleChange}
                        required
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  {/* Stock */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Initial Stock</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <Layers size={18} />
                      </span>
                      <input
                        type="number"
                        className="form-control"
                        name="stock"
                        value={form.stock}
                        onChange={handleChange}
                        required
                        min="0"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div className="col-12">
                    <label className="form-label fw-bold">Description</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <FileText size={18} />
                      </span>
                      <textarea
                        className="form-control"
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        rows="3"
                        placeholder="Enter product details..."
                      ></textarea>
                    </div>
                  </div>

                  {/* Image Upload */}
                  <div className="col-12">
                    <label className="form-label fw-bold">Product Image</label>
                    <div className="card bg-light border-dashed p-3 text-center">
                      {preview ? (
                        <div className="mb-3">
                          <img
                            src={preview}
                            alt="Preview"
                            className="img-thumbnail"
                            style={{ maxHeight: "200px", objectFit: "contain" }}
                          />
                        </div>
                      ) : (
                        <div className="text-muted mb-3">
                          <ImageIcon size={40} strokeWidth={1.5} />
                          <p className="small mb-0">No image selected</p>
                        </div>
                      )}

                      <div className="input-group">
                        <input
                          type="file"
                          className="form-control"
                          accept="image/*"
                          onChange={handleImageChange}
                          required
                        />
                        <span className="input-group-text bg-white">
                          <Upload size={18} />
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="col-12 mt-4">
                    <button
                      className="btn btn-primary w-100 py-2 fw-bold shadow-sm"
                      type="submit"
                      disabled={loading}
                    >
                      {loading ? (
                        <>Processing...</>
                      ) : (
                        <>
                          <Package size={20} className="me-2" /> Add Product
                        </>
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
