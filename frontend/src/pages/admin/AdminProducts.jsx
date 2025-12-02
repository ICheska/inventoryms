import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  Boxes,
  ArrowLeft,
  Search,
  Filter,
  Trash2,
  Printer,
  Plus,
  Eye,
  Edit,
  Download,
  QrCode,
  RefreshCcw,
  FileText,
  CheckSquare, // Icon for Select All
  XSquare, // Icon for Unselect All
  Image as ImageIcon,
} from "lucide-react";
import JsBarcode from "jsbarcode";
import { QRCodeCanvas } from "qrcode.react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "bootstrap/dist/css/bootstrap.min.css";
import "./AdminProducts.css";

export default function AdminProducts() {
  // --- STATE ---
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);

  // Controls
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("");
  const [showLowStock, setShowLowStock] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const perPage = 8;

  // Selection
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Modals
  const [bulkStockModalOpen, setBulkStockModalOpen] = useState(false);
  const [bulkStockValue, setBulkStockValue] = useState("");
  const [viewProduct, setViewProduct] = useState(null);
  const [barcodeModalOpen, setBarcodeModalOpen] = useState(false);

  // Refs
  const pdfRef = useRef(null);
  const headerCheckboxRef = useRef(null);

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("userInfo") || "null");

  // --- INITIAL LOAD ---
  useEffect(() => {
    if (!user || user.role !== "Admin") {
      navigate("/login");
      return;
    }
    loadProducts();
    // eslint-disable-next-line
  }, []);

  const loadProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/products", {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const items = res.data.products || [];
      setProducts(items);
      setFiltered(items);
    } catch (err) {
      console.error(err);
    }
  };

  const categories = [
    "All",
    ...Array.from(
      new Set(products.map((p) => p.category || "").filter(Boolean))
    ),
  ];

  // --- FILTERS ---
  useEffect(() => {
    let data = [...products];

    if (search.trim()) {
      data = data.filter((p) =>
        (p.name || "").toLowerCase().includes(search.toLowerCase())
      );
    }
    if (category !== "All") {
      data = data.filter((p) => p.category === category);
    }
    if (showLowStock) {
      data = data.filter((p) => (p.quantity || 0) < 10);
    }

    if (sort === "az")
      data.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    if (sort === "za")
      data.sort((a, b) => (b.name || "").localeCompare(a.name || ""));
    if (sort === "price-low")
      data.sort((a, b) => (a.price || 0) - (b.price || 0));
    if (sort === "price-high")
      data.sort((a, b) => (b.price || 0) - (a.price || 0));

    setFiltered(data);
    setPage(1);
  }, [search, category, sort, showLowStock, products]);

  // --- PAGINATION ---
  const maxPage = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  // --- SELECTION LOGIC (TOGGLE) ---

  // Check if EVERYTHING in the filtered list is selected
  const isAllSelected =
    filtered.length > 0 && selectedIds.size === filtered.length;

  const toggleSelectAll = () => {
    if (isAllSelected) {
      // Kung naka-select na lahat, Unselect All (Clear)
      setSelectedIds(new Set());
    } else {
      // Kung hindi pa, Select All
      const ids = new Set(filtered.map((p) => p._id));
      setSelectedIds(ids);
    }
  };

  const toggleRow = (id) => {
    setSelectedIds((prev) => {
      const s = new Set(prev);
      if (s.has(id)) s.delete(id);
      else s.add(id);
      return s;
    });
  };

  // Checkbox sa Table Header (Per Page Only)
  const togglePageSelection = () => {
    const pageIds = paginated.map((p) => p._id);
    const allOnPageSelected = pageIds.every((id) => selectedIds.has(id));
    setSelectedIds((prev) => {
      const s = new Set(prev);
      if (allOnPageSelected) pageIds.forEach((id) => s.delete(id));
      else pageIds.forEach((id) => s.add(id));
      return s;
    });
  };

  useEffect(() => {
    if (!headerCheckboxRef.current) return;
    const pageIds = paginated.map((p) => p._id);
    if (pageIds.length === 0) {
      headerCheckboxRef.current.indeterminate = false;
      headerCheckboxRef.current.checked = false;
      return;
    }
    const selectedCount = pageIds.filter((id) => selectedIds.has(id)).length;
    headerCheckboxRef.current.checked = selectedCount === pageIds.length;
    headerCheckboxRef.current.indeterminate =
      selectedCount > 0 && selectedCount < pageIds.length;
  }, [paginated, selectedIds]);

  // --- ACTIONS ---
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/products/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setProducts(products.filter((p) => p._id !== id));
      alert("Product deleted.");
    } catch (err) {
      alert("Failed to delete.");
    }
  };

  const deleteSelected = async () => {
    if (selectedIds.size === 0) return alert("No products selected");
    if (!window.confirm(`Delete ${selectedIds.size} selected items?`)) return;
    try {
      await Promise.all(
        Array.from(selectedIds).map((id) =>
          axios.delete(`http://localhost:5000/api/products/${id}`, {
            headers: { Authorization: `Bearer ${user.token}` },
          })
        )
      );
      setProducts(products.filter((p) => !selectedIds.has(p._id)));
      setSelectedIds(new Set());
      alert("Selected products deleted.");
    } catch (err) {
      alert("Failed to delete selected.");
    }
  };

  const applyBulkStockUpdate = async () => {
    const value = parseInt(bulkStockValue, 10);
    if (Number.isNaN(value) || value < 0) return alert("Invalid stock number");
    try {
      await Promise.all(
        Array.from(selectedIds).map((id) =>
          axios.put(
            `http://localhost:5000/api/products/${id}`,
            { quantity: value },
            { headers: { Authorization: `Bearer ${user.token}` } }
          )
        )
      );
      setProducts(
        products.map((p) =>
          selectedIds.has(p._id) ? { ...p, quantity: value } : p
        )
      );
      setBulkStockModalOpen(false);
      setSelectedIds(new Set());
      alert("Stock updated successfully.");
    } catch (err) {
      alert("Update failed.");
    }
  };

  // --- EXPORT CSV ---
  const exportCSV = (onlySelected = false) => {
    const data = onlySelected
      ? products.filter((p) => selectedIds.has(p._id))
      : products;
    if (!data.length) return alert("No data to export.");
    const header = ["ID", "Name", "Brand", "Category", "Price", "Quantity"];
    const rows = data.map((p) =>
      [p._id, p.name, p.brand, p.category, p.price, p.quantity]
        .map((v) => `"${String(v || "").replace(/"/g, '""')}"`)
        .join(",")
    );
    const blob = new Blob([[header.join(","), ...rows].join("\n")], {
      type: "text/csv",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `products_export.csv`;
    a.click();
  };

  // --- PDF EXPORT ---
  const handlePdfExport = async () => {
    if (selectedIds.size === 0)
      return alert("Please SELECT products first to generate a PDF.");

    const data = products.filter((p) => selectedIds.has(p._id));
    if (!pdfRef.current) return;

    const tableRows = data
      .map(
        (p) => `
      <tr>
        <td style="padding: 8px; border: 1px solid #ccc;">${p.name}</td>
        <td style="padding: 8px; border: 1px solid #ccc;">${p.brand || "-"}</td>
        <td style="padding: 8px; border: 1px solid #ccc;">${p.category}</td>
        <td style="padding: 8px; border: 1px solid #ccc;">P${p.price}</td>
        <td style="padding: 8px; border: 1px solid #ccc;">${p.quantity}</td>
      </tr>
    `
      )
      .join("");

    pdfRef.current.innerHTML = `
      <div style="font-family: sans-serif; padding: 20px; color: #333;">
        <h2 style="text-align: center; margin-bottom: 5px;">Inventory Report</h2>
        <p style="text-align: center; color: #666; font-size: 12px; margin-bottom: 20px;">Generated: ${new Date().toLocaleString()}</p>
        <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
          <thead>
            <tr style="background-color: #f2f2f2;">
              <th style="padding: 8px; border: 1px solid #ccc; text-align: left;">Name</th>
              <th style="padding: 8px; border: 1px solid #ccc; text-align: left;">Brand</th>
              <th style="padding: 8px; border: 1px solid #ccc; text-align: left;">Category</th>
              <th style="padding: 8px; border: 1px solid #ccc; text-align: left;">Price</th>
              <th style="padding: 8px; border: 1px solid #ccc; text-align: left;">Stock</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </div>
    `;

    try {
      await new Promise((r) => setTimeout(r, 200));
      const canvas = await html2canvas(pdfRef.current, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "pt", "a4");
      const width = pdf.internal.pageSize.getWidth();
      const height = (canvas.height * width) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, width, height);
      pdf.save("inventory_report.pdf");
    } catch (err) {
      console.error("PDF Error:", err);
      alert("Failed to generate PDF");
    }
  };

  return (
    <div className="container-fluid bg-light min-vh-100 p-4">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <Boxes className="text-primary" /> Product Inventory
          </h2>
          <p className="text-muted mb-0 mt-1">
            Manage catalog, stock, and print labels.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link
            to="/admin/dashboard"
            className="btn btn-light border shadow-sm"
          >
            <ArrowLeft size={18} className="me-2" /> Back
          </Link>
          <Link to="/admin/add" className="btn btn-primary shadow-sm">
            <Plus size={18} className="me-2" /> Add Product
          </Link>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-3">
          <div className="row g-3 align-items-center">
            {/* Search */}
            <div className="col-md-3">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0">
                  <Search size={16} className="text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control border-start-0 ps-0"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Filters */}
            <div className="col-md-2">
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c === "All" ? "All Categories" : c}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <select
                className="form-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="">Sort By...</option>
                <option value="az">Name (A-Z)</option>
                <option value="za">Name (Z-A)</option>
                <option value="price-low">Price (Low-High)</option>
                <option value="price-high">Price (High-Low)</option>
              </select>
            </div>

            {/* ACTION BUTTONS */}
            <div className="col-md ms-auto text-md-end">
              <div className="d-flex gap-2 justify-content-end align-items-center flex-wrap">
                {/* EXPORT CSV */}
                <button
                  className="btn btn-outline-success"
                  onClick={() => exportCSV(false)}
                  title="Export All to CSV"
                >
                  <Download size={16} className="me-2" /> CSV
                </button>

                {/* DYNAMIC TOGGLE BUTTON (Select All / Unselect All) */}
                <button
                  className={`btn ${
                    isAllSelected ? "btn-danger" : "btn-outline-primary"
                  }`}
                  onClick={toggleSelectAll}
                  title={isAllSelected ? "Clear Selection" : "Select All Items"}
                >
                  {isAllSelected ? (
                    <>
                      <XSquare size={16} className="me-2" /> Unselect All
                    </>
                  ) : (
                    <>
                      <CheckSquare size={16} className="me-2" /> Select All
                    </>
                  )}
                </button>

                {/* SELECTED ACTIONS */}
                {selectedIds.size > 0 && (
                  <div className="d-flex gap-2 border-start ps-2">
                    {/* PDF Button */}
                    <button
                      className="btn btn-dark"
                      onClick={handlePdfExport}
                      title="Download PDF of Selected"
                    >
                      <FileText size={16} /> PDF
                    </button>

                    {/* Print Labels Button */}
                    <button
                      className="btn btn-dark"
                      onClick={() => setBarcodeModalOpen(true)}
                      title="Print Barcodes"
                    >
                      <QrCode size={16} /> Labels
                    </button>

                    {/* Bulk Delete/Update */}
                    <div className="btn-group">
                      <button
                        className="btn btn-danger dropdown-toggle"
                        data-bs-toggle="dropdown"
                      >
                        Bulk ({selectedIds.size})
                      </button>
                      <ul className="dropdown-menu dropdown-menu-end shadow-sm">
                        <li>
                          <button
                            className="dropdown-item text-danger"
                            onClick={deleteSelected}
                          >
                            <Trash2 size={14} className="me-2" />
                            Delete Selected
                          </button>
                        </li>
                        <li>
                          <button
                            className="dropdown-item"
                            onClick={() => setBulkStockModalOpen(true)}
                          >
                            <RefreshCcw size={14} className="me-2" />
                            Update Stock
                          </button>
                        </li>
                        <li>
                          <button
                            className="dropdown-item"
                            onClick={() => exportCSV(true)}
                          >
                            <Download size={14} className="me-2" />
                            Export Selected CSV
                          </button>
                        </li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="card border-0 shadow-sm overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover table-nowrap align-middle mb-0">
            <thead className="bg-light text-uppercase text-muted small">
              <tr>
                <th className="text-center ps-4" style={{ width: "40px" }}>
                  <input
                    className="form-check-input"
                    type="checkbox"
                    ref={headerCheckboxRef}
                    onChange={togglePageSelection}
                  />
                </th>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th className="text-end pe-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    <Boxes size={48} className="mb-3 opacity-25" />
                    <p>No products found.</p>
                  </td>
                </tr>
              ) : (
                paginated.map((p) => (
                  <tr
                    key={p._id}
                    className={selectedIds.has(p._id) ? "table-active" : ""}
                  >
                    <td className="text-center ps-4">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={selectedIds.has(p._id)}
                        onChange={() => toggleRow(p._id)}
                      />
                    </td>
                    <td>
                      <div className="d-flex align-items-center">
                        <div
                          className="bg-light rounded d-flex align-items-center justify-content-center me-3 border"
                          style={{ width: 48, height: 48 }}
                        >
                          {p.image ? (
                            <img
                              src={`http://localhost:5000/uploads/${p.image}`}
                              className="rounded object-fit-cover"
                              width="48"
                              height="48"
                              alt="p"
                            />
                          ) : (
                            <ImageIcon size={24} className="text-secondary" />
                          )}
                        </div>
                        <div>
                          <h6 className="mb-0 text-dark fw-semibold">
                            {p.name}
                          </h6>
                          <small className="text-muted">
                            {p.brand || "Generic"}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border">
                        {p.category}
                      </span>
                    </td>
                    <td className="fw-bold">
                      ₱{Number(p.price).toLocaleString()}
                    </td>
                    <td>
                      {p.quantity === 0 ? (
                        <span className="badge bg-danger-subtle text-danger">
                          Out of Stock
                        </span>
                      ) : p.quantity < 10 ? (
                        <span className="badge bg-warning-subtle text-warning">
                          Low: {p.quantity}
                        </span>
                      ) : (
                        <span className="badge bg-success-subtle text-success">
                          {p.quantity} In Stock
                        </span>
                      )}
                    </td>
                    <td className="text-end pe-4">
                      <div className="btn-group">
                        <button
                          className="btn btn-sm btn-light border"
                          onClick={() => setViewProduct(p)}
                          title="View"
                        >
                          <Eye size={16} />
                        </button>
                        <Link
                          to={`/admin/edit/${p._id}`}
                          className="btn btn-sm btn-light border"
                          title="Edit"
                        >
                          <Edit size={16} />
                        </Link>
                        <button
                          className="btn btn-sm btn-light border text-danger hover-danger"
                          onClick={() => handleDelete(p._id)}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="card-footer bg-white py-3 d-flex justify-content-between align-items-center">
          <span className="text-muted small">
            Page <strong>{page}</strong> of <strong>{maxPage}</strong>
          </span>
          <nav>
            <ul className="pagination pagination-sm mb-0">
              <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
                <button
                  className="page-link"
                  onClick={() => setPage((p) => p - 1)}
                >
                  Prev
                </button>
              </li>
              <li className={`page-item ${page === maxPage ? "disabled" : ""}`}>
                <button
                  className="page-link"
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {/* --- MODALS --- */}

      {/* 1. View Product */}
      {viewProduct && (
        <>
          <div className="modal-backdrop fade show"></div>
          <div className="modal fade show d-block" tabIndex="-1">
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content border-0 shadow">
                <div className="modal-body p-0">
                  <div className="row g-0">
                    <div className="col-md-5 bg-light d-flex align-items-center justify-content-center p-4">
                      {viewProduct.image ? (
                        <img
                          src={`http://localhost:5000/uploads/${viewProduct.image}`}
                          className="img-fluid rounded"
                          alt="Product"
                          style={{ maxHeight: "300px" }}
                        />
                      ) : (
                        <ImageIcon size={64} className="text-muted" />
                      )}
                    </div>
                    <div className="col-md-7 p-4">
                      <div className="d-flex justify-content-between">
                        <h4 className="fw-bold">{viewProduct.name}</h4>
                        <button
                          className="btn-close"
                          onClick={() => setViewProduct(null)}
                        ></button>
                      </div>
                      <span className="badge bg-primary mb-3">
                        {viewProduct.category}
                      </span>
                      <h3 className="text-primary fw-bold mb-3">
                        ₱{viewProduct.price}
                      </h3>
                      <div className="row g-2 mb-3">
                        <div className="col-6">
                          <strong>Brand:</strong> {viewProduct.brand || "N/A"}
                        </div>
                        <div className="col-6">
                          <strong>Stock:</strong> {viewProduct.quantity} units
                        </div>
                      </div>
                      <p className="text-muted small border-top pt-3">
                        {viewProduct.description || "No description."}
                      </p>

                      <div className="d-flex gap-2 mt-4">
                        <Link
                          to={`/admin/edit/${viewProduct._id}`}
                          className="btn btn-warning flex-grow-1"
                        >
                          <Edit size={16} className="me-2" /> Edit
                        </Link>
                        <button
                          className="btn btn-outline-danger"
                          onClick={() => {
                            handleDelete(viewProduct._id);
                            setViewProduct(null);
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 2. Bulk Stock */}
      {bulkStockModalOpen && (
        <>
          <div className="modal-backdrop fade show"></div>
          <div className="modal fade show d-block" tabIndex="-1">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow">
                <div className="modal-header bg-light">
                  <h5 className="modal-title">Bulk Stock Update</h5>
                  <button
                    className="btn-close"
                    onClick={() => setBulkStockModalOpen(false)}
                  ></button>
                </div>
                <div className="modal-body">
                  <p>
                    Set new quantity for <strong>{selectedIds.size}</strong>{" "}
                    selected items:
                  </p>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Enter quantity..."
                    value={bulkStockValue}
                    onChange={(e) => setBulkStockValue(e.target.value)}
                  />
                </div>
                <div className="modal-footer">
                  <button
                    className="btn btn-light"
                    onClick={() => setBulkStockModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={applyBulkStockUpdate}
                  >
                    Update
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 3. Barcode/QR Modal */}
      {barcodeModalOpen && (
        <>
          <div className="modal-backdrop fade show"></div>
          <div className="modal fade show d-block" tabIndex="-1">
            <div className="modal-dialog modal-dialog-centered modal-xl">
              <div className="modal-content shadow border-0">
                <div className="modal-header bg-light">
                  <h5 className="modal-title d-flex align-items-center gap-2">
                    <QrCode size={20} /> Print Labels
                  </h5>
                  <button
                    className="btn-close"
                    onClick={() => setBarcodeModalOpen(false)}
                  ></button>
                </div>
                <div className="modal-body bg-white">
                  {selectedIds.size === 0 && (
                    <div className="alert alert-warning">
                      No products selected. Please select products from the
                      table first.
                    </div>
                  )}

                  <div
                    id="printable-area"
                    className="d-flex flex-wrap gap-3 justify-content-center"
                  >
                    {products
                      .filter((p) => selectedIds.has(p._id))
                      .map((p) => (
                        <div
                          key={p._id}
                          className="label-card border rounded p-2 text-center"
                          style={{ width: "200px" }}
                        >
                          <h6 className="fw-bold small text-truncate mb-1">
                            {p.name}
                          </h6>
                          <div className="bg-white">
                            <canvas
                              ref={(el) => {
                                if (el) {
                                  try {
                                    JsBarcode(el, String(p._id).slice(-10), {
                                      format: "CODE128",
                                      width: 1.5,
                                      height: 35,
                                      displayValue: true,
                                      fontSize: 10,
                                      margin: 0,
                                    });
                                  } catch (e) {
                                    console.error(e);
                                  }
                                }
                              }}
                            />
                          </div>
                          <div className="mt-2 pt-2 border-top d-flex justify-content-center">
                            <QRCodeCanvas value={p._id} size={65} />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setBarcodeModalOpen(false)}
                  >
                    Close
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={() => window.print()}
                    disabled={selectedIds.size === 0}
                  >
                    <Printer size={16} className="me-2" /> Print Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* HIDDEN PDF CONTAINER */}
      <div
        style={{
          position: "absolute",
          left: "-10000px",
          top: 0,
          width: "800px",
          height: "auto",
          overflow: "hidden",
        }}
        aria-hidden="true"
      >
        <div ref={pdfRef} style={{ background: "white", padding: "40px" }}>
          {/* Content filled by handlePdfExport */}
        </div>
      </div>
    </div>
  );
}
