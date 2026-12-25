
import React, { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Camera,
  X,
  RefreshCw,
  MapPin,
  Wifi,
  WifiOff
} from "lucide-react";
import "./CameraManagement.css";

const API_URL = "http://127.0.0.1:5000/api";

const emptyForm = {
  camera_name: "",
  camera_code: "",
  location: "",
  latitude: "",
  longitude: ""
};

export default function CameraManagement() {
  const [cameras, setCameras] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getAuthHeaders = (includeJson = false) => {
    const token = sessionStorage.getItem("admin_token");

    if (!token) {
      window.dispatchEvent(new Event("admin-unauthorized"));
      throw new Error("Session expired. Please login again.");
    }

    return {
      ...(includeJson ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`
    };
  };

  const fetchCameras = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/cameras`, {
        headers: getAuthHeaders()
      });

      const data = await response.json();

      if (response.status === 401) {
        window.dispatchEvent(new Event("admin-unauthorized"));
        throw new Error("Session expired. Please login again.");
      }

      if (!response.ok) {
        throw new Error(data.error || "Unable to load cameras");
      }

      const cameraList = Array.isArray(data)
        ? data
        : Array.isArray(data.cameras)
          ? data.cameras
          : [];

      setCameras(cameraList);
    } catch (err) {
      setError(err.message || "Backend connection failed");
      setCameras([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCameras();
  }, []);

  const onlineCameras = cameras.filter(
    camera => String(camera.status || "").toLowerCase() === "online"
  ).length;

  const offlineCameras = cameras.length - onlineCameras;

  const camerasWithLocation = cameras.filter(
    camera => String(camera.location || "").trim() !== ""
  ).length;

  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = camera => {
    setEditingId(camera.id);

    setForm({
      camera_name: camera.camera_name || "",
      camera_code: camera.camera_code || "",
      location: camera.location || "",
      latitude: camera.latitude ?? "",
      longitude: camera.longitude ?? ""
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleChange = event => {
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

    const existingCamera = cameras.find(
      camera => camera.id === editingId
    );

    const payload = {
      camera_name: form.camera_name.trim(),
      camera_code: form.camera_code.trim(),
      location: form.location.trim(),
      latitude,
      longitude,
      status: existingCamera?.status || "offline"
    };

    try {
      const response = await fetch(
        editingId
          ? `${API_URL}/cameras/${editingId}`
          : `${API_URL}/cameras`,
        {
          method: editingId ? "PUT" : "POST",
          headers: getAuthHeaders(true),
          body: JSON.stringify(payload)
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        window.dispatchEvent(new Event("admin-unauthorized"));
        throw new Error("Session expired. Please login again.");
      }

      if (!response.ok) {
        throw new Error(data.error || "Camera could not be saved");
      }

      setShowForm(false);
      setForm({ ...emptyForm });
      setEditingId(null);

      setSuccess(
        editingId
          ? "Camera updated successfully."
          : "Camera added successfully."
      );

      await fetchCameras();
    } catch (err) {
      setError(err.message || "Unable to save camera");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async camera => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${camera.camera_name}?`
    );

    if (!confirmed) return;

    setDeletingId(camera.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/cameras/${camera.id}`,
        {
          method: "DELETE",
          headers: getAuthHeaders()
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        window.dispatchEvent(new Event("admin-unauthorized"));
        throw new Error("Session expired. Please login again.");
      }

      if (!response.ok) {
        throw new Error(data.error || "Camera could not be deleted");
      }

      setSuccess("Camera deleted successfully.");
      await fetchCameras();
    } catch (err) {
      setError(err.message || "Unable to delete camera");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredCameras = cameras.filter(camera => {
    const searchText = search.toLowerCase().trim();

    return [
      camera.camera_name,
      camera.camera_code,
      camera.location
    ].some(value =>
      String(value || "").toLowerCase().includes(searchText)
    );
  });

  return (
    <section className="camera-management">
      <div className="cm-heading">
        <div>
          <h2>Camera Management</h2>
          <p>Manage registered CCTV cameras and their locations</p>
        </div>

        <div className="cm-heading-actions">
          <button
            className="cm-refresh"
            onClick={fetchCameras}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button className="cm-add" onClick={openAddForm}>
            <Plus size={17} />
            Add Camera
          </button>
        </div>
      </div>

      <div className="cm-stats">
        <div className="cm-stat">
          <Camera size={21} />
          <div>
            <span>Total Cameras</span>
            <strong>{cameras.length}</strong>
          </div>
        </div>

        <div className="cm-stat">
          <Wifi size={21} />
          <div>
            <span>Online Cameras</span>
            <strong>{onlineCameras}</strong>
          </div>
        </div>

        <div className="cm-stat">
          <WifiOff size={21} />
          <div>
            <span>Offline Cameras</span>
            <strong>{offlineCameras}</strong>
          </div>
        </div>

        <div className="cm-stat">
          <MapPin size={21} />
          <div>
            <span>Locations Registered</span>
            <strong>{camerasWithLocation}</strong>
          </div>
        </div>
      </div>

      <div className="cm-toolbar">
        <div className="cm-search">
          <Search size={17} />
          <input
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search camera, code or location..."
          />
        </div>
      </div>

      {error && <div className="cm-error">{error}</div>}

      {success && <div className="cm-success">{success}</div>}

      {loading ? (
        <div className="cm-empty">Loading cameras...</div>
      ) : filteredCameras.length === 0 ? (
        <div className="cm-empty">
          <Camera size={34} />
          <h3>No cameras found</h3>
          <p>
            {error
              ? "Unable to retrieve camera records."
              : search
                ? "No camera records match your search."
                : "No cameras have been registered yet."}
          </p>
        </div>
      ) : (
        <div className="cm-table-wrap">
          <table className="cm-table">
            <thead>
              <tr>
                <th>Camera</th>
                <th>Camera Code</th>
                <th>Location</th>
                <th>Connection</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredCameras.map(camera => {
                const isOnline =
                  String(camera.status || "").toLowerCase() === "online";

                return (
                  <tr key={camera.id}>
                    <td>
                      <div className="cm-camera-name">
                        <span className="cm-camera-icon">
                          <Camera size={18} />
                        </span>
                        <strong>{camera.camera_name}</strong>
                      </div>
                    </td>

                    <td>{camera.camera_code || "—"}</td>

                    <td>
                      <span className="cm-location">
                        <MapPin size={14} />
                        {camera.location || "Not specified"}
                      </span>
                    </td>

                    <td>
                      <span className={`cm-status ${isOnline ? "online" : "offline"}`}>
                        {isOnline ? "Online" : "Offline"}
                      </span>
                    </td>

                    <td>
                      <div className="cm-actions">
                        <button
                          className="cm-edit"
                          title="Edit camera"
                          onClick={() => openEditForm(camera)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="cm-delete"
                          title="Delete camera"
                          onClick={() => handleDelete(camera)}
                          disabled={deletingId === camera.id}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="cm-modal-backdrop">
          <form className="cm-modal" onSubmit={handleSubmit}>
            <div className="cm-modal-heading">
              <div>
                <h3>{editingId ? "Edit Camera" : "Add New Camera"}</h3>
                <p>Enter camera registration details</p>
              </div>

              <button
                type="button"
                className="cm-close"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <label>Camera Name</label>
            <input
              name="camera_name"
              value={form.camera_name}
              onChange={handleChange}
              placeholder="Enter camera name"
              maxLength={150}
              required
            />

            <label>Camera Code</label>
            <input
              name="camera_code"
              value={form.camera_code}
              onChange={handleChange}
              placeholder="Enter unique camera code"
              maxLength={50}
              required
            />

            <label>Location</label>
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="Enter camera location"
              maxLength={255}
              required
            />

            <div className="cm-form-row">
              <div>
                <label>Latitude</label>
                <input
                  type="number"
                  step="any"
                  name="latitude"
                  value={form.latitude}
                  onChange={handleChange}
                  placeholder="Latitude"
                />
              </div>

              <div>
                <label>Longitude</label>
                <input
                  type="number"
                  step="any"
                  name="longitude"
                  value={form.longitude}
                  onChange={handleChange}
                  placeholder="Longitude"
                />
              </div>
            </div>

            <div className="cm-modal-actions">
              <button
                type="button"
                className="cm-cancel"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="cm-save"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Camera"
                    : "Save Camera"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
