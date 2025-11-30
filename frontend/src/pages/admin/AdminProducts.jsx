// AdminProducts.jsx
// Frontend only. Install: jspdf html2canvas jsbarcode qrcode.react file-saver
import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  Boxes,
  ArrowLeftCircle,
  Search,
  Filter,
  SortAsc,
  SortDesc,
  Trash2,
  FileText,
  Printer,
  BarChart2,
  Plus,
  CheckSquare,
  Zap,
  Eye,
  Edit3,
} from "lucide-react";
import JsBarcode from "jsbarcode";
import { QRCodeCanvas } from "qrcode.react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "bootstrap/dist/css/bootstrap.min.css";
import "./AdminProducts.css";

export default function AdminProducts() {
  // data
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);

  // UI / controls
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("");
  const [showLowStock, setShowLowStock] = useState(false);

  // pagination
  const [page, setPage] = useState(1);
  const perPage = 8;

  // selection (using Set for O(1) lookups)
  const [selectedIds, setSelectedIds] = useState(new Set());
  // kept selectMode removed from UI for simplicity but we preserve dropdown selects
  const [selectMode /*not used visually*/, setSelectMode] = useState(false);

  // modals & dialogs
  const [bulkStockModalOpen, setBulkStockModalOpen] = useState(false);
  const [bulkStockValue, setBulkStockValue] = useState("");
  const [viewProduct, setViewProduct] = useState(null);
  const [barcodeModalOpen, setBarcodeModalOpen] = useState(false);

  // refs for PDF generation
  const pdfRef = useRef();
  // ref for header checkbox to set indeterminate
  const headerCheckboxRef = useRef(null);

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("userInfo") || "null");

  useEffect(() => {
    if (!user || user.role !== "Admin") {
      navigate("/login");
      return;
    }
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  // derived categories
  const categories = [
    "All",
    ...Array.from(
      new Set(products.map((p) => p.category || "").filter(Boolean))
    ),
  ];

  /* ---------- SEARCH / FILTER / SORT ---------- */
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

  /* ---------- PAGINATION ---------- */
  const maxPage = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  /* ---------- SELECTION ---------- */
  // selectAll (selects across filtered list)
  const selectAll = () => {
    const ids = new Set(filtered.map((p) => p._id));
    setSelectedIds(ids);
    setSelectMode(true);
  };
  const selectNone = () => {
    setSelectedIds(new Set());
    setSelectMode(false);
  };
  const selectLowStock = () => {
    const ids = new Set(
      filtered.filter((p) => (p.quantity || 0) < 10).map((p) => p._id)
    );
    setSelectedIds(ids);
    setSelectMode(true);
  };
  const selectOutOfStock = () => {
    const ids = new Set(
      filtered.filter((p) => (p.quantity || 0) === 0).map((p) => p._id)
    );
    setSelectedIds(ids);
    setSelectMode(true);
  };

  // toggle single row (functional set to avoid stale closures)
  const toggleRow = (id) => {
    setSelectedIds((prev) => {
      const s = new Set(prev);
      if (s.has(id)) s.delete(id);
      else s.add(id);
      return s;
    });
  };

  // toggle selection for current page (master checkbox)
  const togglePageSelection = () => {
    const pageIds = paginated.map((p) => p._id);
    const allOnPageSelected = pageIds.every((id) => selectedIds.has(id));
    setSelectedIds((prev) => {
      const s = new Set(prev);
      if (allOnPageSelected) {
        // remove page ids
        pageIds.forEach((id) => s.delete(id));
      } else {
        // add page ids
        pageIds.forEach((id) => s.add(id));
      }
      return s;
    });
  };

  // keep header checkbox indeterminate / checked state in sync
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

  /* ---------- BULK ACTIONS ---------- */
  const deleteSelected = async () => {
    if (selectedIds.size === 0) return alert("No products selected");
    if (!window.confirm(`Delete ${selectedIds.size} selected product(s)?`))
      return;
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
      setSelectMode(false);
      alert("Deleted selected products.");
    } catch (err) {
      console.error(err);
      alert("Failed to delete selected.");
    }
  };

  const openBulkStockModal = () => {
    if (selectedIds.size === 0) return alert("No products selected");
    setBulkStockValue("");
    setBulkStockModalOpen(true);
  };

  const applyBulkStockUpdate = async () => {
    const value = parseInt(bulkStockValue, 10);
    if (Number.isNaN(value) || value < 0)
      return alert("Enter a valid stock number");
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
      setSelectMode(false);
      alert("Stock updated for selected.");
    } catch (err) {
      console.error(err);
      alert("Failed updating stock.");
    }
  };

  /* ---------- EXPORT CSV ---------- */
  const exportCSV = (onlySelected = false) => {
    const data = onlySelected
      ? products.filter((p) => selectedIds.has(p._id))
      : products;
    if (data.length === 0) return alert("No products to export.");
    const header = ["ID", "Name", "Brand", "Category", "Price", "Quantity"];
    const rows = data.map((p) =>
      [p._id, p.name, p.brand || "", p.category || "", p.price, p.quantity]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `products_${onlySelected ? "selected" : "all"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  /* ---------- EXPORT PDF (selected) ---------- */
  const buildPdfContent = () => {
    const data = products.filter((p) => selectedIds.has(p._id));
    if (!pdfRef.current) return;
    const rowsHtml = data
      .map(
        (p) => `
      <tr>
        <td style="padding:8px;border:1px solid #ddd">${p._id}</td>
        <td style="padding:8px;border:1px solid #ddd">${p.name}</td>
        <td style="padding:8px;border:1px solid #ddd">${p.brand || ""}</td>
        <td style="padding:8px;border:1px solid #ddd">₱${p.price}</td>
        <td style="padding:8px;border:1px solid #ddd">${p.quantity}</td>
      </tr>`
      )
      .join("");
    pdfRef.current.innerHTML = `
      <div style="font-family: Arial, Helvetica, sans-serif; padding:20px;">
        <h2>Products Export</h2>
        <p>Generated: ${new Date().toLocaleString()}</p>
        <table style="width:100%; border-collapse: collapse; margin-top:12px;">
          <thead>
            <tr>
              <th style="padding:8px;border:1px solid #ddd">ID</th>
              <th style="padding:8px;border:1px solid #ddd">Name</th>
              <th style="padding:8px;border:1px solid #ddd">Brand</th>
              <th style="padding:8px;border:1px solid #ddd">Price</th>
              <th style="padding:8px;border:1px solid #ddd">Quantity</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>`;
  };

  const exportPdfSelected = async () => {
    const data = products.filter((p) => selectedIds.has(p._id));
    if (data.length === 0) return alert("Select products to export.");
    buildPdfContent();
    await new Promise((r) => setTimeout(r, 120));
    try {
      const canvas = await html2canvas(pdfRef.current, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "pt", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const imgWidth = pageWidth - 40;
      const imgProps = pdf.getImageProperties(imgData);
      const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
      pdf.addImage(imgData, "PNG", 20, 20, imgWidth, imgHeight);
      pdf.save(`products_selected_${new Date().toISOString()}.pdf`);
    } catch (err) {
      console.error(err);
      alert("PDF export failed.");
    }
  };

  /* ---------- BARCODE / QR ---------- */
  const handlePrintBarcodes = () => {
    if (selectedIds.size === 0)
      return alert("Select products to print barcodes/QR.");
    setBarcodeModalOpen(true);
  };

  /* ---------- SINGLE ACTIONS ---------- */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/products/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setProducts(products.filter((p) => p._id !== id));
      setSelectedIds((s) => {
        const copy = new Set(s);
        copy.delete(id);
        return copy;
      });
    } catch (err) {
      console.error(err);
      alert("Failed to delete product.");
    }
  };

  /* ---------- RENDER ---------- */
  return (
    <div className="container mt-4 admin-products-page">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="fw-bold d-flex align-items-center gap-2">
          <Boxes size={28} /> Products Management
        </h1>

        <div className="d-flex gap-2 align-items-center">
          <Link
            to="/admin/add"
            className="btn btn-primary d-flex align-items-center gap-1"
          >
            <Plus size={14} /> Add Product
          </Link>

          <Link
            to="/admin/dashboard"
            className="btn btn-outline-secondary d-flex align-items-center gap-1"
          >
            <ArrowLeftCircle size={16} /> Back
          </Link>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="card shadow-sm mb-3 toolbar-card">
        <div className="card-body">
          {/* Row 1: Search & Sort */}
          <div className="toolbar-section mb-2">
            <div className="d-flex gap-2 align-items-center flex-wrap">
              <div className="input-group" style={{ minWidth: 240 }}>
                <span className="input-group-text">
                  <Search size={16} />
                </span>
                <input
                  className="form-control"
                  placeholder="Search by name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="d-flex gap-2 align-items-center">
                <div className="input-group">
                  <span className="input-group-text">
                    {sort === "az" ? (
                      <SortAsc size={16} />
                    ) : (
                      <SortDesc size={16} />
                    )}
                  </span>
                  <select
                    className="form-select"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    <option value="">Sort</option>
                    <option value="az">Name A → Z</option>
                    <option value="za">Name Z → A</option>
                    <option value="price-low">Price Low → High</option>
                    <option value="price-high">Price High → Low</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Filters */}
          <div className="toolbar-section mb-2">
            <div className="d-flex gap-2 align-items-center flex-wrap">
              <div className="input-group" style={{ minWidth: 200 }}>
                <span className="input-group-text">
                  <Filter size={16} />
                </span>
                <select
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <button
                className={`btn ${
                  showLowStock ? "btn-outline-warning" : "btn-outline-warning"
                }`}
                onClick={() => setShowLowStock(!showLowStock)}
              >
                <Zap size={16} />{" "}
                {showLowStock ? "Low stock (<10) on" : "Filter: Low stock <10"}
              </button>

              <div className="dropdown">
                <button
                  className="btn btn-outline-primary dropdown-toggle"
                  data-bs-toggle="dropdown"
                >
                  <CheckSquare size={14} /> Select
                </button>
                <ul className="dropdown-menu">
                  <li>
                    <button className="dropdown-item" onClick={selectAll}>
                      All
                    </button>
                  </li>
                  <li>
                    <button className="dropdown-item" onClick={selectNone}>
                      None
                    </button>
                  </li>
                  <li>
                    <button className="dropdown-item" onClick={selectLowStock}>
                      Low stock (&lt;10)
                    </button>
                  </li>
                  <li>
                    <button
                      className="dropdown-item"
                      onClick={selectOutOfStock}
                    >
                      Out of stock
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Row 3: Export Tools & Bulk Actions */}
          <div className="toolbar-section d-flex gap-2 flex-wrap align-items-center">
            <div className="d-flex gap-2">
              <button
                className="btn btn-outline-dark"
                onClick={() => exportCSV(false)}
              >
                <FileText size={14} /> Export CSV (All)
              </button>
              <button
                className="btn btn-outline-dark"
                onClick={() => exportCSV(true)}
              >
                <FileText size={14} /> Export CSV (Selected)
              </button>
              <button
                className="btn btn-outline-dark"
                onClick={() => {
                  buildPdfContent();
                  setTimeout(exportPdfSelected, 200);
                }}
              >
                <FileText size={14} /> Export PDF (Selected)
              </button>
              <button
                className="btn btn-outline-dark"
                onClick={handlePrintBarcodes}
              >
                <Printer size={14} /> Barcodes / QR
              </button>
            </div>

            <div className="ms-auto d-flex gap-2">
              <div className="dropdown">
                <button
                  className="btn btn-outline-danger dropdown-toggle"
                  data-bs-toggle="dropdown"
                >
                  <Trash2 size={14} /> Bulk Actions
                </button>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li>
                    <button className="dropdown-item" onClick={deleteSelected}>
                      <Trash2 size={14} /> Delete selected
                    </button>
                  </li>
                  <li>
                    <button
                      className="dropdown-item"
                      onClick={openBulkStockModal}
                    >
                      <BarChart2 size={14} /> Update stock
                    </button>
                  </li>
                </ul>
              </div>

              <button
                className="btn btn-outline-secondary"
                onClick={() => {
                  setSelectedIds(new Set());
                  setSelectMode(false);
                }}
              >
                Clear Selection
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* TABLE / MOBILE STACK */}
      <div className="card shadow-sm mb-3">
        <div className="card-body p-0">
          <div className="responsive-table">
            <table className="table mb-0 admin-table">
              <thead>
                <tr>
                  <th style={{ width: 44 }}>
                    {/* Master checkbox for current page */}
                    <input
                      ref={headerCheckboxRef}
                      type="checkbox"
                      aria-label="Select page"
                      // checked / indeterminate handled in effect; keep onChange for toggle
                      onChange={togglePageSelection}
                      // style to force accent color so it isn't gray on browsers that respect it
                      style={{ accentColor: "#0d6efd" }}
                    />
                  </th>
                  <th>ID</th>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Brand</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th style={{ width: 180 }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center p-4">
                      No products found.
                    </td>
                  </tr>
                ) : (
                  paginated.map((p) => (
                    <tr
                      key={p._id}
                      className={(p.quantity || 0) < 10 ? "low-stock-row" : ""}
                    >
                      <td data-label="Select">
                        <input
                          type="checkbox"
                          aria-label={`Select product ${p.name}`}
                          checked={selectedIds.has(p._id)}
                          onChange={() => toggleRow(p._id)}
                          style={{ accentColor: "#0d6efd" }}
                        />
                      </td>

                      <td data-label="ID" className="table-id">
                        {p._id}
                      </td>

                      <td data-label="Image">
                        <img
                          src={`http://localhost:5000/uploads/${p.image}`}
                          alt={p.name}
                          className="product-img"
                        />
                      </td>

                      <td data-label="Name" className="fw-semibold">
                        {p.name}
                      </td>
                      <td data-label="Brand">{p.brand}</td>
                      <td data-label="Price">
                        ₱{Number(p.price || 0).toLocaleString()}
                      </td>
                      <td data-label="Stock">{p.quantity}</td>

                      <td data-label="Actions">
                        <div className="d-flex gap-2 justify-content-center flex-wrap">
                          <button
                            className="btn btn-info btn-sm d-flex align-items-center gap-1"
                            onClick={() => setViewProduct(p)}
                          >
                            <Eye size={14} /> View
                          </button>
                          <Link
                            to={`/admin/edit/${p._id}`}
                            className="btn btn-warning btn-sm d-flex align-items-center gap-1"
                          >
                            <Edit3 size={14} /> Edit
                          </Link>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(p._id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="card-footer d-flex justify-content-between align-items-center">
          <div>
            <small className="text-muted">
              Showing {(page - 1) * perPage + 1} -{" "}
              {Math.min(filtered.length, page * perPage)} of {filtered.length}
            </small>
          </div>

          <div className="d-flex gap-2 align-items-center">
            <button
              className="btn btn-outline-primary btn-sm"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </button>
            <span>
              Page {page} / {maxPage}
            </span>
            <button
              className="btn btn-outline-primary btn-sm"
              disabled={page === maxPage}
              onClick={() => setPage((p) => Math.min(maxPage, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Stock Modal */}
      {bulkStockModalOpen && (
        <div className="modal fade show d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  Update Stock for Selected ({selectedIds.size})
                </h5>
                <button
                  className="btn-close"
                  onClick={() => setBulkStockModalOpen(false)}
                ></button>
              </div>
              <div className="modal-body">
                <label className="form-label">New stock value</label>
                <input
                  className="form-control"
                  type="number"
                  min="0"
                  value={bulkStockValue}
                  onChange={(e) => setBulkStockValue(e.target.value)}
                />
                <p className="mt-2 text-muted">
                  This sets the same stock for all selected products.
                </p>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setBulkStockModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  onClick={applyBulkStockUpdate}
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Product Modal */}
      {viewProduct && (
        <div className="modal fade show d-block" tabIndex="-1">
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Product Details</h5>
                <button
                  className="btn-close"
                  onClick={() => setViewProduct(null)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-5 text-center">
                    <img
                      src={`http://localhost:5000/uploads/${viewProduct.image}`}
                      alt=""
                      style={{
                        width: 220,
                        height: 220,
                        objectFit: "cover",
                        borderRadius: 8,
                      }}
                    />
                  </div>
                  <div className="col-md-7">
                    <h4>{viewProduct.name}</h4>
                    <p>
                      <strong>Brand:</strong> {viewProduct.brand}
                    </p>
                    <p>
                      <strong>Category:</strong> {viewProduct.category}
                    </p>
                    <p>
                      <strong>Price:</strong> ₱{viewProduct.price}
                    </p>
                    <p>
                      <strong>Quantity:</strong> {viewProduct.quantity}
                    </p>
                    <p>
                      <strong>Description:</strong> {viewProduct.description}
                    </p>

                    <div className="d-flex gap-2 mt-3">
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => setViewProduct(null)}
                      >
                        Close
                      </button>
                      <Link
                        to={`/admin/edit/${viewProduct._id}`}
                        className="btn btn-warning"
                      >
                        Edit
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Barcode / QR Modal */}
      {barcodeModalOpen && (
        <div className="modal fade show d-block" tabIndex="-1">
          <div className="modal-dialog modal-xl">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Barcodes & QR codes (selected)</h5>
                <button
                  className="btn-close"
                  onClick={() => setBarcodeModalOpen(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="d-flex flex-wrap gap-3">
                  {products
                    .filter((p) => selectedIds.has(p._id))
                    .map((p) => (
                      <div
                        key={p._id}
                        className="barcode-card p-3 border rounded text-center"
                      >
                        <div style={{ marginBottom: 8 }}>
                          <img
                            src={`http://localhost:5000/uploads/${p.image}`}
                            alt={p.name}
                            style={{
                              width: 140,
                              height: 90,
                              objectFit: "cover",
                              borderRadius: 6,
                            }}
                          />
                        </div>

                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            marginBottom: 6,
                          }}
                        >
                          {p.name}
                        </div>

                        <canvas
                          id={`bc-${p._id}`}
                          ref={(el) => {
                            if (el && !el.dataset.rendered) {
                              try {
                                JsBarcode(el, String(p._id).slice(-12), {
                                  format: "CODE128",
                                  displayValue: true,
                                  width: 2,
                                  height: 40,
                                });
                                el.dataset.rendered = "1";
                              } catch (err) {
                                console.error(err);
                              }
                            }
                          }}
                        />

                        <div style={{ marginTop: 8 }}>
                          <QRCodeCanvas
                            value={String(p._id)}
                            size={90}
                            level="H"
                          />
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
                >
                  Print
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden PDF area used for PDF generation */}
      <div
        style={{ position: "absolute", left: -9999, top: -9999 }}
        aria-hidden
      >
        <div ref={pdfRef} id="pdf-area"></div>
      </div>
    </div>
  );
}
