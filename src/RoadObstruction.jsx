
import React, { useEffect, useMemo, useState } from "react";
import {
  Construction,
  Droplets,
  AlertTriangle,
  Ban,
  Search,
  RefreshCw,
  MapPin,
  Activity,
  Plus,
  Pencil,
  Trash2,
  CheckCircle,
  X,
  Eye
} from "lucide-react";

const API_URL = "http://127.0.0.1:5000/api";

const getAuthHeaders = (includeJson = false) => {
  const token = sessionStorage.getItem("admin_token");

  if (!token) {
    window.dispatchEvent(new Event("admin-unauthorized"));
    throw new Error("Authentication required. Please sign in again.");
  }

  return {
    ...(includeJson ? { "Content-Type": "application/json" } : {}),
    Authorization: `Bearer ${token}`
  };
};

const checkAuthResponse = response => {
  if (response.status === 401) {
    sessionStorage.removeItem("admin_token");
    window.dispatchEvent(new Event("admin-unauthorized"));
    throw new Error("Session expired. Please sign in again.");
  }
};

const obstructionTypes = [
  "Road Blockage",
  "Road Closed",
  "Under Construction",
  "Water Flowing",
  "Bridge Overflow"
];

const initialForm = {
  obstruction_type: "Road Blockage",
  description: "",
  location: "",
  latitude: "",
  longitude: "",
  severity: "Medium",
  status: "active"
};

const icons = {
  "Road Blockage": Ban,
  "Road Closed": AlertTriangle,
  "Under Construction": Construction,
  "Water Flowing": Droplets,
  "Bridge Overflow": Activity
};

const normalizeStatus = value =>
  String(value || "active").toLowerCase();

