
import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Camera,
  Car,
  AlertTriangle,
  Gauge,
  Activity,
  Bell,
  FileText,
  Settings,
  Menu,
  ShieldCheck,
  RefreshCw,
  Radio,
  Construction,
  ChevronRight,
  Wifi,
  WifiOff,
  X,
  LogOut
} from "lucide-react";

import CameraManagement from "./CameraManagement";
import RoadObstruction from "./RoadObstruction";
import AccidentDetection from "./AccidentDetection";
import VehicleDetection from "./VehicleDetection";
import SpeedMonitoring from "./SpeedMonitoring";
import TrafficMonitoring from "./TrafficMonitoring";
import EmergencyAlerts from "./EmergencyAlerts";
import Reports from "./Reports";
import SettingsPage from "./Settings";
import "./App.css";

const API_URL = "http://127.0.0.1:5000/api";

const menu = [
  { name: "Overview", icon: LayoutDashboard, group: "MAIN" },
  { name: "Road Obstruction", icon: Construction, group: "MONITORING" },
  { name: "Accident Detection", icon: AlertTriangle, group: "MONITORING" },
  { name: "Vehicle Detection", icon: Car, group: "MONITORING" },
  { name: "Speed Monitoring", icon: Gauge, group: "MONITORING" },
  { name: "Traffic Monitoring", icon: Activity, group: "MONITORING" },
  { name: "CCTV Monitoring", icon: Camera, group: "MONITORING" },
  { name: "Emergency Alerts", icon: Bell, group: "MANAGEMENT" },
  { name: "Reports", icon: FileText, group: "MANAGEMENT" },
  { name: "Settings", icon: Settings, group: "SYSTEM" }
];

