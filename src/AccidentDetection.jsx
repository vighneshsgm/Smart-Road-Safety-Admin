
import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Search,
  Filter,
  MapPin,
  Clock,
  ShieldCheck,
  Activity,
  Eye,
  X,
  Car,
  CalendarDays,
  Radio
} from "lucide-react";

const AccidentDetection = () => {
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("All");
  const [status, setStatus] = useState("All");
  const [selectedAccident, setSelectedAccident] = useState(null);

  const accidents = [];

  const filteredAccidents = useMemo(() => {
    return accidents.filter((accident) => {
      const searchMatch = [
        accident.id,
        accident.type,
        accident.location
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const severityMatch =
        severity === "All" || accident.severity === severity;

      const statusMatch =
        status === "All" || accident.status === status;

      return searchMatch && severityMatch && statusMatch;
    });
  }, [accidents, search, severity, status]);

  const stats = [
    {
      title: "Total Accidents",
      value: "—",
      description: "All recorded incidents",
      icon: AlertTriangle,
      color: "red"
    },
    {
      title: "Critical Accidents",
      value: "—",
      description: "Critical severity incidents",
      icon: Activity,
      color: "orange"
    },
    {
      title: "Under Investigation",
      value: "—",
      description: "Incidents being reviewed",
      icon: Eye,
      color: "blue"
    },
    {
      title: "Resolved Accidents",
      value: "—",
      description: "Successfully resolved cases",
      icon: ShieldCheck,
      color: "green"
    }
  ];

  return (
    <div className="accident-page">
      <section className="accident-header">
        <div>
          <div className="accident-breadcrumb">
            ADMINISTRATION / MONITORING / ACCIDENT DETECTION
          </div>

          <h1>Accident Detection</h1>

          <p>
            Monitor accident incidents, review detection records and manage
            emergency response information from one place.
          </p>
        </div>

        <div className="accident-connection">
          <Radio size={16} />
          <span>Detection Not Connected</span>
        </div>
      </section>

      <div className="accident-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="accident-stat-card" key={stat.title}>
              <div className={`accident-stat-icon ${stat.color}`}>
                <Icon size={21} />
              </div>

              <div>
                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
                <span>{stat.description}</span>
              </div>
            </div>
          );
        })}
      </div>

      <section className="accident-section">
        <div className="accident-section-heading">
          <div>
            <h2>Accident Records</h2>
            <p>
              Search, review and manage accident detection records.
            </p>
          </div>

          <div className="accident-record-status">
            <span />
            Live records unavailable
          </div>
        </div>

        <div className="accident-toolbar">
          <div className="accident-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search accident ID, type or location..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="accident-filter">
            <Filter size={15} />

            <select
              value={severity}
              onChange={(event) => setSeverity(event.target.value)}
            >
              <option value="All">All Severity</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="accident-filter">
            <Activity size={15} />

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Under Investigation">
                Under Investigation
              </option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        {filteredAccidents.length === 0 ? (
          <div className="accident-empty-state">
            <div className="accident-empty-icon">
              <AlertTriangle size={30} />
            </div>

            <h3>No Accident Records Available</h3>

            <p>
              Accident records will appear here when real accident detection
              data becomes available.
            </p>

            <div className="accident-empty-info">
              <Radio size={15} />
              <span>Accident detection service is not connected.</span>
            </div>
          </div>
        ) : (
          <div className="accident-table-wrapper">
            <table className="accident-table">
              <thead>
                <tr>
                  <th>ACCIDENT ID</th>
                  <th>ACCIDENT TYPE</th>
                  <th>LOCATION</th>
                  <th>DATE & TIME</th>
                  <th>SEVERITY</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredAccidents.map((accident) => (
                  <tr key={accident.id}>
                    <td>{accident.id}</td>
                    <td>{accident.type}</td>
                    <td>
                      <span className="accident-location">
                        <MapPin size={13} />
                        {accident.location}
                      </span>
                    </td>
                    <td>
                      <span>{accident.date}</span>
                      <span className="accident-time">
                        <Clock size={12} />
                        {accident.time}
                      </span>
                    </td>
                    <td>
                      <span className={`severity-badge ${accident.severity?.toLowerCase()}`}>
                        {accident.severity}
                      </span>
                    </td>
                    <td>
                      <span className={`accident-status ${accident.status?.toLowerCase().replaceAll(" ", "-")}`}>
                        {accident.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="accident-view-btn"
                        onClick={() => setSelectedAccident(accident)}
                      >
                        <Eye size={14} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedAccident && (
        <div
          className="accident-modal-overlay"
          onClick={() => setSelectedAccident(null)}
        >
          <div
            className="accident-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="accident-modal-header">
              <div>
                <h2>Accident Details</h2>
                <p>{selectedAccident.id}</p>
              </div>

              <button
                onClick={() => setSelectedAccident(null)}
                aria-label="Close accident details"
              >
                <X size={18} />
              </button>
            </div>

            <div className="accident-modal-body">
              <div>
                <AlertTriangle size={17} />
                <span>Accident Type</span>
                <strong>{selectedAccident.type || "Unavailable"}</strong>
              </div>

              <div>
                <MapPin size={17} />
                <span>Location</span>
                <strong>{selectedAccident.location || "Unavailable"}</strong>
              </div>

              <div>
                <CalendarDays size={17} />
                <span>Date & Time</span>
                <strong>
                  {selectedAccident.date || "Unavailable"}{" "}
                  {selectedAccident.time || ""}
                </strong>
              </div>

              <div>
                <Clock size={17} />
                <span>Status</span>
                <strong>{selectedAccident.status || "Unavailable"}</strong>
              </div>

              <div>
                <Car size={17} />
                <span>Vehicles Involved</span>
                <strong>{selectedAccident.vehicles ?? "Unavailable"}</strong>
              </div>

              <div>
                <ShieldCheck size={17} />
                <span>Severity</span>
                <strong>{selectedAccident.severity || "Unavailable"}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccidentDetection;