function RoadObstruction() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchRecords = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/obstructions`, {
        headers: getAuthHeaders()
      });

      checkAuthResponse(response);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load obstruction records.");
      }

      const obstructionList = Array.isArray(data)
        ? data
        : Array.isArray(data.obstructions)
          ? data.obstructions
          : [];

      setRecords(obstructionList);
    } catch (err) {
      setError(err.message || "Backend connection failed.");
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const stats = useMemo(() => {
    const activeRecords = records.filter(
      record => normalizeStatus(record.status) === "active"
    );

    return {
      total: records.length,
      active: activeRecords.length,
      resolved: records.filter(
        record => normalizeStatus(record.status) === "resolved"
      ).length,
      critical: activeRecords.filter(
        record => String(record.severity || "").toLowerCase() === "critical"
      ).length
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter(record => {
      const searchText = search.toLowerCase().trim();

      const searchMatch = [
        record.location,
        record.obstruction_type,
        record.description,
        record.id
      ].some(value =>
        String(value || "").toLowerCase().includes(searchText)
      );

      return (
        searchMatch &&
        (typeFilter === "All" || record.obstruction_type === typeFilter) &&
        (severityFilter === "All" || record.severity === severityFilter) &&
        (statusFilter === "All" ||
          normalizeStatus(record.status) === statusFilter)
      );
    });
  }, [records, search, typeFilter, severityFilter, statusFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const openEditModal = record => {
    setEditingId(record.id);

    setForm({
      obstruction_type: record.obstruction_type || "Road Blockage",
      description: record.description || "",
      location: record.location || "",
      latitude: record.latitude ?? "",
      longitude: record.longitude ?? "",
      severity: record.severity || "Medium",
      status: normalizeStatus(record.status)
    });

    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const handleFormChange = event => {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async event => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const latitude =
      form.latitude === "" ? null : Number(form.latitude);

    const longitude =
      form.longitude === "" ? null : Number(form.longitude);

    if (
      latitude !== null &&
      (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)
    ) {
      setError("Latitude must be between -90 and 90.");
      setSaving(false);
      return;
    }

    if (
      longitude !== null &&
      (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)
    ) {
      setError("Longitude must be between -180 and 180.");
      setSaving(false);
      return;
    }

    const payload = {
      obstruction_type: form.obstruction_type,
      description: form.description.trim(),
      location: form.location.trim(),
      latitude,
      longitude,
      severity: form.severity,
      status: form.status
    };

    try {
      const response = await fetch(
        editingId
          ? `${API_URL}/obstructions/${editingId}`
          : `${API_URL}/obstructions`,
        {
          method: editingId ? "PUT" : "POST",
          headers: getAuthHeaders(true),
          body: JSON.stringify(payload)
        }
      );

      checkAuthResponse(response);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save obstruction.");
      }

      setModalOpen(false);
      setForm({ ...initialForm });
      setEditingId(null);

      setSuccess(
        editingId
          ? "Obstruction updated successfully."
          : "Obstruction added successfully."
      );

      await fetchRecords();
    } catch (err) {
      setError(err.message || "Unable to save obstruction.");
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async record => {
    const currentStatus = normalizeStatus(record.status);
    const newStatus = currentStatus === "active" ? "resolved" : "active";

    if (!window.confirm(`Change obstruction status to ${newStatus}?`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/obstructions/${record.id}`,
        {
          method: "PUT",
          headers: getAuthHeaders(true),
          body: JSON.stringify({
            obstruction_type: record.obstruction_type,
            description: record.description || "",
            location: record.location || "",
            latitude: record.latitude ?? null,
            longitude: record.longitude ?? null,
            severity: record.severity || "Medium",
            status: newStatus
          })
        }
      );

      checkAuthResponse(response);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Status update failed.");
      }

      setSelectedRecord(null);
      setSuccess(
        newStatus === "resolved"
          ? "Obstruction marked as resolved."
          : "Obstruction reopened successfully."
      );

      await fetchRecords();
    } catch (err) {
      setError(err.message || "Status update failed.");
    }
  };

  const deleteRecord = async id => {
    if (!window.confirm("Are you sure you want to delete this record?")) {
      return;
    }

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/obstructions/${id}`,
        {
          method: "DELETE",
          headers: getAuthHeaders()
        }
      );

      checkAuthResponse(response);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Delete failed.");
      }

      setSelectedRecord(null);
      setSuccess("Obstruction deleted successfully.");

      await fetchRecords();
    } catch (err) {
      setError(err.message || "Unable to delete obstruction.");
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = value => {
    if (!value) return "—";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleString("en-IN");
  };

  return (
    <div className="road-page">
      <style>{`
        .road-page { color:#e5e7eb; }
        .road-page * { box-sizing:border-box; }
        .road-heading { display:flex; justify-content:space-between; align-items:center; gap:16px; flex-wrap:wrap; margin-bottom:24px; }
        .road-heading h2 { margin:0 0 7px; font-size:25px; }
        .road-heading p { margin:0; color:#94a3b8; font-size:14px; }
        .detection-badge { background:#422006; color:#fbbf24; border:1px solid #854d0e; border-radius:20px; padding:9px 13px; font-size:12px; }
        .obstruction-summary { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:16px; margin-bottom:22px; }
        .summary-card { background:#111c31; border:1px solid #263650; border-radius:12px; padding:19px; display:flex; align-items:center; gap:14px; min-width:0; }
        .summary-icon { width:44px; height:44px; border-radius:10px; display:grid; place-items:center; background:#1e3150; color:#60a5fa; flex-shrink:0; }
        .summary-card h3 { margin:0 0 5px; font-size:23px; }
        .summary-card p { margin:0; color:#94a3b8; font-size:12px; }
        .obstruction-panel { background:#111c31; border:1px solid #263650; border-radius:12px; padding:20px; }
        .obstruction-panel-heading { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:20px; }
        .obstruction-panel-heading h3 { margin:0; display:flex; align-items:center; gap:9px; font-size:17px; }
        .obstruction-toolbar { display:flex; gap:10px; flex-wrap:wrap; margin-bottom:18px; }
        .road-search { display:flex; align-items:center; gap:9px; background:#0b1425; border:1px solid #334155; padding:0 12px; border-radius:8px; flex:1; min-width:190px; }
        .road-search input { background:transparent; border:0; outline:0; color:white; width:100%; padding:11px 0; }
        .road-control { background:#0b1425; border:1px solid #334155; color:#e5e7eb; border-radius:8px; padding:10px; min-width:120px; }
        .road-btn { border:0; border-radius:8px; padding:10px 14px; display:inline-flex; align-items:center; justify-content:center; gap:7px; cursor:pointer; font-weight:600; font-size:13px; }
        .road-primary { background:#2563eb; color:white; }
        .road-secondary { background:#253650; color:#e2e8f0; }
        .road-btn:disabled { opacity:.5; cursor:not-allowed; }
        .road-table-wrap { width:100%; overflow-x:auto; }
        .road-table { width:100%; border-collapse:collapse; min-width:850px; text-align:left; }
        .road-table th { padding:13px 12px; color:#94a3b8; font-size:11px; text-transform:uppercase; border-bottom:1px solid #334155; }
        .road-table td { padding:15px 12px; font-size:13px; border-bottom:1px solid #263650; }
        .road-table tbody tr:hover { background:#182841; }
        .road-type { display:flex; align-items:center; gap:9px; font-weight:600; }
        .road-type-icon { color:#60a5fa; }
        .road-location { display:flex; gap:6px; align-items:center; color:#cbd5e1; }
        .road-tag { display:inline-block; padding:5px 9px; border-radius:20px; font-size:11px; font-weight:600; text-transform:capitalize; }
        .tag-critical { background:#7f1d1d; color:#fecaca; }
        .tag-high { background:#78350f; color:#fde68a; }
        .tag-medium { background:#1e3a8a; color:#bfdbfe; }
        .tag-low { background:#164e63; color:#a5f3fc; }
        .tag-active { background:#713f12; color:#fde68a; }
        .tag-resolved { background:#14532d; color:#bbf7d0; }
        .road-actions { display:flex; gap:6px; }
        .road-icon-btn { border:1px solid #334155; background:#1e293b; color:#cbd5e1; border-radius:7px; padding:7px; cursor:pointer; display:grid; place-items:center; }
        .road-icon-btn:hover { background:#334155; }
        .road-icon-btn:disabled { opacity:.5; cursor:not-allowed; }
        .road-empty { text-align:center; padding:55px 15px; color:#94a3b8; }
        .road-empty h3 { color:#e2e8f0; margin-bottom:8px; }
        .road-alert { padding:12px 15px; border:1px solid #991b1b; background:#450a0a; color:#fecaca; border-radius:8px; margin-bottom:15px; display:flex; justify-content:space-between; gap:10px; }
        .road-success { padding:12px 15px; border:1px solid #166534; background:#052e16; color:#bbf7d0; border-radius:8px; margin-bottom:15px; }
        .road-modal-backdrop { position:fixed; inset:0; z-index:1000; background:#000a; display:flex; align-items:center; justify-content:center; padding:15px; overflow-y:auto; }
        .road-modal { width:100%; max-width:560px; max-height:90vh; overflow-y:auto; background:#111c31; border:1px solid #334155; border-radius:14px; padding:22px; }
        .road-modal-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:20px; }
        .road-modal-header h3 { margin:0; font-size:19px; }
        .road-form-grid { display:grid; grid-template-columns:1fr 1fr; gap:15px; }
        .road-field { display:flex; flex-direction:column; gap:7px; }
        .road-field.full { grid-column:1/-1; }
        .road-field label { color:#cbd5e1; font-size:12px; }
        .road-field input,.road-field select,.road-field textarea { width:100%; background:#0b1425; border:1px solid #334155; border-radius:7px; color:white; padding:11px; outline:none; }
        .road-field textarea { resize:vertical; min-height:85px; }
        .road-modal-footer { display:flex; justify-content:flex-end; gap:10px; margin-top:20px; }
        .road-details { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
        .road-detail { background:#0b1425; padding:12px; border-radius:8px; }
        .road-detail small { display:block; color:#94a3b8; margin-bottom:7px; }
        .road-detail p { margin:0; overflow-wrap:anywhere; }
        @media(max-width:900px) { .obstruction-summary { grid-template-columns:repeat(2,minmax(0,1fr)); } }
        @media(max-width:560px) { .obstruction-summary { grid-template-columns:1fr 1fr; gap:9px; } .summary-card { padding:12px; gap:8px; } .summary-card h3 { font-size:19px; } .summary-card p { font-size:10px; } .road-form-grid,.road-details { grid-template-columns:1fr; } .road-field.full { grid-column:auto; } .obstruction-panel { padding:13px; } }
      `}</style>

      <div className="road-heading">
        <div>
          <h2>Road Obstruction Monitoring</h2>
          <p>Monitor road blockages, closures and bridge overflow.</p>
        </div>

        <span className="detection-badge">
          <Activity size={13} style={{ verticalAlign: "middle" }} />{" "}
          AI Detection Not Connected
        </span>
      </div>

      {error && (
        <div className="road-alert">
          <span>{error}</span>
          <button className="road-icon-btn" onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="road-success">
          {success}
        </div>
      )}

      <div className="obstruction-summary">
        {[
          { label: "Total Records", value: stats.total, icon: Activity },
          { label: "Active Obstructions", value: stats.active, icon: AlertTriangle },
          { label: "Resolved", value: stats.resolved, icon: CheckCircle },
          { label: "Critical Active", value: stats.critical, icon: Ban }
        ].map(item => {
          const Icon = item.icon;

          return (
            <div className="summary-card" key={item.label}>
              <div className="summary-icon">
                <Icon size={23} />
              </div>
              <div>
                <h3>{loading ? "..." : item.value}</h3>
                <p>{item.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="obstruction-panel">
        <div className="obstruction-panel-heading">
          <h3>
            <Activity size={19} />
            Obstruction Records
          </h3>

          <button className="road-btn road-primary" onClick={openAddModal}>
            <Plus size={17} />
            Add Obstruction
          </button>
        </div>

        <div className="obstruction-toolbar">
          <div className="road-search">
            <Search size={18} />
            <input
              placeholder="Search location or obstruction..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <select
            className="road-control"
            value={typeFilter}
            onChange={event => setTypeFilter(event.target.value)}
          >
            <option value="All">All Types</option>
            {obstructionTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

          <select
            className="road-control"
            value={severityFilter}
            onChange={event => setSeverityFilter(event.target.value)}
          >
            <option value="All">All Severity</option>
            {["Critical", "High", "Medium", "Low"].map(value => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>

          <select
            className="road-control"
            value={statusFilter}
            onChange={event => setStatusFilter(event.target.value)}
          >
            <option value="All">All Status</option>
            <option value="active">Active</option>
            <option value="resolved">Resolved</option>
          </select>

          <button
            className="road-btn road-secondary"
            onClick={fetchRecords}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        <div className="road-table-wrap">
          <table className="road-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Obstruction Type</th>
                <th>Location</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Detected At</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7">
                    <div className="road-empty">Loading obstruction records...</div>
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan="7">
                    <div className="road-empty">
                      <MapPin size={35} />
                      <h3>No obstruction records found</h3>
                      <p>
                        {records.length === 0
                          ? "Add your first obstruction record to get started."
                          : "Try changing your search or filters."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRecords.map(record => {
                  const Icon =
                    icons[record.obstruction_type] || AlertTriangle;

                  const status = normalizeStatus(record.status);
                  const severity = String(
                    record.severity || "medium"
                  ).toLowerCase();

                  return (
                    <tr key={record.id}>
                      <td>#{record.id}</td>

                      <td>
                        <div className="road-type">
                          <Icon size={17} className="road-type-icon" />
                          {record.obstruction_type}
                        </div>
                      </td>

                      <td>
                        <div className="road-location">
                          <MapPin size={14} />
                          {record.location || "Not specified"}
                        </div>
                      </td>

                      <td>
                        <span className={`road-tag tag-${severity}`}>
                          {record.severity || "Not specified"}
                        </span>
                      </td>

                      <td>
                        <span className={`road-tag tag-${status}`}>
                          {status}
                        </span>
                      </td>

                      <td>{formatDate(record.detected_at)}</td>

                      <td>
                        <div className="road-actions">
                          <button
                            className="road-icon-btn"
                            title="View Details"
                            onClick={() => setSelectedRecord(record)}
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            className="road-icon-btn"
                            title="Edit"
                            onClick={() => openEditModal(record)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="road-icon-btn"
                            title={status === "active" ? "Resolve" : "Reopen"}
                            onClick={() => updateStatus(record)}
                          >
                            <CheckCircle size={16} />
                          </button>

                          <button
                            className="road-icon-btn"
                            title="Delete"
                            onClick={() => deleteRecord(record.id)}
                            disabled={deletingId === record.id}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <p style={{ color: "#94a3b8", fontSize: 12, marginTop: 15 }}>
          Showing {filteredRecords.length} of {records.length} records
        </p>
      </div>

      {modalOpen && (
        <div
          className="road-modal-backdrop"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div className="road-modal" onClick={event => event.stopPropagation()}>
            <div className="road-modal-header">
              <h3>{editingId ? "Edit Obstruction" : "Add New Obstruction"}</h3>

              <button
                className="road-icon-btn"
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={saving}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="road-form-grid">
                <div className="road-field full">
                  <label>Obstruction Type *</label>
                  <select
                    name="obstruction_type"
                    value={form.obstruction_type}
                    onChange={handleFormChange}
                    required
                  >
                    {obstructionTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div className="road-field full">
                  <label>Location *</label>
                  <input
                    name="location"
                    placeholder="Enter road or bridge location"
                    value={form.location}
                    onChange={handleFormChange}
                    maxLength={255}
                    required
                  />
                </div>

                <div className="road-field">
                  <label>Latitude</label>
                  <input
                    type="number"
                    step="any"
                    name="latitude"
                    value={form.latitude}
                    onChange={handleFormChange}
                    placeholder="16.7000000"
                  />
                </div>

                <div className="road-field">
                  <label>Longitude</label>
                  <input
                    type="number"
                    step="any"
                    name="longitude"
                    value={form.longitude}
                    onChange={handleFormChange}
                    placeholder="74.2500000"
                  />
                </div>

                <div className="road-field">
                  <label>Severity *</label>
                  <select
                    name="severity"
                    value={form.severity}
                    onChange={handleFormChange}
                    required
                  >
                    {["Critical", "High", "Medium", "Low"].map(value => (
                      <option key={value} value={value}>{value}</option>
                    ))}
                  </select>
                </div>

                <div className="road-field">
                  <label>Status *</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="active">Active</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>

                <div className="road-field full">
                  <label>Description</label>
                  <textarea
                    name="description"
                    placeholder="Enter obstruction details..."
                    value={form.description}
                    onChange={handleFormChange}
                  />
                </div>
              </div>

              <div className="road-modal-footer">
                <button
                  type="button"
                  className="road-btn road-secondary"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="road-btn road-primary"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Record"
                      : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedRecord && (
        <div
          className="road-modal-backdrop"
          onClick={() => setSelectedRecord(null)}
        >
          <div className="road-modal" onClick={event => event.stopPropagation()}>
            <div className="road-modal-header">
              <h3>Obstruction Details #{selectedRecord.id}</h3>

              <button
                className="road-icon-btn"
                onClick={() => setSelectedRecord(null)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="road-details">
              {[
                ["Type", selectedRecord.obstruction_type],
                ["Location", selectedRecord.location],
                ["Severity", selectedRecord.severity],
                ["Status", selectedRecord.status],
                ["Latitude", selectedRecord.latitude ?? "Not available"],
                ["Longitude", selectedRecord.longitude ?? "Not available"],
                ["Detected At", formatDate(selectedRecord.detected_at)],
                ["Resolved At", formatDate(selectedRecord.resolved_at)]
              ].map(([label, value]) => (
                <div className="road-detail" key={label}>
                  <small>{label}</small>
                  <p>{value || "—"}</p>
                </div>
              ))}

              <div className="road-detail" style={{ gridColumn: "1/-1" }}>
                <small>Description</small>
                <p>
                  {selectedRecord.description || "No description available."}
                </p>
              </div>
            </div>

            <div className="road-modal-footer">
              <button
                className="road-btn road-secondary"
                onClick={() => {
                  openEditModal(selectedRecord);
                  setSelectedRecord(null);
                }}
              >
                <Pencil size={15} />
                Edit
              </button>

              <button
                className="road-btn road-primary"
                onClick={() => updateStatus(selectedRecord)}
              >
                <CheckCircle size={15} />
                {normalizeStatus(selectedRecord.status) === "active"
                  ? "Resolve Obstruction"
                  : "Reopen Obstruction"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RoadObstruction;
