import React, { useEffect, useState } from "react";
import axios from "axios";
import AdminSidebar from "../../components/AdminSidebar";
import {
  ShoppingCart,
  Plus,
  Trash2,
  DollarSign,
  Box,
  Briefcase,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

export default function CreateSales() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [companyInput, setCompanyInput] = useState("");
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Load Products
  useEffect(() => {
    const fetchProducts = async () => {
      setLoadingProducts(true);
      try {
        const token = JSON.parse(localStorage.getItem("userInfo"))?.token;
        const res = await axios.get("http://localhost:5000/api/products", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = Array.isArray(res.data) ? res.data : res.data?.products;
        setProducts(data || []);
      } catch (err) {
        console.error("Error loading products:", err);
        setProducts([]);
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchProducts();
  }, []);

  // Add Item to Cart
  const addToCart = () => {
    setMessage({ type: "", text: "" });

    if (!selectedProduct) {
      setMessage({ type: "warning", text: "Please select a product first." });
      return;
    }
    const product = products.find((p) => p._id === selectedProduct);
    if (!product) return;

    if (quantity <= 0) {
      setMessage({ type: "warning", text: "Quantity must be greater than 0." });
      return;
    }
    // Check available stock (assuming product.stock holds the current inventory)
    const stockAvailable = product.stock || product.quantity || 0;
    if (quantity > stockAvailable) {
      setMessage({
        type: "danger",
        text: `Not enough stock! Only ${stockAvailable} available.`,
      });
      return;
    }

    const exists = cart.find((item) => item._id === product._id);
    if (exists) {
      setMessage({ type: "info", text: "Item is already in the cart." });
      return;
    }

    const costValue = Number(product.cost ?? product.purchasePrice ?? 0);

    const item = {
      _id: product._id,
      name: product.name,
      company: companyInput || product.company || "N/A",
      priceOriginal: product.price,
      priceOverride: product.price,
      quantity,
      discount: 0,
      discountType: "amount",
      cost: costValue,
      total: product.price * quantity,
      profit: Number((product.price - costValue) * quantity),
    };

    setCart([...cart, item]);
    setSelectedProduct("");
    setQuantity(1);
    setCompanyInput("");
    setMessage({ type: "success", text: "Item added to cart!" });
    setTimeout(() => setMessage({ type: "", text: "" }), 2000);
  };

  // Remove Item
  const removeItem = (id) => {
    setCart(cart.filter((c) => c._id !== id));
  };

  // Update Cart Item Logic
  const updateCartItem = (id, changes) => {
    setCart((cart) =>
      cart.map((it) => {
        if (it._id !== id) return it;

        const updated = { ...it, ...changes };

        const qty = Number(updated.quantity) || 0;
        const price = Number(updated.priceOverride) || 0;
        const cost = Number(updated.cost) || 0;

        let discountValue = 0;
        if (updated.discount) {
          const d = Number(updated.discount);
          discountValue =
            updated.discountType === "percent" ? (price * d) / 100 : d;
        }

        const finalUnitPrice = Math.max(0, price - discountValue);

        updated.total = Number((finalUnitPrice * qty).toFixed(2));

        const perUnitProfit = price - cost - discountValue;
        updated.profit = Number((perUnitProfit * qty).toFixed(2));

        return updated;
      })
    );
  };

  // Calculations
  const grandTotal = cart.reduce((sum, i) => sum + Number(i.total), 0);
  const grandProfit = cart.reduce((sum, i) => sum + Number(i.profit), 0);

  // Submit Sale
  const submitSale = async () => {
    if (cart.length === 0) {
      setMessage({ type: "warning", text: "Cart is empty!" });
      return;
    }

    try {
      const token = JSON.parse(localStorage.getItem("userInfo"))?.token;

      const payload = {
        items: cart,
        totalAmount: grandTotal,
      };

      await axios.post("http://localhost:5000/api/sales", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMessage({ type: "success", text: "Sale recorded successfully!" });
      setCart([]);

      // Clear message after 3 seconds
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (err) {
      console.error("Error submitting sale:", err);
      setMessage({
        type: "danger",
        text: "Failed to process sale. Please try again.",
      });
    }
  };

  return (
    <div className="container-fluid bg-light min-vh-100">
      <div className="row">
        {/* Sidebar */}
        <div className="col-auto d-none d-md-block">
          <AdminSidebar />
        </div>

        {/* Main Content */}
        <div className="col p-4" style={{ marginLeft: "250px" }}>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="fw-bold text-dark d-flex align-items-center gap-2">
              <ShoppingCart size={28} className="text-primary" /> Create New
              Sale
            </h2>
          </div>

          {/* Alert Section */}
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

          <div className="row g-4">
            {/* LEFT: Add Product Form */}
            <div className="col-lg-4">
              <div className="card shadow-sm border-0">
                <div className="card-header bg-white py-3">
                  <h5 className="mb-0 fw-bold">Add Item</h5>
                </div>
                <div className="card-body">
                  {/* Product Select */}
                  <div className="mb-3">
                    <label className="form-label fw-bold">Product</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <Box size={18} />
                      </span>
                      <select
                        className="form-select"
                        value={selectedProduct}
                        onChange={(e) => setSelectedProduct(e.target.value)}
                        disabled={loadingProducts}
                      >
                        <option value="">
                          {loadingProducts
                            ? "Loading..."
                            : "-- Select Product --"}
                        </option>
                        {products.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.name} (Stock: {p.stock || p.quantity})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Company Input (Optional) */}
                  <div className="mb-3">
                    <label className="form-label fw-bold">
                      Company / Client
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <Briefcase size={18} />
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Optional"
                        value={companyInput}
                        onChange={(e) => setCompanyInput(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Quantity */}
                  <div className="mb-4">
                    <label className="form-label fw-bold">Quantity</label>
                    <input
                      type="number"
                      className="form-control"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                    />
                  </div>

                  <button
                    className="btn btn-primary w-100 fw-bold py-2"
                    onClick={addToCart}
                  >
                    <Plus size={18} className="me-1" /> Add to Cart
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT: Cart Table */}
            <div className="col-lg-8">
              <div className="card shadow-sm border-0 h-100">
                <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                  <h5 className="mb-0 fw-bold">Current Cart</h5>
                  <span className="badge bg-secondary">
                    {cart.length} Items
                  </span>
                </div>

                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Product</th>
                          <th style={{ width: "120px" }}>Price (₱)</th>
                          <th style={{ width: "140px" }}>Discount</th>
                          <th style={{ width: "80px" }}>Qty</th>
                          <th className="text-end">Total</th>
                          <th style={{ width: "50px" }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {cart.length === 0 ? (
                          <tr>
                            <td
                              colSpan="6"
                              className="text-center py-5 text-muted"
                            >
                              <ShoppingCart
                                size={40}
                                className="mb-2 opacity-25"
                              />
                              <p className="mb-0">
                                Cart is empty. Add products to start.
                              </p>
                            </td>
                          </tr>
                        ) : (
                          cart.map((item) => (
                            <tr key={item._id}>
                              <td>
                                <div className="fw-semibold">{item.name}</div>
                                <small className="text-muted">
                                  {item.company}
                                </small>
                              </td>

                              {/* Price Edit */}
                              <td>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  value={item.priceOverride}
                                  onChange={(e) =>
                                    updateCartItem(item._id, {
                                      priceOverride: Number(e.target.value),
                                    })
                                  }
                                />
                                <small
                                  className="text-muted"
                                  style={{ fontSize: "0.75rem" }}
                                >
                                  Orig: {item.priceOriginal}
                                </small>
                              </td>

                              {/* Discount */}
                              <td>
                                <div className="input-group input-group-sm">
                                  <input
                                    type="number"
                                    className="form-control"
                                    value={item.discount}
                                    onChange={(e) =>
                                      updateCartItem(item._id, {
                                        discount: Number(e.target.value),
                                      })
                                    }
                                  />
                                  <select
                                    className="form-select bg-light"
                                    style={{
                                      maxWidth: "45px",
                                      paddingRight: "0",
                                    }}
                                    value={item.discountType}
                                    onChange={(e) =>
                                      updateCartItem(item._id, {
                                        discountType: e.target.value,
                                      })
                                    }
                                  >
                                    <option value="amount">₱</option>
                                    <option value="percent">%</option>
                                  </select>
                                </div>
                              </td>

                              {/* Quantity */}
                              <td>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  min="1"
                                  value={item.quantity}
                                  onChange={(e) =>
                                    updateCartItem(item._id, {
                                      quantity: Number(e.target.value),
                                    })
                                  }
                                />
                              </td>

                              {/* Total */}
                              <td className="text-end fw-bold">
                                ₱{item.total.toFixed(2)}
                              </td>

                              {/* Delete */}
                              <td className="text-end">
                                <button
                                  className="btn btn-sm btn-outline-danger border-0"
                                  onClick={() => removeItem(item._id)}
                                >
                                  <Trash2 size={16} />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Footer Total */}
                <div className="card-footer bg-white p-4 border-top">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="text-muted">Estimated Profit:</span>
                    <span className="text-success fw-semibold">
                      ₱{grandProfit.toFixed(2)}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="fw-bold mb-0">Grand Total:</h4>
                    <h3 className="fw-bold text-primary mb-0">
                      ₱{grandTotal.toFixed(2)}
                    </h3>
                  </div>

                  <button
                    className="btn btn-success w-100 py-3 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
                    onClick={submitSale}
                    disabled={cart.length === 0}
                  >
                    <DollarSign size={20} /> Complete Sale
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
