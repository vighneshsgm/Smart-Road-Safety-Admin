
import { useState } from "react";
import {
  AlertTriangle,
  Bell,
  BellRing,
  ShieldAlert,
  CheckCircle2,
  Clock3,
  Search,
  Filter,
  Siren,
  Radio,
  Activity,
  MapPin,
  ArrowUpRight,
  ChevronDown,
  RefreshCw,
  PhoneCall,
  ShieldCheck,
  Zap,
  XCircle
} from "lucide-react";
import "./EmergencyAlerts.css";

function EmergencyAlerts() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All Status");
  const [type, setType] = useState("All Types");

  const stats = [
    {
      title: "Total Alerts",
      value: "0",
      detail: "All recorded alerts",
      icon: Bell,
      color: "blue"
    },
    {
      title: "Active Alerts",
      value: "0",
      detail: "Currently active",
      icon: BellRing,
      color: "orange"
    },
    {
      title: "Critical Alerts",
      value: "0",
      detail: "Require immediate action",
      icon: ShieldAlert,
      color: "red"
    },
    {
      title: "Resolved Alerts",
      value: "0",
      detail: "Successfully resolved",
      icon: CheckCircle2,
      color: "green"
    }
  ];

  const alertTypes = [
    {
      title: "Road Obstruction",
      description: "Road blockage and closure emergencies",
      icon: AlertTriangle,
      color: "orange"
    },
    {
      title: "Accident Emergency",
      description: "Vehicle accidents and collision alerts",
      icon: Siren,
      color: "red"
    },
    {
      title: "Traffic Emergency",
      description: "Heavy traffic and unusual congestion",
      icon: Activity,
      color: "blue"
    },
    {
      title: "Speed Violation",
      description: "High-speed vehicle alerts",
      icon: Zap,
      color: "purple"
    }
  ];

  const handleRefresh = () => {
    setSearch("");
    setStatus("All Status");
    setType("All Types");
  };

  return (
    <div className="emergency-page">

      <div className="emergency-header">
        <div>
          <div className="emergency-breadcrumb">
            Dashboard <span>/</span> Emergency Alerts
          </div>

          <h1>Emergency Alerts</h1>

          <p>
            Monitor emergency situations and manage road safety alerts.
          </p>
        </div>

        <div className="emergency-header-actions">
          <div className="system-status">
            <span className="status-dot"></span>
            System Monitoring
          </div>

          <button
            className="emergency-refresh-btn"
            onClick={handleRefresh}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      <div className="emergency-banner">
        <div className="banner-icon">
          <ShieldAlert size={27} />
        </div>

        <div className="banner-content">
          <h3>Emergency Monitoring Center</h3>
          <p>
            Monitor road safety emergencies, track alert status
            and coordinate response activities.
          </p>
        </div>

        <div className="banner-status">
          <span></span>
          Monitoring Active
        </div>
      </div>

      <div className="emergency-stats">
        {stats.map((item, index) => {
          const Icon = item.icon;

          return (
            <div className="emergency-stat-card" key={index}>
              <div className={`stat-icon ${item.color}`}>
                <Icon size={21} />
              </div>

              <div className="stat-info">
                <p>{item.title}</p>
                <h2>{item.value}</h2>
                <span>{item.detail}</span>
              </div>

              <div className="stat-arrow">
                <ArrowUpRight size={17} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="emergency-section-heading">
        <div>
          <h2>Emergency Categories</h2>
          <p>Types of emergencies monitored by the system</p>
        </div>
      </div>

      <div className="emergency-categories">
        {alertTypes.map((item, index) => {
          const Icon = item.icon;

          return (
            <div className="emergency-category-card" key={index}>
              <div className={`category-icon ${item.color}`}>
                <Icon size={23} />
              </div>

              <div className="category-details">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>

              <ArrowUpRight
                size={18}
                className="category-arrow"
              />
            </div>
          );
        })}
      </div>

      <div className="emergency-main-grid">

        <div className="emergency-alerts-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Emergency Alerts</h2>
              <p>Live and historical emergency records</p>
            </div>

            <span className="record-count">0 Records</span>
          </div>

          <div className="emergency-filters">
            <div className="emergency-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search alerts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="emergency-select">
              <Filter size={16} />
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option>All Types</option>
                <option>Road Obstruction</option>
                <option>Accident Emergency</option>
                <option>Traffic Emergency</option>
                <option>Speed Violation</option>
              </select>
              <ChevronDown size={14} />
            </div>

            <div className="emergency-select">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option>All Status</option>
                <option>Active</option>
                <option>Resolved</option>
                <option>Pending</option>
              </select>
              <ChevronDown size={14} />
            </div>
          </div>

          <div className="emergency-table-wrapper">
            <table className="emergency-table">
              <thead>
                <tr>
                  <th>ALERT ID</th>
                  <th>ALERT TYPE</th>
                  <th>LOCATION</th>
                  <th>SEVERITY</th>
                  <th>TIME</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>
            </table>

            <div className="emergency-empty-state">
              <div className="empty-icon">
                <Bell size={30} />
              </div>

              <h3>No Emergency Alerts Found</h3>

              <p>
                No real emergency records are currently available.
                Alerts will appear here after CCTV and backend integration.
              </p>

              <span className="empty-status">
                <CheckCircle2 size={14} />
                No recorded alerts
              </span>
            </div>
          </div>
        </div>

        <div className="emergency-side-panel">

          <div className="response-card">
            <div className="response-heading">
              <div className="response-icon">
                <PhoneCall size={19} />
              </div>
              <h3>Emergency Response</h3>
            </div>

            <p>
              Emergency response workflow for road safety incidents.
            </p>

            <div className="response-steps">
              <div className="response-step">
                <span className="step-number">01</span>
                <div>
                  <h4>Alert Detection</h4>
                  <p>Identify emergency through monitoring system.</p>
                </div>
              </div>

              <div className="response-step">
                <span className="step-number">02</span>
                <div>
                  <h4>Alert Verification</h4>
                  <p>Verify incident and location details.</p>
                </div>
              </div>

              <div className="response-step">
                <span className="step-number">03</span>
                <div>
                  <h4>Emergency Response</h4>
                  <p>Coordinate the required response.</p>
                </div>
              </div>

              <div className="response-step">
                <span className="step-number">04</span>
                <div>
                  <h4>Incident Resolution</h4>
                  <p>Update incident status after resolution.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="emergency-system-card">
            <div className="system-card-heading">
              <ShieldCheck size={20} />
              <h3>System Information</h3>
            </div>

            <div className="system-info-row">
              <span>Monitoring Status</span>
              <strong className="monitoring-text">Active</strong>
            </div>

            <div className="system-info-row">
              <span>Alert Database</span>
              <strong>Not Connected</strong>
            </div>

            <div className="system-info-row">
              <span>CCTV Integration</span>
              <strong>Pending</strong>
            </div>

            <div className="system-info-row">
              <span>Emergency Records</span>
              <strong>0</strong>
            </div>
          </div>

        </div>
      </div>

      <div className="emergency-footer">
        <div>
          <Radio size={15} />
          Smart Road Safety System
        </div>

        <span>Emergency Alert Management</span>
      </div>

    </div>
  );
}

export default EmergencyAlerts;
