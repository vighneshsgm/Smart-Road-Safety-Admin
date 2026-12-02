
import React, { useState } from "react";
import {
  Car,
  Truck,
  Bus,
  Bike,
  Search,
  Filter,
  Activity,
  Camera,
  Clock,
  ShieldCheck,
  CircleAlert,
  ScanSearch
} from "lucide-react";

const vehicleTypes = [
  { label: "All Vehicles", value: "all", icon: Car },
  { label: "Cars", value: "car", icon: Car },
  { label: "Bikes", value: "bike", icon: Bike },
  { label: "Buses", value: "bus", icon: Bus },
  { label: "Trucks", value: "truck", icon: Truck }
];

export default function VehicleDetection() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const summary = [
    { label: "Total Vehicles", value: "—", icon: Car, color: "blue" },
    { label: "Cars Detected", value: "—", icon: Car, color: "cyan" },
    { label: "Two Wheelers", value: "—", icon: Bike, color: "purple" },
    { label: "Heavy Vehicles", value: "—", icon: Truck, color: "orange" }
  ];

  return (
    <div className="vehicle-page">
      <section className="vehicle-header">
        <div className="vehicle-header-content">
          <div className="vehicle-breadcrumb">
            ADMIN PANEL / VEHICLE MONITORING
          </div>
          <h1>Vehicle Detection</h1>
          <p>
            Monitor and analyze vehicles detected through connected road
            surveillance cameras.
          </p>
          <div className="vehicle-header-meta">
            <span><Activity size={15} /> Detection Monitoring</span>
            <span><ShieldCheck size={15} /> AI Detection Module</span>
          </div>
        </div>
        <div className="vehicle-header-icon">
          <Car size={65} strokeWidth={1.3} />
          <ScanSearch size={28} className="vehicle-scan-icon" />
        </div>
        <div className="vehicle-connection">
          <span />
          Detection Service Not Connected
        </div>
      </section>

      <div className="vehicle-section-heading">
        <div>
          <span className="section-kicker">VEHICLE ANALYTICS</span>
          <h2>Detection Overview</h2>
          <p>Vehicle statistics will appear after AI integration.</p>
        </div>
        <span className="vehicle-data-status">
          <span /> Awaiting Data
        </span>
      </div>

      <section className="vehicle-stats">
        {summary.map((item) => {
          const Icon = item.icon;

          return (
            <div className="vehicle-stat-card" key={item.label}>
              <div className={`vehicle-stat-icon ${item.color}`}>
                <Icon size={22} />
              </div>
              <div>
                <p>{item.label}</p>
                <h3>{item.value}</h3>
                <span>Data unavailable</span>
              </div>
            </div>
          );
        })}
      </section>

      <section className="vehicle-main-panel">
        <div className="vehicle-panel-heading">
          <div>
            <span className="section-kicker">LIVE MONITORING</span>
            <h2>Detected Vehicles</h2>
            <p>View vehicle detection records from connected cameras.</p>
          </div>
          <span className="vehicle-record-count">0 RECORDS</span>
        </div>

        <div className="vehicle-toolbar">
          <div className="vehicle-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search vehicle records..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="vehicle-filter">
            <Filter size={17} />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {vehicleTypes.map((type) => (
                <option value={type.value} key={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="vehicle-table-wrapper">
          <table className="vehicle-table">
            <thead>
              <tr>
                <th>VEHICLE ID</th>
                <th>VEHICLE TYPE</th>
                <th>CAMERA</th>
                <th>LOCATION</th>
                <th>DETECTED AT</th>
                <th>CONFIDENCE</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan="6">
                  <div className="vehicle-empty-state">
                    <div className="vehicle-empty-icon">
                      <Car size={34} />
                    </div>
                    <h3>No Vehicle Records Available</h3>
                    <p>
                      Vehicle detection records will appear here when
                      the AI detection service and camera feeds are connected.
                    </p>
                    <div className="vehicle-empty-notice">
                      <CircleAlert size={15} />
                      Vehicle detection service is not connected yet.
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="vehicle-info-grid">
        <div className="vehicle-info-card">
          <div className="vehicle-info-icon"><Camera size={21} /></div>
          <div>
            <h3>Camera Integration</h3>
            <p>Vehicle records will be received from connected CCTV cameras.</p>
            <span>Not Connected</span>
          </div>
        </div>

        <div className="vehicle-info-card">
          <div className="vehicle-info-icon"><ScanSearch size={21} /></div>
          <div>
            <h3>AI Detection Engine</h3>
            <p>Vehicle classification and detection will be handled by the AI module.</p>
            <span>Integration Pending</span>
          </div>
        </div>

        <div className="vehicle-info-card">
          <div className="vehicle-info-icon"><Clock size={21} /></div>
          <div>
            <h3>Detection History</h3>
            <p>Historical vehicle detection records will be available after integration.</p>
            <span>No Data Available</span>
          </div>
        </div>
      </section>
    </div>
  );
}
