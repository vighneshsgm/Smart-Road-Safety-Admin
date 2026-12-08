
import React, { useState } from "react";
import {
  Gauge,
  Car,
  AlertTriangle,
  Activity,
  Search,
  Filter,
  Camera,
  WifiOff,
  Clock3,
  ShieldCheck,
  Radio,
  RefreshCw,
  ArrowUpRight,
  CircleGauge
} from "lucide-react";

const SpeedMonitoring = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const stats = [
    {
      title: "Vehicles Monitored",
      value: "—",
      description: "Awaiting CCTV connection",
      icon: Car,
      color: "blue"
    },
    {
      title: "Speed Violations",
      value: "—",
      description: "No detection data available",
      icon: AlertTriangle,
      color: "red"
    },
    {
      title: "Average Speed",
      value: "—",
      description: "Speed analysis not connected",
      icon: Activity,
      color: "cyan"
    },
    {
      title: "Highest Speed",
      value: "—",
      description: "Awaiting vehicle detection",
      icon: Gauge,
      color: "purple"
    }
  ];

  return (
    <div className="speed-page">
      <div className="page-heading">
        <div>
          <span className="section-kicker">ROAD SAFETY / MONITORING</span>
          <h2>Speed Monitoring</h2>
          <p>
            Monitor vehicle speeds and identify speed limit violations
            through connected CCTV cameras.
          </p>
        </div>

        <div className="speed-connection-status">
          <span className="speed-status-dot" />
          CCTV Not Connected
        </div>
      </div>

      <div className="speed-info-banner">
        <div className="speed-info-icon">
          <ShieldCheck size={23} />
        </div>

        <div>
          <h3>Vehicle Speed Detection System</h3>
          <p>
            This module will display vehicle speed measurements,
            speed violations and monitoring information after
            real CCTV and detection services are connected.
          </p>
        </div>

        <span className="speed-module-badge">NOT CONNECTED</span>
      </div>

      <div className="speed-stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="speed-stat-card" key={item.title}>
              <div className="speed-stat-top">
                <div className={`speed-stat-icon ${item.color}`}>
                  <Icon size={21} />
                </div>
                <span>{item.title}</span>
                <ArrowUpRight size={16} className="speed-stat-arrow" />
              </div>

              <h3>{item.value}</h3>
              <p>{item.description}</p>
            </div>
          );
        })}
      </div>

      <div className="speed-main-grid">
        <div className="speed-panel speed-limit-panel">
          <div className="speed-panel-heading">
            <div>
              <span className="panel-kicker">CONFIGURATION</span>
              <h3>
                <CircleGauge size={19} />
                Speed Limit Settings
              </h3>
            </div>

            <span className="speed-config-badge">NOT CONFIGURED</span>
          </div>

          <div className="speed-limit-content">
            <div className="speed-limit-circle">
              <Gauge size={34} />
              <strong>—</strong>
              <span>km/h</span>
            </div>

            <div className="speed-limit-details">
              <h4>Speed Limit Configuration</h4>
              <p>
                Speed limits will be configured according to
                the monitored road location and applicable rules.
              </p>

              <div className="speed-detail-row">
                <span>Road speed limit</span>
                <strong>Not configured</strong>
              </div>

              <div className="speed-detail-row">
                <span>Detection service</span>
                <strong>Not connected</strong>
              </div>

              <div className="speed-detail-row">
                <span>Camera source</span>
                <strong>Not available</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="speed-panel speed-camera-panel">
          <div className="speed-panel-heading">
            <div>
              <span className="panel-kicker">SURVEILLANCE</span>
              <h3>
                <Camera size={19} />
                Camera Monitoring
              </h3>
            </div>
          </div>

          <div className="speed-camera-empty">
            <div className="speed-camera-icon">
              <Radio size={30} />
            </div>

            <h4>No CCTV Source Connected</h4>

            <p>
              Connect a real CCTV camera to start vehicle
              speed monitoring.
            </p>

            <span>
              <WifiOff size={14} />
              Waiting for camera connection
            </span>
          </div>
        </div>
      </div>

      <div className="speed-panel speed-records-panel">
        <div className="speed-panel-heading speed-records-heading">
          <div>
            <span className="panel-kicker">DETECTION HISTORY</span>
            <h3>
              <Activity size={19} />
              Speed Detection Records
            </h3>
            <p>Vehicle speed measurements and violation history.</p>
          </div>

          <div className="speed-record-count">
            0 Records
          </div>
        </div>

        <div className="speed-toolbar">
          <div className="speed-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search vehicle or camera..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="speed-filter">
            <Filter size={16} />
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Normal">Normal</option>
              <option value="Violation">Violation</option>
            </select>
          </div>

          <button
            className="speed-refresh-btn"
            onClick={() => {
              setSearch("");
              setStatusFilter("All");
            }}
          >
            <RefreshCw size={15} />
            Reset
          </button>
        </div>

        <div className="speed-table-wrapper">
          <table className="speed-table">
            <thead>
              <tr>
                <th>VEHICLE</th>
                <th>CAMERA</th>
                <th>LOCATION</th>
                <th>DETECTED SPEED</th>
                <th>SPEED LIMIT</th>
                <th>STATUS</th>
                <th>TIME</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td colSpan="7">
                  <div className="speed-empty-state">
                    <div className="speed-empty-icon">
                      <Gauge size={29} />
                    </div>

                    <h3>No Speed Records Available</h3>

                    <p>
                      Speed detection records will appear here
                      when a real CCTV camera and vehicle
                      speed detection service are connected.
                    </p>

                    <span>
                      <Clock3 size={14} />
                      Waiting for detection data
                    </span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="speed-footer-note">
        <ShieldCheck size={16} />
        <span>
          Speed monitoring data will be displayed only after
          actual vehicle detection from connected CCTV sources.
        </span>
      </div>
    </div>
  );
};

export default SpeedMonitoring;