function App() {
  const [active, setActive] = useState("Overview");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [cameras, setCameras] = useState([]);
  const [admin, setAdmin] = useState({
    name: "Administrator",
    email: "",
    role: "Admin"
  });

  const [stats, setStats] = useState({
    total_cameras: 0,
    total_obstructions: 0,
    active_obstructions: 0,
    critical_obstructions: 0,
    total_detections: 0,
    unread_alerts: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const getHeaders = () => ({
    Authorization: `Bearer ${sessionStorage.getItem("admin_token")}`
  });

  const getInitials = (name) => {
    if (!name) return "AD";

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  const handleUnauthorized = () => {
    sessionStorage.removeItem("admin_token");
    window.dispatchEvent(new Event("admin-unauthorized"));
  };

  const fetchAdminProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/auth/profile`, {
        headers: getHeaders()
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to retrieve admin profile.");
      }

      const data = await response.json();

      setAdmin({
        name: data.name || "Administrator",
        email: data.email || "",
        role: data.role || "Admin"
      });
    } catch (err) {
      console.error("Admin profile error:", err);
    }
  };

  const handleLogout = async () => {
    const token = sessionStorage.getItem("admin_token");

    try {
      if (token) {
        await fetch(`${API_URL}/auth/logout`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
      }
    } catch (err) {
      console.error("Logout request failed:", err);
    } finally {
      handleUnauthorized();
    }
  };

  const fetchData = async () => {
    try {
      setError("");

      const token = sessionStorage.getItem("admin_token");

      if (!token) {
        handleUnauthorized();
        return;
      }

      const headers = {
        Authorization: "Bearer " + token
      };

      const [statsResponse, camerasResponse] = await Promise.all([
        fetch(API_URL + "/dashboard/stats", { headers }),
        fetch(API_URL + "/cameras", { headers })
      ]);

      if (
        statsResponse.status === 401 ||
        camerasResponse.status === 401
      ) {
        handleUnauthorized();
        return;
      }

      if (!statsResponse.ok || !camerasResponse.ok) {
        throw new Error("Unable to retrieve dashboard information.");
      }

      const statsData = await statsResponse.json();
      const camerasData = await camerasResponse.json();

      setStats({
        total_cameras: Number(statsData.total_cameras ?? 0),
        total_obstructions: Number(statsData.total_obstructions ?? 0),
        active_obstructions: Number(statsData.active_obstructions ?? 0),
        critical_obstructions: Number(statsData.critical_obstructions ?? 0),
        total_detections: Number(statsData.total_detections ?? 0),
        unread_alerts: Number(statsData.unread_alerts ?? 0)
      });

      setCameras(
        Array.isArray(camerasData.cameras)
          ? camerasData.cameras
          : []
      );

      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminProfile();
    fetchData();

    const interval = setInterval(fetchData, 30000);

    return () => clearInterval(interval);
  }, []);

  const statCards = [
    {
      title: "Total Cameras",
      value: stats.total_cameras,
      description: "Registered surveillance cameras",
      icon: Camera,
      color: "blue"
    },
    {
      title: "Road Obstructions",
      value: stats.total_obstructions,
      description: "Recorded obstruction records",
      icon: Construction,
      color: "purple"
    },
    {
      title: "Active Obstructions",
      value: stats.active_obstructions,
      description: "Currently active records",
      icon: AlertTriangle,
      color: "orange"
    },
    {
      title: "Critical Obstructions",
      value: stats.critical_obstructions,
      description: "Critical obstruction records",
      icon: ShieldCheck,
      color: "red"
    },
    {
      title: "Total Detections",
      value: stats.total_detections,
      description: "Recorded detection events",
      icon: Activity,
      color: "cyan"
    },
    {
      title: "Unread Alerts",
      value: stats.unread_alerts,
      description: "Alerts requiring attention",
      icon: Bell,
      color: "green"
    }
  ];

  const renderEmpty = (title, description) => (
    <div className="empty-state">
      <div className="empty-icon">
        <Activity size={25} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );

  const renderOverview = () => (
    <div className="overview-page">
      <section className="overview-hero">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            ADMINISTRATION / OVERVIEW
          </div>

          <h1>Road Safety Command Center</h1>

          <p>
            Centralized monitoring and management of intelligent
            road safety operations.
          </p>

          <div className="hero-meta">
            <span>
              <ShieldCheck size={15} />
              Administration Portal
            </span>
            <span>
              <Radio size={15} />
              System Overview
            </span>
          </div>
        </div>

        <div className="hero-art">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-shield">
            <ShieldCheck size={58} />
          </div>
          <div className="hero-chip chip-one">
            <Activity size={16} />
          </div>
          <div className="hero-chip chip-two">
            <Camera size={16} />
          </div>
        </div>

        <button
          className="hero-refresh"
          onClick={fetchData}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "spin" : ""}
          />
          Refresh Data
        </button>
      </section>

      <div className="overview-section-title">
        <div>
          <span className="section-kicker">LIVE OVERVIEW</span>
          <h2>System Statistics</h2>
          <p>Current information received from the backend.</p>
        </div>

        <div
          className={
            "backend-status " +
            (error ? "disconnected" : loading ? "connecting" : "connected")
          }
        >
          {error ? <WifiOff size={15} /> : <Wifi size={15} />}
          {error
            ? "Backend Disconnected"
            : loading
              ? "Connecting..."
              : "Backend Connected"}
        </div>
      </div>

      {error && (
        <div className="error-banner">
          <AlertTriangle size={18} />
          <span>{error}</span>
          <button onClick={fetchData}>Retry</button>
        </div>
      )}

      <div className="stats-grid">
        {statCards.map((item) => {
          const Icon = item.icon;

          return (
            <div className="stat-card" key={item.title}>
              <div className="stat-card-top">
                <div className={"stat-icon " + item.color}>
                  <Icon size={21} />
                </div>
                <span className="stat-card-label">
                  {item.title}
                </span>
              </div>

              <h2>
                {loading || error
                  ? "—"
                  : item.value.toLocaleString("en-IN")}
              </h2>

              <p>{item.description}</p>

              <div className={"stat-card-line " + item.color} />
            </div>
          );
        })}
      </div>

      <div className="overview-section-title lower-title">
        <div>
          <span className="section-kicker">SYSTEM ACTIVITY</span>
          <h2>Monitoring Center</h2>
          <p>
            Camera availability and detection service information.
          </p>
        </div>
      </div>

      <div className="monitor-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">SURVEILLANCE</span>
              <h3>
                <Camera size={18} />
                CCTV Camera Status
              </h3>
            </div>

            <button
              className="text-btn"
              onClick={() => setActive("CCTV Monitoring")}
            >
              View All <ChevronRight size={15} />
            </button>
          </div>

          {loading ? (
            renderEmpty("Loading cameras", "Retrieving camera information.")
          ) : error ? (
            renderEmpty("Camera information unavailable", error)
          ) : cameras.length === 0 ? (
            renderEmpty("No registered cameras", "Camera information will appear here when available.")
          ) : (
            <div className="overview-camera-list">
              {cameras.slice(0, 5).map((camera) => (
                <div className="overview-camera" key={camera.id}>
                  <div className="camera-small-icon">
                    <Camera size={18} />
                  </div>

                  <div className="overview-camera-info">
                    <strong>
                      {camera.camera_name || "Unnamed Camera"}
                    </strong>
                    <small>
                      {camera.location || "Location unavailable"}
                    </small>
                  </div>

                  <span
                    className={
                      "camera-status " +
                      (camera.status?.toLowerCase() === "online"
                        ? "online"
                        : "offline")
                    }
                  >
                    {camera.status || "Unknown"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">AI SERVICES</span>
              <h3>
                <Activity size={18} />
                Detection Modules
              </h3>
            </div>
            <span className="module-count">06 MODULES</span>
          </div>

          {[
            "Road Obstruction Detection",
            "Accident Detection",
            "Vehicle Detection",
            "Speed Monitoring",
            "Traffic Monitoring",
            "Bridge Overflow Detection"
          ].map((item) => (
            <div className="detection-item" key={item}>
              <span>{item}</span>
              <span className="not-connected">
                <i />
                Not connected
              </span>
            </div>
          ))}

          <div className="system-box">
            <Radio size={20} />
            <div>
              <strong>AI Processing Service</strong>
              <p>Detection service is not connected.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bottom-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">ROAD CONDITIONS</span>
              <h3>
                <Construction size={18} />
                Road Obstruction Monitoring
              </h3>
            </div>

            <button
              className="text-btn"
              onClick={() => setActive("Road Obstruction")}
            >
              View Details <ChevronRight size={15} />
            </button>
          </div>

          {error
            ? renderEmpty("Data unavailable", "Could not retrieve obstruction statistics.")
            : loading
              ? renderEmpty("Loading statistics", "Retrieving obstruction information.")
              : renderEmpty(
                  "Total records: " + stats.total_obstructions,
                  "Active: " + stats.active_obstructions + " • Critical: " + stats.critical_obstructions
                )}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">NOTIFICATIONS</span>
              <h3>
                <Bell size={18} />
                Emergency Alerts
              </h3>
            </div>

            <button
              className="text-btn"
              onClick={() => setActive("Emergency Alerts")}
            >
              View Details <ChevronRight size={15} />
            </button>
          </div>

          {error
            ? renderEmpty("Data unavailable", "Could not retrieve alert information.")
            : loading
              ? renderEmpty("Loading alerts", "Retrieving alert information.")
              : renderEmpty(
                  "Unread alerts: " + stats.unread_alerts,
                  "Emergency alert records will appear here when available."
                )}
        </div>
      </div>
    </div>
  );

  const renderModule = () => {
    const module = menu.find((item) => item.name === active);
    const Icon = module?.icon || Activity;

    return (
      <div className="module-page">
        <div className="module-hero">
          <div className="module-icon">
            <Icon size={29} />
          </div>

          <div>
            <span className="section-kicker">ADMINISTRATION MODULE</span>
            <h1>{active}</h1>
            <p>Manage road safety operations.</p>
          </div>
        </div>

        <div className="panel module-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">MODULE STATUS</span>
              <h3>{active} Overview</h3>
            </div>
            <span className="module-count">NOT CONNECTED</span>
          </div>

          {renderEmpty(
            "No information available",
            "This module will display information when its dashboard and data service are available."
          )}
        </div>
      </div>
    );
  };

  const groupedMenu = ["MAIN", "MONITORING", "MANAGEMENT", "SYSTEM"];
  const adminInitials = getInitials(admin.name);

  return (
    <div className="app">
      {mobileMenu && (
        <button
          className="sidebar-backdrop"
          onClick={() => setMobileMenu(false)}
          aria-label="Close menu"
        />
      )}

      <aside className={"sidebar " + (mobileMenu ? "show" : "")}>
        <div className="brand">
          <div className="brand-icon">
            <ShieldCheck size={25} />
          </div>

          <div className="brand-copy">
            <h2>ROADSAFE</h2>
            <span>INTELLIGENT SYSTEM</span>
          </div>

          <button
            className="sidebar-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {groupedMenu.map((group) => (
            <div className="nav-group" key={group}>
              <p className="menu-label">{group}</p>

              {menu
                .filter((item) => item.group === group)
                .map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.name}
                      className={"nav-item " + (active === item.name ? "selected" : "")}
                      onClick={() => {
                        setActive(item.name);
                        setMobileMenu(false);
                      }}
                    >
                      <Icon size={18} />
                      <span>{item.name}</span>

                      {active === item.name && (
                        <span className="nav-active-indicator" />
                      )}
                    </button>
                  );
                })}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-avatar">{adminInitials}</div>

          <div className="admin-info">
            <strong>{admin.name}</strong>
            <small>{admin.role}</small>
          </div>

          <ShieldCheck size={17} className="admin-shield" />
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-toggle"
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>

            <div className="topbar-title">
              <div className="topbar-breadcrumb">
                ROADSAFE <ChevronRight size={13} /> ADMIN PANEL
              </div>
              <h2>{active}</h2>
            </div>
          </div>

          <div className="top-actions">
            <div
              className={
                "system-status " +
                (error ? "offline" : loading ? "pending" : "online")
              }
            >
              <i />
              {error ? "Backend Offline" : loading ? "Connecting" : "Backend Online"}
            </div>

            <button
              className="notification"
              onClick={() => setActive("Emergency Alerts")}
              aria-label="Emergency alerts"
            >
              <Bell size={19} />
              {stats.unread_alerts > 0 && !error && (
                <span className="notification-dot" />
              )}
            </button>

            <div className="profile" title={admin.name}>
              {adminInitials}
            </div>

            <button
              className="notification"
              onClick={handleLogout}
              aria-label="Logout"
              title="Logout"
            >
              <LogOut size={19} />
            </button>
          </div>
        </header>

        <section className="content">
          {active === "Overview" && renderOverview()}
          {active === "CCTV Monitoring" && <CameraManagement />}
          {active === "Road Obstruction" && <RoadObstruction />}
          {active === "Accident Detection" && <AccidentDetection />}
          {active === "Vehicle Detection" && <VehicleDetection />}
          {active === "Speed Monitoring" && <SpeedMonitoring />}
          {active === "Traffic Monitoring" && <TrafficMonitoring />}
          {active === "Emergency Alerts" && <EmergencyAlerts />}
          {active === "Reports" && <Reports />}
          {active === "Settings" && <SettingsPage />}

          {![
            "Overview",
            "CCTV Monitoring",
            "Road Obstruction",
            "Accident Detection",
            "Vehicle Detection",
            "Speed Monitoring",
            "Traffic Monitoring",
            "Emergency Alerts",
            "Reports",
            "Settings"
          ].includes(active) && renderModule()}

          <footer className="footer">
            <span>Smart Road Safety System © 2026</span>
            <span>Administration Portal</span>

            {lastUpdated && (
              <span>
                Last synced: {lastUpdated.toLocaleTimeString("en-IN")}
              </span>
            )}
          </footer>
        </section>
      </main>
    </div>
  );
}

export default App;
