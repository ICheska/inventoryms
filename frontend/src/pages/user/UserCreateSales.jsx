import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  PlusCircle,
  Trash2,
  ShoppingCart,
  DollarSign,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./UserCreateSales.css"; // Imported the specific CSS file

export default function UserCreateSales() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [companyInput, setCompanyInput] = useState("");
  const [loadingProducts, setLoadingProducts] = useState(false);

  // --- LOAD PRODUCTS ---
  useEffect(() => {
    const fetchProducts = async () => {
      setLoadingProducts(true);
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/products", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = Array.isArray(res.data) ? res.data : res.data?.products;
        setProducts(data || []);
      } catch (err) {
        console.error("Error loading products:", err.response?.data || err);
        setProducts([]);
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchProducts();
  }, []);

  // --- ADD TO CART ---
  const addToCart = () => {
    if (!selectedProduct) return alert("Select a product first!");
    const product = products.find((p) => p._id === selectedProduct);
    if (!product) return;

    if (quantity <= 0) return alert("Quantity must be greater than 0!");
    if (quantity > product.quantity)
      return alert("Not enough stock available!");

    const exists = cart.find((item) => item._id === product._id);
    if (exists) return alert("Item is already in cart!");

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
  };

  // --- CART OPERATIONS ---
  const removeItem = (id) => {
    setCart(cart.filter((c) => c._id !== id));
  };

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

  // --- TOTALS ---
  const grandTotal = cart.reduce((sum, i) => sum + Number(i.total), 0);
  const grandProfit = cart.reduce((sum, i) => sum + Number(i.profit), 0);

  // --- SUBMIT ---
  const submitSale = async () => {
    if (cart.length === 0) return alert("Cart is empty!");

    try {
      const token = localStorage.getItem("token");
      const payload = {
        items: cart,
        totalAmount: grandTotal,
      };

      await axios.post("http://localhost:5000/api/sales", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert("Sale completed successfully!");
      setCart([]);
    } catch (err) {
      console.error("Error submitting sale:", err.response?.data || err);
      alert("Error processing sale.");
    }
  };

  return (
    <div className="container-fluid p-4 bg-light min-vh-100 sales-page">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <ShoppingCart className="text-primary" /> Create Sales
          </h2>
          <p className="text-muted mb-0">
            Add items to cart and process transactions.
          </p>
        </div>
      </div>

      <div className="row g-4">
        {/* LEFT COLUMN: ADD TO CART FORM */}
        <div className="col-lg-4">
          <div className="card shadow-sm border-0 h-100 form-card">
            <div className="card-header bg-white py-3">
              <h5 className="mb-0 fw-bold text-dark">Add Item</h5>
            </div>
            <div className="card-body">
              {/* Product Select */}
              <div className="mb-3">
                <label className="form-label fw-bold small text-muted">
                  Select Product
                </label>
                <select
                  className="form-select"
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  disabled={loadingProducts}
                >
                  <option value="">-- Choose Product --</option>
                  {products.map((p) => (
                    <option
                      key={p._id}
                      value={p._id}
                      disabled={p.quantity <= 0}
                    >
                      {p.name} (Stock: {p.quantity}){" "}
                      {p.quantity <= 0 ? "- Out of Stock" : ""}
                    </option>
                  ))}
                </select>
              </div>

              {/* Company (Optional) */}
              <div className="mb-3">
                <label className="form-label fw-bold small text-muted">
                  Customer / Company
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Optional"
                  value={companyInput}
                  onChange={(e) => setCompanyInput(e.target.value)}
                />
              </div>

              {/* Quantity */}
              <div className="mb-4">
                <label className="form-label fw-bold small text-muted">
                  Quantity
                </label>
                <input
                  type="number"
                  className="form-control"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
              </div>

              {/* Add Button */}
              <button
                className="btn btn-primary w-100 py-2 d-flex align-items-center justify-content-center gap-2"
                onClick={addToCart}
              >
                <PlusCircle size={18} /> Add to Cart
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: CART TABLE */}
        <div className="col-lg-8">
          <div className="card shadow-sm border-0 cart-card">
            <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h5 className="mb-0 fw-bold text-dark">
                Current Cart ({cart.length})
              </h5>
              {cart.length > 0 && (
                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => setCart([])}
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="bg-light text-muted small text-uppercase">
                    <tr>
                      <th className="ps-4">Product</th>
                      <th style={{ width: "130px" }}>Price</th>
                      <th style={{ width: "160px" }}>Discount</th>
                      <th style={{ width: "80px" }}>Qty</th>
                      <th>Total</th>
                      <th className="text-end pe-4">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-5 text-muted">
                          <AlertCircle size={40} className="mb-2 opacity-25" />
                          <p>Cart is empty. Add items from the left.</p>
                        </td>
                      </tr>
                    ) : (
                      cart.map((item) => (
                        <tr key={item._id}>
                          <td className="ps-4">
                            <div className="fw-bold text-dark">{item.name}</div>
                            <small className="text-muted">{item.company}</small>
                          </td>

                          {/* Price Input */}
                          <td>
                            <div className="input-group input-group-sm">
                              <span className="input-group-text px-1">₱</span>
                              <input
                                type="number"
                                className="form-control px-1 text-center"
                                value={item.priceOverride}
                                onChange={(e) =>
                                  updateCartItem(item._id, {
                                    priceOverride: Number(e.target.value),
                                  })
                                }
                              />
                            </div>
                            <small
                              className="text-muted"
                              style={{ fontSize: "0.7rem" }}
                            >
                              Orig: {item.priceOriginal}
                            </small>
                          </td>

                          {/* Discount Input */}
                          <td>
                            <div className="input-group input-group-sm">
                              <input
                                type="number"
                                className="form-control px-1 text-center"
                                value={item.discount}
                                onChange={(e) =>
                                  updateCartItem(item._id, {
                                    discount: Number(e.target.value),
                                  })
                                }
                              />
                              <select
                                className="form-select px-1 bg-light"
                                value={item.discountType}
                                onChange={(e) =>
                                  updateCartItem(item._id, {
                                    discountType: e.target.value,
                                  })
                                }
                                style={{ maxWidth: "60px" }}
                              >
                                <option value="amount">₱</option>
                                <option value="percent">%</option>
                              </select>
                            </div>
                          </td>

                          {/* Quantity Input */}
                          <td>
                            <input
                              type="number"
                              className="form-control form-control-sm text-center"
                              min="1"
                              value={item.quantity}
                              onChange={(e) =>
                                updateCartItem(item._id, {
                                  quantity: Number(e.target.value),
                                })
                              }
                            />
                          </td>

                          <td className="fw-bold text-dark">
                            ₱{item.total.toFixed(2)}
                          </td>

                          <td className="text-end pe-4">
                            <button
                              className="btn btn-sm btn-outline-danger border-0"
                              onClick={() => removeItem(item._id)}
                            >
                              <Trash2 size={18} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* FOOTER TOTALS */}
            <div className="card-footer bg-white border-top p-4">
              <div className="row align-items-center">
                <div className="col-md-6">
                  <div className="alert alert-info mb-0 py-2 d-flex align-items-center gap-2 profit-alert">
                    <DollarSign size={16} />
                    <span>
                      Est. Profit: <strong>₱{grandProfit.toFixed(2)}</strong>
                    </span>
                  </div>
                </div>
                <div className="col-md-6 text-md-end mt-3 mt-md-0">
                  <h4 className="fw-bold mb-3 total-text">
                    Total: <span>₱{grandTotal.toFixed(2)}</span>
                  </h4>
                  <button
                    className="btn btn-success btn-lg px-5 d-inline-flex align-items-center gap-2 shadow-sm"
                    onClick={submitSale}
                    disabled={cart.length === 0}
                  >
                    <CheckCircle size={20} /> Complete Sale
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
