
import { useState } from "react";
import {
  Activity,
  CarFront,
  Gauge,
  MapPin,
  Radio,
  Search,
  SlidersHorizontal,
  Clock3,
  AlertTriangle,
  Route,
  TrendingUp,
  WifiOff,
  CalendarDays,
  RefreshCw,
  Signal,
} from "lucide-react";
import "./App.css";

function TrafficMonitoring() {
  const [timeRange, setTimeRange] = useState("Today");
  const [search, setSearch] = useState("");
  const [selectedZone, setSelectedZone] = useState("All Zones");

  const stats = [
    {
      title: "Total Vehicles",
      value: "—",
      subtitle: "Awaiting live detection data",
      icon: CarFront,
      color: "blue",
    },
    {
      title: "Traffic Density",
      value: "—",
      subtitle: "Awaiting density analysis",
      icon: Activity,
      color: "purple",
    },
    {
      title: "Average Speed",
      value: "—",
      subtitle: "Awaiting speed data",
      icon: Gauge,
      color: "green",
    },
    {
      title: "Congestion Alerts",
      value: "—",
      subtitle: "Awaiting traffic events",
      icon: AlertTriangle,
      color: "orange",
    },
  ];

  return (
    <div className="traffic-page">
      <div className="traffic-header">
        <div>
          <div className="traffic-breadcrumb">
            Dashboard <span>/</span> Monitoring <span>/</span> Traffic
          </div>
          <h1>Traffic Monitoring</h1>
          <p>
            Monitor vehicle movement, traffic density and road congestion
            through connected CCTV cameras.
          </p>
        </div>

        <div className="traffic-header-status">
          <span className="traffic-status-dot"></span>
          Live Data Not Connected
        </div>
      </div>

      <div className="traffic-toolbar">
        <div className="traffic-toolbar-left">
          <div className="traffic-filter">
            <CalendarDays size={16} />
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <option>Today</option>
              <option>Last 24 Hours</option>
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>

          <div className="traffic-filter">
            <MapPin size={16} />
            <select
              value={selectedZone}
              onChange={(e) => setSelectedZone(e.target.value)}
            >
              <option>All Zones</option>
              <option>College Road</option>
              <option>Main Gate</option>
            </select>
          </div>
        </div>

        <div className="traffic-toolbar-right">
          <div className="traffic-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search traffic location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="traffic-stats-grid">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div className="traffic-stat-card" key={index}>
              <div className="traffic-stat-top">
                <div className={`traffic-stat-icon ${stat.color}`}>
                  <Icon size={21} />
                </div>
                <span className="traffic-stat-period">{timeRange}</span>
              </div>

              <div className="traffic-stat-value">{stat.value}</div>
              <h3>{stat.title}</h3>
              <p>{stat.subtitle}</p>
            </div>
          );
        })}
      </div>

      <div className="traffic-main-grid">
        <div className="traffic-panel traffic-density-panel">
          <div className="traffic-panel-header">
            <div>
              <h2>Traffic Density Overview</h2>
              <p>Traffic density analysis by road and location</p>
            </div>
            <div className="traffic-panel-icon">
              <TrendingUp size={19} />
            </div>
          </div>

          <div className="traffic-empty-chart">
            <div className="traffic-empty-icon">
              <Activity size={30} />
            </div>
            <h3>No Traffic Analytics Available</h3>
            <p>
              Traffic density charts will appear here after connecting
              real CCTV feeds and the vehicle detection service.
            </p>
            <span className="traffic-data-label">
              <WifiOff size={14} /> Waiting for traffic data
            </span>
          </div>
        </div>

        <div className="traffic-panel traffic-breakdown-panel">
          <div className="traffic-panel-header">
            <div>
              <h2>Traffic Distribution</h2>
              <p>Vehicle category breakdown</p>
            </div>
            <CarFront size={20} className="traffic-muted-icon" />
          </div>

          <div className="traffic-breakdown-empty">
            <div className="traffic-donut">
              <div className="traffic-donut-inner">
                <CarFront size={27} />
                <strong>—</strong>
                <span>Vehicles</span>
              </div>
            </div>

            <div className="traffic-legend">
              <div>
                <span className="traffic-legend-dot car"></span>
                <span>Cars</span>
                <strong>—</strong>
              </div>
              <div>
                <span className="traffic-legend-dot bike"></span>
                <span>Two Wheelers</span>
                <strong>—</strong>
              </div>
              <div>
                <span className="traffic-legend-dot bus"></span>
                <span>Heavy Vehicles</span>
                <strong>—</strong>
              </div>
              <div>
                <span className="traffic-legend-dot other"></span>
                <span>Other Vehicles</span>
                <strong>—</strong>
              </div>
            </div>
          </div>

          <div className="traffic-breakdown-note">
            Vehicle classification data is not connected yet.
          </div>
        </div>
      </div>

      <div className="traffic-panel traffic-camera-panel">
        <div className="traffic-panel-header">
          <div>
            <h2>Live Traffic Monitoring</h2>
            <p>Traffic activity from connected CCTV cameras</p>
          </div>

          <div className="traffic-camera-status">
            <span className="traffic-status-dot"></span>
            Waiting for connection
          </div>
        </div>

        <div className="traffic-camera-empty">
          <div className="traffic-camera-illustration">
            <Radio size={34} />
            <span>
              <WifiOff size={17} />
            </span>
          </div>

          <h3>No Live Traffic Feed</h3>
          <p>
            No active traffic stream is currently available. Connect a
            real CCTV camera and configure the traffic detection service
            to view live vehicle movement here.
          </p>

          <div className="traffic-camera-info">
            <div>
              <Signal size={16} />
              <span>Camera connection</span>
              <strong>Not connected</strong>
            </div>
            <div>
              <Activity size={16} />
              <span>Detection service</span>
              <strong>Not connected</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="traffic-panel traffic-events-panel">
        <div className="traffic-panel-header">
          <div>
            <h2>Traffic Activity & Congestion</h2>
            <p>Detected traffic events and congestion information</p>
          </div>

          <div className="traffic-table-filter">
            <SlidersHorizontal size={16} />
            Filters
          </div>
        </div>

        <div className="traffic-table-wrapper">
          <table className="traffic-table">
            <thead>
              <tr>
                <th>LOCATION</th>
                <th>TRAFFIC DENSITY</th>
                <th>VEHICLE COUNT</th>
                <th>AVERAGE SPEED</th>
                <th>STATUS</th>
                <th>LAST UPDATED</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td colSpan="6">
                  <div className="traffic-table-empty">
                    <div className="traffic-table-empty-icon">
                      <Route size={25} />
                    </div>
                    <strong>No Traffic Records Found</strong>
                    <p>
                      {search || selectedZone !== "All Zones"
                        ? "No connected traffic data matches the selected filters."
                        : "Traffic records will appear here when real detection data becomes available."}
                    </p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="traffic-footer-note">
        <Clock3 size={15} />
        <span>
          Traffic analytics are currently unavailable until real CCTV
          and detection services are connected.
        </span>
      </div>
    </div>
  );
}

export default TrafficMonitoring;
