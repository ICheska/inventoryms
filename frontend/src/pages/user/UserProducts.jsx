import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function UserProducts() {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");

  // LOAD PRODUCTS
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const { data } = await axios.get("http://localhost:5000/api/products", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        setProducts(data.products);
        setFiltered(data.products);
      } catch (err) {
        console.error("Product load error:", err);
      }
    };

    loadProducts();
  }, []);

  // SEARCH FILTER
  useEffect(() => {
    setFiltered(
      products.filter((p) =>
        p.name?.toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [search, products]);

  return (
    <div className="container mt-4">
      <h2 className="fw-bold mb-3">Products</h2>

      {/* SEARCH BAR */}
      <input
        type="text"
        className="form-control mb-4"
        placeholder="Search product..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* PRODUCT GRID */}
      <div className="row g-4">
        {filtered.map((product) => (
          <div key={product._id} className="col-md-4 col-lg-3">
            <div className="card shadow-sm border-0 bg-light rounded-4 p-3">

              {/* PRODUCT IMAGE */}
              <img
                src={
                  product.image
                    ? `http://localhost:5000/uploads/${product.image}`
                    : "https://via.placeholder.com/300x200?text=No+Image"
                }
                alt={product.name}
                className="w-100 rounded-4 mb-3"
                style={{  height: "300px",
    objectFit: "cover",
    borderRadius: "15px", }}
              />

              {/* PRODUCT TITLE */}
              <h5 className="fw-bold text-capitalize mb-2">{product.name}</h5>

              <p className="mb-1"><strong>Brand:</strong> {product.brand}</p>
              <p className="mb-1"><strong>Category:</strong> {product.category}</p>
              <p className="mb-2"><strong>Stock:</strong> {product.stock}</p>

              {/* Add Stock Button */}
              <Link
                to={`/user/addstock/${product._id}`}
                className="btn btn-secondary w-100 mt-2"
              >
                Add Stock
              </Link>

            </div>
          </div>
        ))}

        {/* NO RESULTS */}
        {filtered.length === 0 && (
          <p className="text-center text-muted mt-4">No products found.</p>
        )}
      </div>
    </div>
  );
}
