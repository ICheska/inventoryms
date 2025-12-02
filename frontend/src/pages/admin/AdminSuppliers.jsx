import { useState, useEffect } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Select from "react-select";

import AdminSidebar from "../../components/AdminSidebar";
import "./AdminSuppliers.css";

import {
  Truck,
  User,
  Phone,
  Mail,
  MapPin,
  Plus,
  CheckCircle,
  AlertCircle,
  Loader2,
  Building,
  Map as MapIcon,
  Edit,
  Trash2,
  XCircle,
} from "lucide-react";

import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

function ChangeView({ center }) {
  const map = useMap();
  map.setView(center, 15);
  return null;
}

const REGION_ORDER = [
  "Region I",
  "Region II",
  "Region III",
  "Region IV-A",
  "MIMAROPA",
  "Region V",
  "Region VI",
  "Region VII",
  "Region VIII",
  "Region IX",
  "Region X",
  "Region XI",
  "Region XII",
  "Region XIII",
  "NCR",
  "CAR",
  "BARMM",
];

export default function AdminSuppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mapLoading, setMapLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Map States
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [mapCenter, setMapCenter] = useState([14.5995, 120.9842]);
  const [selectedSupplierName, setSelectedSupplierName] = useState("");
  const [selectedAddress, setSelectedAddress] = useState("");

  // Edit State
  const [editId, setEditId] = useState(null);
  const [originalAddress, setOriginalAddress] = useState("");

  // Location Data
  const [regions, setRegions] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);
  const [barangays, setBarangays] = useState([]);

  // Selections
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [selectedProvince, setSelectedProvince] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [selectedBarangay, setSelectedBarangay] = useState(null);

  const [locLoading, setLocLoading] = useState({
    region: false,
    province: false,
    city: false,
    brgy: false,
  });

  const [form, setForm] = useState({
    name: "",
    contact: "",
    email: "",
    street: "",
  });

  const token = JSON.parse(localStorage.getItem("userInfo"))?.token;

  // --- LOAD REGIONS ---
  useEffect(() => {
    const fetchRegions = async () => {
      setLocLoading((prev) => ({ ...prev, region: true }));
      try {
        const res = await axios.get("https://psgc.gitlab.io/api/regions/");
        const options = res.data.map((r) => ({
          label: `${r.name} (${r.regionName})`,
          value: r.code,
          shortCode: r.regionName,
        }));
        const sortedOptions = options.sort((a, b) => {
          const indexA = REGION_ORDER.indexOf(a.shortCode);
          const indexB = REGION_ORDER.indexOf(b.shortCode);
          const valA = indexA === -1 ? 999 : indexA;
          const valB = indexB === -1 ? 999 : indexB;
          return valA - valB;
        });
        setRegions(sortedOptions);
      } catch (err) {
        console.error(err);
      } finally {
        setLocLoading((prev) => ({ ...prev, region: false }));
      }
    };
    fetchRegions();
    if (token) loadSuppliers();
    // eslint-disable-next-line
  }, [token]);

  const handleRegionChange = async (option) => {
    setSelectedRegion(option);
    setSelectedProvince(null);
    setSelectedCity(null);
    setSelectedBarangay(null);
    setProvinces([]);
    setCities([]);
    setBarangays([]);

    const regionCode = option.value;
    if (option.label.includes("NCR")) {
      fetchCities(regionCode, true);
    } else {
      setLocLoading((prev) => ({ ...prev, province: true }));
      try {
        const res = await axios.get(
          `https://psgc.gitlab.io/api/regions/${regionCode}/provinces/`
        );
        const options = res.data.map((p) => ({ label: p.name, value: p.code }));
        setProvinces(options.sort((a, b) => a.label.localeCompare(b.label)));
      } catch (err) {
        console.error(err);
      } finally {
        setLocLoading((prev) => ({ ...prev, province: false }));
      }
    }
  };

  const handleProvinceChange = async (option) => {
    setSelectedProvince(option);
    setSelectedCity(null);
    setSelectedBarangay(null);
    setCities([]);
    setBarangays([]);
    fetchCities(option.value, false);
  };

  const fetchCities = async (code, isRegion) => {
    setLocLoading((prev) => ({ ...prev, city: true }));
    try {
      const endpoint = isRegion
        ? `https://psgc.gitlab.io/api/regions/${code}/cities-municipalities/`
        : `https://psgc.gitlab.io/api/provinces/${code}/cities-municipalities/`;

      const res = await axios.get(endpoint);
      const options = res.data.map((c) => ({ label: c.name, value: c.code }));
      setCities(options.sort((a, b) => a.label.localeCompare(b.label)));
    } catch (err) {
      console.error(err);
    } finally {
      setLocLoading((prev) => ({ ...prev, city: false }));
    }
  };

  const handleCityChange = async (option) => {
    setSelectedCity(option);
    setSelectedBarangay(null);
    setBarangays([]);
    setLocLoading((prev) => ({ ...prev, brgy: true }));
    try {
      const res = await axios.get(
        `https://psgc.gitlab.io/api/cities-municipalities/${option.value}/barangays/`
      );
      const options = res.data.map((b) => ({ label: b.name, value: b.code }));
      setBarangays(options.sort((a, b) => a.label.localeCompare(b.label)));
    } catch (err) {
      console.error(err);
    } finally {
      setLocLoading((prev) => ({ ...prev, brgy: false }));
    }
  };

  const loadSuppliers = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/suppliers", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuppliers(data.suppliers || data || []);
    } catch (err) {
      console.log("Error:", err);
    }
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleContactChange = (e) => {
    let val = e.target.value.replace(/[^0-9]/g, "");
    if (val.startsWith("0")) val = val.substring(1);
    if (val.length > 0 && val[0] !== "9") return;
    if (val.length > 10) val = val.slice(0, 10);
    setForm({ ...form, contact: val });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.contact.length !== 10)
      return alert("Contact number must be exactly 10 digits.");

    let fullAddress = originalAddress;
    if (selectedRegion && selectedCity && selectedBarangay) {
      const addressParts = [
        form.street || "",
        `Brgy. ${selectedBarangay.label}`,
        selectedCity.label,
        selectedProvince ? selectedProvince.label : "",
        selectedRegion.label.split("(")[0].trim(),
        "Philippines",
      ];
      fullAddress = addressParts.filter(Boolean).join(", ");
    } else if (!editId) {
      return alert("Please select Region, City, and Barangay.");
    }

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const fullContact = `+63${form.contact}`;
      const payload = {
        name: form.name,
        email: form.email,
        contact: fullContact,
        address: fullAddress,
      };

      if (editId) {
        await axios.put(
          `http://localhost:5000/api/suppliers/${editId}`,
          payload,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setMessage({ type: "success", text: "Supplier updated successfully!" });
      } else {
        await axios.post("http://localhost:5000/api/suppliers", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMessage({ type: "success", text: "Supplier added successfully!" });
      }

      resetForm();
      loadSuppliers();
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (err) {
      console.log("Error:", err);
      setMessage({
        type: "danger",
        text: editId ? "Failed to update." : "Failed to add.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this supplier?"))
      return;
    try {
      await axios.delete(`http://localhost:5000/api/suppliers/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuppliers(suppliers.filter((s) => s._id !== id));
      alert("Supplier deleted.");
    } catch (err) {
      alert("Failed to delete supplier.");
    }
  };

  const handleEdit = (s) => {
    setEditId(s._id);
    setOriginalAddress(s.address);
    setForm({
      name: s.name,
      email: s.email,
      contact: s.contact ? s.contact.replace("+63", "") : "",
      street: "",
    });
    setSelectedRegion(null);
    setSelectedProvince(null);
    setSelectedCity(null);
    setSelectedBarangay(null);
    window.scrollTo(0, 0);
  };

  const resetForm = () => {
    setEditId(null);
    setOriginalAddress("");
    setForm({ name: "", contact: "", email: "", street: "" });
    setSelectedRegion(null);
    setSelectedProvince(null);
    setSelectedCity(null);
    setSelectedBarangay(null);
  };

  const handleViewMap = async (address, name) => {
    if (!address) return alert("No address provided.");
    setSelectedSupplierName(name);
    setSelectedAddress(address);
    setMapModalOpen(true);
    setMapLoading(true);

    try {
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          address
        )}`
      );
      if (response.data && response.data.length > 0) {
        const { lat, lon } = response.data[0];
        setMapCenter([parseFloat(lat), parseFloat(lon)]);
      } else {
        alert("Location not found on map.");
        setMapCenter([14.5995, 120.9842]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setMapLoading(false);
    }
  };

  const customStyles = {
    control: (provided, state) => ({
      ...provided,
      borderColor: state.isFocused ? "#db2777" : "#dee2e6",
      boxShadow: state.isFocused ? "0 0 0 1px #db2777" : "none",
      "&:hover": { borderColor: "#db2777" },
      fontSize: "0.85rem",
      backgroundColor: "#f8f9fa",
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected
        ? "#db2777"
        : state.isFocused
        ? "#fce7f3"
        : null,
      color: state.isSelected ? "white" : "#333",
      fontSize: "0.85rem",
    }),
  };

  return (
    <div className="container-fluid bg-light min-vh-100 p-0">
      <AdminSidebar />

      <div className="admin-main-content">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 pt-3 pt-md-0">
          <h2 className="fw-bold text-dark d-flex align-items-center gap-2">
            <Truck size={28} className="text-primary" /> Supplier Management
          </h2>
        </div>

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
          {/* LEFT: Add/Edit Form */}
          <div className="col-12 col-lg-5">
            <div className="card shadow-sm border-0">
              <div className="card-header bg-white py-3 position-relative text-center">
                {/* CENTERED TITLE */}
                <h5 className="mb-0 fw-bold text-primary">
                  {editId ? "Edit Supplier" : "Add New Supplier"}
                </h5>
                {/* Absolute Positioned Cancel Button to keep text centered */}
                {editId && (
                  <button
                    className="btn btn-sm btn-outline-secondary position-absolute end-0 top-50 translate-middle-y me-3"
                    onClick={resetForm}
                  >
                    <XCircle size={14} className="me-1" /> Cancel
                  </button>
                )}
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label fw-bold small">
                      Supplier Name
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <User size={18} />
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        placeholder="Company Name"
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold small">
                      Contact Number
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light ps-3 pe-3 fw-bold text-dark border-end-0">
                        🇵🇭 +63
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        className="form-control border-start-0 ps-1"
                        name="contact"
                        value={form.contact}
                        onChange={handleContactChange}
                        placeholder="912 345 6789"
                        required
                      />
                    </div>
                    <div
                      className="form-text text-end"
                      style={{
                        fontSize: "0.75rem",
                        color: form.contact.length === 10 ? "green" : "#666",
                      }}
                    >
                      {form.contact.length}/10 Digits
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold small">
                      Email Address
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <Mail size={18} />
                      </span>
                      <input
                        type="email"
                        className="form-control"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="supplier@email.com"
                      />
                    </div>
                  </div>

                  <hr className="my-4 text-muted" />
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="fw-bold text-dark mb-0">
                      Address (Philippines)
                    </h6>
                    {editId && !selectedRegion && (
                      <small className="text-muted fst-italic">
                        Leave blank to keep old address
                      </small>
                    )}
                  </div>

                  {/* 1. Region */}
                  <div className="mb-2">
                    <label className="form-label small text-muted">
                      Region{" "}
                      {(!editId || selectedRegion) && (
                        <span className="text-danger">*</span>
                      )}
                    </label>
                    <Select
                      options={regions}
                      value={selectedRegion}
                      onChange={handleRegionChange}
                      isLoading={locLoading.region}
                      styles={customStyles}
                      placeholder="Select Region..."
                    />
                  </div>

                  {/* 2. Province */}
                  {selectedRegion && !selectedRegion.label.includes("NCR") && (
                    <div className="mb-2">
                      <label className="form-label small text-muted">
                        Province <span className="text-danger">*</span>
                      </label>
                      <Select
                        options={provinces}
                        value={selectedProvince}
                        onChange={handleProvinceChange}
                        isLoading={locLoading.province}
                        styles={customStyles}
                        placeholder="Select Province..."
                      />
                    </div>
                  )}

                  <div className="row">
                    <div className="col-md-6 mb-2">
                      <label className="form-label small text-muted">
                        City / Municipality{" "}
                        <span className="text-danger">*</span>
                      </label>
                      <Select
                        options={cities}
                        value={selectedCity}
                        onChange={handleCityChange}
                        isDisabled={!cities.length}
                        isLoading={locLoading.city}
                        styles={customStyles}
                        placeholder="Select City..."
                      />
                    </div>

                    <div className="col-md-6 mb-2">
                      <label className="form-label small text-muted">
                        Barangay <span className="text-danger">*</span>
                      </label>
                      <Select
                        options={barangays}
                        value={selectedBarangay}
                        onChange={setSelectedBarangay}
                        isDisabled={!barangays.length}
                        isLoading={locLoading.brgy}
                        styles={customStyles}
                        placeholder="Select Brgy..."
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label small text-muted">
                      Street / Unit (Optional)
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <Building size={18} />
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        name="street"
                        value={form.street}
                        onChange={handleChange}
                        placeholder="Unit 101, Main St."
                      />
                    </div>
                  </div>

                  <button
                    className="btn btn-primary w-100 py-2 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? (
                      "Processing..."
                    ) : (
                      <>
                        {editId ? (
                          <CheckCircle size={20} />
                        ) : (
                          <Plus size={20} />
                        )}
                        {editId ? "Update Supplier" : "Save Supplier"}
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* RIGHT: List */}
          <div className="col-12 col-lg-7">
            <div className="card shadow-sm border-0 h-100 bg-transparent bg-lg-white">
              <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center rounded-top">
                <h5 className="mb-0 fw-bold">Supplier List</h5>
                <span className="badge bg-secondary">
                  {suppliers.length} Records
                </span>
              </div>
              <div className="card-body p-0">
                {/* DESKTOP TABLE */}
                <div className="table-responsive d-none d-md-block">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th style={{ width: "20%" }}>Name</th>
                        <th style={{ width: "25%" }}>Contact Info</th>
                        <th style={{ width: "35%" }}>Address</th>
                        <th style={{ width: "20%" }} className="text-end">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {suppliers.length === 0 ? (
                        <tr>
                          <td
                            colSpan="4"
                            className="text-center py-5 text-muted"
                          >
                            <p>No suppliers found.</p>
                          </td>
                        </tr>
                      ) : (
                        suppliers.map((s) => (
                          <tr
                            key={s._id}
                            className={editId === s._id ? "table-active" : ""}
                          >
                            <td>
                              <div className="fw-bold text-dark">{s.name}</div>
                            </td>
                            <td>
                              <div className="d-flex flex-column small">
                                {s.contact && (
                                  <span className="text-muted">
                                    <Phone size={14} /> {s.contact}
                                  </span>
                                )}
                                {s.email && (
                                  <span className="text-muted">
                                    <Mail size={14} /> {s.email}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td>
                              <div
                                className="small text-muted text-truncate"
                                style={{ maxWidth: "180px" }}
                                title={s.address}
                              >
                                {s.address || "N/A"}
                              </div>
                            </td>
                            <td className="text-end">
                              <div className="d-flex justify-content-end gap-2">
                                {s.address && (
                                  <button
                                    className="btn btn-sm btn-outline-info border-0"
                                    onClick={() =>
                                      handleViewMap(s.address, s.name)
                                    }
                                    title="View Map"
                                  >
                                    <MapIcon size={16} />
                                  </button>
                                )}
                                <button
                                  className="btn btn-sm btn-outline-primary border-0"
                                  onClick={() => handleEdit(s)}
                                  title="Edit"
                                >
                                  <Edit size={16} />
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-danger border-0"
                                  onClick={() => handleDelete(s._id)}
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

                {/* MOBILE CARDS (Correctly placed outside desktop check) */}
                <div className="d-md-none p-3">
                  {suppliers.length === 0 ? (
                    <div className="text-center py-5 text-muted bg-white rounded border">
                      <Truck size={40} className="mb-2 opacity-25" />
                      <p className="mb-0">No suppliers found.</p>
                    </div>
                  ) : (
                    suppliers.map((s) => (
                      <div key={s._id} className="supplier-mobile-card">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <h5 className="fw-bold text-primary mb-0">
                            {s.name}
                          </h5>
                          <div className="d-flex gap-2">
                            <button
                              className="btn btn-sm btn-light text-primary border"
                              onClick={() => handleEdit(s)}
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              className="btn btn-sm btn-light text-danger border"
                              onClick={() => handleDelete(s._id)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        <hr className="my-2 opacity-25" />
                        <div className="supplier-label">Contact Info</div>
                        <div className="supplier-value">
                          {s.contact && (
                            <div className="d-flex align-items-center gap-2 mb-1">
                              <Phone size={14} /> {s.contact}
                            </div>
                          )}
                          {s.email && (
                            <div className="d-flex align-items-center gap-2">
                              <Mail size={14} /> {s.email}
                            </div>
                          )}
                        </div>
                        <div className="supplier-label">Address</div>
                        <div className="supplier-value d-flex align-items-center justify-content-between">
                          <div className="d-flex align-items-center gap-2">
                            <MapPin size={14} className="flex-shrink-0" />
                            {s.address || "N/A"}
                          </div>
                          {s.address && (
                            <button
                              className="btn btn-sm btn-light border text-primary"
                              onClick={() => handleViewMap(s.address, s.name)}
                            >
                              Map
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Map Modal */}
      {mapModalOpen && (
        <>
          <div className="modal-backdrop fade show"></div>
          <div className="modal fade show d-block" tabIndex="-1">
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content shadow">
                <div className="modal-header bg-white">
                  <h5 className="modal-title d-flex align-items-center gap-2">
                    <MapPin size={20} className="text-danger" /> Location:{" "}
                    <span className="fw-bold">{selectedSupplierName}</span>
                  </h5>
                  <button
                    className="btn-close"
                    onClick={() => setMapModalOpen(false)}
                  ></button>
                </div>
                <div className="modal-body p-0 position-relative">
                  {mapLoading && (
                    <div
                      className="position-absolute w-100 h-100 bg-white d-flex flex-column align-items-center justify-content-center"
                      style={{ zIndex: 1000, opacity: 0.8 }}
                    >
                      <Loader2
                        size={40}
                        className="text-primary animate-spin mb-2"
                      />
                      <p className="fw-bold text-muted">
                        Searching Location...
                      </p>
                    </div>
                  )}
                  <MapContainer
                    center={mapCenter}
                    zoom={15}
                    style={{ height: "400px", width: "100%" }}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution="&copy; OpenStreetMap"
                    />
                    <ChangeView center={mapCenter} />
                    <Marker position={mapCenter}>
                      <Popup>
                        <strong>{selectedSupplierName}</strong>
                        <br />
                        {selectedAddress}
                      </Popup>
                    </Marker>
                  </MapContainer>
                </div>
                <div className="modal-footer bg-light">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setMapModalOpen(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
