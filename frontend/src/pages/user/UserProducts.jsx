import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  Search,
  Package,
  Plus,
  Filter,
  Image as ImageIcon,
} from "lucide-react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./UserProducts.css"; // Ensure you saved the CSS file I sent previously

export default function UserProducts() {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // --- LOAD PRODUCTS ---
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const { data } = await axios.get("http://localhost:5000/api/products", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        // Handle different API response structures (data.products or just data)
        const productList = data.products || data || [];
        setProducts(productList);
        setFiltered(productList);
        setLoading(false);
      } catch (err) {
        console.error("Product load error:", err);
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  // --- SEARCH FILTER ---
  useEffect(() => {
    setFiltered(
      products.filter((p) =>
        p.name?.toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [search, products]);

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <Package className="text-primary" /> Product Catalog
          </h2>
          <p className="text-muted mb-0">Browse products and manage stock.</p>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-3">
          <div className="input-group">
            <span className="input-group-text bg-white border-end-0">
              <Search size={18} className="text-muted" />
            </span>
            <input
              type="text"
              className="form-control border-start-0"
              placeholder="Search products by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="btn btn-primary">
              <Filter size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* PRODUCT GRID */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted mt-2">Loading products...</p>
        </div>
      ) : (
        <div className="row g-4">
          {filtered.length === 0 ? (
            <div className="col-12 text-center py-5">
              <p className="text-muted fs-5">
                No products found matching "{search}".
              </p>
            </div>
          ) : (
            filtered.map((product) => (
              <div key={product._id} className="col-sm-6 col-md-4 col-lg-3">
                <div className="card h-100 border-0 shadow-sm product-card">
                  {/* IMAGE CONTAINER */}
                  <div
                    className="position-relative bg-light rounded-top d-flex align-items-center justify-content-center overflow-hidden"
                    style={{ height: "200px" }}
                  >
                    {product.image ? (
                      <img
                        src={`http://localhost:5000/uploads/${product.image}`}
                        alt={product.name}
                        className="w-100 h-100"
                        style={{ objectFit: "cover" }}
                      />
                    ) : (
                      <div className="text-muted d-flex flex-column align-items-center">
                        <ImageIcon size={40} className="mb-2 opacity-50" />
                        <small>No Image</small>
                      </div>
                    )}

                    {/* Floating Badge for Low Stock */}
                    {product.quantity < 10 && (
                      <div className="position-absolute top-0 end-0 m-2">
                        <span
                          className={`badge ${
                            product.quantity === 0
                              ? "bg-danger"
                              : "bg-warning text-dark"
                          }`}
                        >
                          {product.quantity === 0
                            ? "Out of Stock"
                            : "Low Stock"}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* CARD BODY */}
                  <div className="card-body d-flex flex-column">
                    <div className="mb-2">
                      <small
                        className="text-uppercase text-muted fw-bold"
                        style={{ fontSize: "0.7rem" }}
                      >
                        {product.category || "Uncategorized"}
                      </small>
                      <h5
                        className="card-title fw-bold text-dark mb-1 text-truncate"
                        title={product.name}
                      >
                        {product.name}
                      </h5>
                      <p className="card-text text-muted small mb-2">
                        Brand: {product.brand || "N/A"}
                      </p>
                    </div>

                    <div className="mt-auto">
                      <div className="d-flex justify-content-between align-items-center mb-3 p-2 bg-light rounded">
                        <span className="text-muted small">Current Stock:</span>
                        <span
                          className={`fw-bold ${
                            product.quantity < 10
                              ? "text-danger"
                              : "text-success"
                          }`}
                        >
                          {product.quantity || 0}
                        </span>
                      </div>

                      <Link
                        to={`/user/addstock/${product._id}`}
                        className="btn btn-outline-primary w-100 d-flex align-items-center justify-content-center gap-2"
                      >
                        <Plus size={16} /> Add Stock
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
