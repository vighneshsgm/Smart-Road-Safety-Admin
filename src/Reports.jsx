
import React, { useMemo, useState } from "react";
import {
  FileText,
  Download,
  Search,
  CalendarDays,
  ShieldAlert,
  Construction,
  Gauge,
  Activity,
  Bell,
  RefreshCw,
  FileSpreadsheet,
  FileDown,
  Clock,
  CheckCircle2,
  Filter,
  X
} from "lucide-react";
import "./Reports.css";

const reportCategories = [
  { name: "Road Obstruction", icon: Construction, color: "orange" },
  { name: "Accident Detection", icon: ShieldAlert, color: "red" },
  { name: "Speed Monitoring", icon: Gauge, color: "blue" },
  { name: "Traffic Monitoring", icon: Activity, color: "purple" },
  { name: "Emergency Alerts", icon: Bell, color: "green" }
];

function Reports() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [dateRange, setDateRange] = useState("Last 30 Days");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [reports] = useState([]);

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const matchesSearch =
        report.name?.toLowerCase().includes(search.toLowerCase()) ||
        report.category?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All Categories" || report.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [reports, search, category]);

  const handleReset = () => {
    setSearch("");
    setCategory("All Categories");
    setDateRange("Last 30 Days");
    setStartDate("");
    setEndDate("");
  };

  const handleExport = (format) => {
    if (filteredReports.length === 0) {
      return;
    }

    if (format === "CSV") {
      const headers = ["Report Name", "Category", "Date", "Status"];
      const rows = filteredReports.map((report) => [
        report.name,
        report.category,
        report.date,
        report.status
      ]);

      const csv = [headers, ...rows]
        .map((row) =>
          row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
        )
        .join("\n");

      const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "smart-road-safety-reports.csv";
      link.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="reports-page">
      <div className="reports-breadcrumb">
        <span>Dashboard</span>
        <span>/</span>
        <strong>Reports</strong>
      </div>

      <div className="reports-header">
        <div>
          <div className="reports-title-row">
            <div className="reports-title-icon">
              <FileText size={25} />
            </div>
            <div>
              <h1>Reports Management</h1>
              <p>Monitor, filter and manage road safety reports.</p>
            </div>
          </div>
        </div>

        <div className="reports-header-actions">
          <button className="reports-refresh-btn" onClick={handleReset}>
            <RefreshCw size={16} />
            Reset Filters
          </button>
          <button
            className="reports-export-btn"
            onClick={() => handleExport("CSV")}
            disabled={filteredReports.length === 0}
          >
            <Download size={17} />
            Export CSV
          </button>
        </div>
      </div>

      <div className="reports-info-banner">
        <div className="reports-banner-icon">
          <Clock size={22} />
        </div>
        <div>
          <h3>Report Data Integration Pending</h3>
          <p>
            Reports will appear here after connecting the CCTV detection
            system and backend APIs. No sample or fabricated records are shown.
          </p>
        </div>
        <span className="reports-banner-status">Awaiting Data</span>
      </div>

      <div className="reports-stats-grid">
        <div className="reports-stat-card">
          <div className="reports-stat-icon blue">
            <FileText size={23} />
          </div>
          <div>
            <p>Total Reports</p>
            <h2>—</h2>
            <span>Waiting for backend data</span>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon green">
            <CheckCircle2 size={23} />
          </div>
          <div>
            <p>Generated Reports</p>
            <h2>—</h2>
            <span>Waiting for backend data</span>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon orange">
            <Clock size={23} />
          </div>
          <div>
            <p>Pending Reports</p>
            <h2>—</h2>
            <span>Waiting for backend data</span>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon purple">
            <Download size={23} />
          </div>
          <div>
            <p>Exported Reports</p>
            <h2>—</h2>
            <span>Waiting for backend data</span>
          </div>
        </div>
      </div>

      <div className="reports-section">
        <div className="reports-section-heading">
          <div>
            <h2>Report Categories</h2>
            <p>Available report types in the road safety system</p>
          </div>
          <span className="reports-category-count">05 Categories</span>
        </div>

        <div className="reports-category-grid">
          {reportCategories.map((item) => {
            const Icon = item.icon;

            return (
              <div className="reports-category-card" key={item.name}>
                <div className={`reports-category-icon ${item.color}`}>
                  <Icon size={22} />
                </div>
                <div>
                  <h3>{item.name}</h3>
                  <p>Report category</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="reports-section reports-list-section">
        <div className="reports-section-heading">
          <div>
            <h2>Reports History</h2>
            <p>Search and manage generated reports</p>
          </div>
          <span className="reports-record-count">
            {filteredReports.length} Records
          </span>
        </div>

        <div className="reports-filter-bar">
          <div className="reports-search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search report name or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search">
                <X size={16} />
              </button>
            )}
          </div>

          <div className="reports-filter-select">
            <Filter size={17} />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>All Categories</option>
              {reportCategories.map((item) => (
                <option key={item.name}>{item.name}</option>
              ))}
            </select>
          </div>

          <div className="reports-filter-select">
            <CalendarDays size={17} />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option>Today</option>
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>Last 90 Days</option>
              <option>Custom Range</option>
            </select>
          </div>
        </div>

        {dateRange === "Custom Range" && (
          <div className="reports-custom-dates">
            <label>
              Start Date
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </label>
            <label>
              End Date
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </label>
          </div>
        )}

        <div className="reports-table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>
                <th>REPORT NAME</th>
                <th>CATEGORY</th>
                <th>GENERATED DATE</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.length > 0 ? (
                filteredReports.map((report) => (
                  <tr key={report.id}>
                    <td>{report.name}</td>
                    <td>{report.category}</td>
                    <td>{report.date}</td>
                    <td>
                      <span className="reports-status-badge">
                        {report.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="reports-download-row"
                        onClick={() => handleExport("CSV")}
                      >
                        <Download size={16} />
                        Export
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">
                    <div className="reports-empty-state">
                      <div className="reports-empty-icon">
                        <FileSpreadsheet size={34} />
                      </div>
                      <h3>No Reports Available</h3>
                      <p>
                        Reports will be displayed here when actual system data
                        becomes available.
                      </p>
                      <span>
                        <FileDown size={15} />
                        No records to export
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="reports-footer">
        <ShieldAlert size={16} />
        <span>
          Smart Road Safety System · Reports Management
        </span>
        <span>Data source: Backend integration pending</span>
      </div>
    </div>
  );
}

export default Reports;
