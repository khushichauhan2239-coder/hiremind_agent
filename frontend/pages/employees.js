import { apiFetch } from "../lib/api";
import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../components/AdminLayout";

const API = "http://localhost:8000";

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    loadEmployees();
  }, []);

  async function loadEmployees() {
    try {
      setLoading(true);
      setError("");

      const res = await apiFetch(`${API}/admin/employees`);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();

      const records = Array.isArray(data)
        ? data
        : data.employees || data.data || [];

      setEmployees(records);
    } catch (err) {
      console.error(err);

      setError(
        "Employee data is not available yet. Connect the /admin/employees API to display live employee records."
      );

      setEmployees([]);
    } finally {
      setLoading(false);
    }
  }

  const normalized = employees.map((employee) => ({
    ...employee,

    name:
      employee.name ||
      employee.employee_name ||
      employee.full_name ||
      "Unknown Employee",

    email:
      employee.email ||
      employee.employee_email ||
      "—",

    contact:
      employee.contact_no ||
      employee.contact ||
      employee.phone ||
      "—",

    department:
      employee.department ||
      employee.dept ||
      "—",

    designation:
      employee.designation ||
      employee.position ||
      employee.job_title ||
      "—",

    joiningDate:
      employee.joining_date ||
      employee.joined_at ||
      employee.created_at ||
      "—",

    status:
      employee.status ||
      "active",
  }));

  const filtered = useMemo(() => {
    return normalized.filter((employee) => {
      const searchableText = `
        ${employee.name}
        ${employee.email}
        ${employee.department}
        ${employee.designation}
        ${employee.contact}
      `.toLowerCase();

      const matchesSearch = searchableText.includes(
        search.toLowerCase()
      );

      const matchesStatus =
        statusFilter === "all" ||
        String(employee.status).toLowerCase() ===
          statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [employees, search, statusFilter]);

  const stats = {
    total: normalized.length,
    active: normalized.filter(
      (employee) =>
        String(employee.status).toLowerCase() === "active"
    ).length,
    inactive: normalized.filter(
      (employee) =>
        String(employee.status).toLowerCase() === "inactive"
    ).length,
  };

  function formatDate(value) {
    if (!value || value === "—") return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function getInitials(name) {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  }

  return (
    <AdminLayout title="Employees">
      <div className="page">

        {/* Header */}
        <div className="page-header">
          <div>
            <p className="eyebrow">EMPLOYEE MANAGEMENT</p>

            <h1>Employees</h1>

            <p className="subtitle">
              Manage employee records and basic HR information.
            </p>
          </div>

          <button
            className="refresh-btn"
            onClick={loadEmployees}
          >
            ↻ Refresh
          </button>
        </div>

        {/* API Notice */}
        {error && (
          <div className="notice">
            <div className="notice-title">
              Employee API
            </div>

            <div>{error}</div>
          </div>
        )}

        {/* Stats */}
        <div className="stats-grid">

          <div className="stat-card">
            <div className="stat-label">
              TOTAL EMPLOYEES
            </div>

            <div className="stat-value">
              {stats.total}
            </div>

            <div className="stat-description">
              Employee records
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">
              ACTIVE
            </div>

            <div className="stat-value">
              {stats.active}
            </div>

            <div className="stat-description">
              Currently active
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">
              INACTIVE
            </div>

            <div className="stat-value">
              {stats.inactive}
            </div>

            <div className="stat-description">
              Inactive records
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">
              HR SUPPORT
            </div>

            <div className="stat-value">
              FAQ
            </div>

            <div className="stat-description">
              Employee assistance
            </div>
          </div>

        </div>

        {/* Controls */}
        <div className="controls">

          <div className="search-box">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search employee, department or designation..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
          >
            <option value="all">
              All Status
            </option>

            <option value="active">
              Active
            </option>

            <option value="inactive">
              Inactive
            </option>
          </select>

        </div>

        {/* Employee Table */}
        <div className="table-card">

          <div className="table-heading">

            <div>
              <h2>Employee Directory</h2>

              <p>
                Centralized employee information available to
                the administration.
              </p>
            </div>

            <span className="result-count">
              {filtered.length} records
            </span>

          </div>

          {loading ? (
            <div className="empty-state">

              <div className="loader"></div>

              <h3>
                Loading employees
              </h3>

              <p>
                Fetching employee records from the HireMind AI
                backend.
              </p>

            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">

              <div className="empty-icon">
                EMP
              </div>

              <h3>
                No employee records
              </h3>

              <p>
                Employee records will appear here when they are
                available in the system.
              </p>

            </div>
          ) : (
            <div className="table-wrap">

              <table>

                <thead>
                  <tr>
                    <th>EMPLOYEE</th>
                    <th>DEPARTMENT</th>
                    <th>DESIGNATION</th>
                    <th>CONTACT</th>
                    <th>JOINED</th>
                    <th>STATUS</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody>

                  {filtered.map(
                    (employee, index) => (
                      <tr
                        key={
                          employee.id || index
                        }
                      >

                        <td>
                          <div className="employee-cell">

                            <div className="avatar">
                              {getInitials(
                                employee.name
                              )}
                            </div>

                            <div>
                              <div className="employee-name">
                                {employee.name}
                              </div>

                              <div className="employee-email">
                                {employee.email}
                              </div>
                            </div>

                          </div>
                        </td>

                        <td>
                          <span className="department">
                            {employee.department}
                          </span>
                        </td>

                        <td>
                          <span className="designation">
                            {employee.designation}
                          </span>
                        </td>

                        <td>
                          {employee.contact}
                        </td>

                        <td>
                          {formatDate(
                            employee.joiningDate
                          )}
                        </td>

                        <td>
                          <span
                            className={`status ${
                              String(
                                employee.status
                              ).toLowerCase() ===
                              "active"
                                ? "active"
                                : "inactive"
                            }`}
                          >
                            {String(
                              employee.status
                            ).replace(
                              "_",
                              " "
                            )}
                          </span>
                        </td>

                        <td>
                          <button
                            className="view-btn"
                            onClick={() =>
                              setSelected(
                                employee
                              )
                            }
                          >
                            View
                          </button>
                        </td>

                      </tr>
                    )
                  )}

                </tbody>

              </table>

            </div>
          )}

        </div>

        {/* Employee Support Section */}
        <div className="support-section">

          <div className="support-header">

            <div>
              <p className="eyebrow">
                EMPLOYEE SUPPORT
              </p>

              <h2>
                HR support center
              </h2>

              <p>
                HireMind AI provides employees with access to
                frequently asked questions, company information,
                policies and basic HR assistance.
              </p>
            </div>

          </div>

          <div className="support-grid">

            <div className="support-card">
              <div className="support-number">
                01
              </div>

              <h3>
                HR FAQs
              </h3>

              <p>
                Provide quick answers to common employee HR
                questions.
              </p>
            </div>

            <div className="support-card">
              <div className="support-number">
                02
              </div>

              <h3>
                Company Policies
              </h3>

              <p>
                Make important workplace policies and guidelines
                easier to access.
              </p>
            </div>

            <div className="support-card">
              <div className="support-number">
                03
              </div>

              <h3>
                Leave Information
              </h3>

              <p>
                Employees can access information related to
                leave procedures and requirements.
              </p>
            </div>

          </div>

        </div>

      </div>

      {/* Details Modal */}
      {selected && (
        <div
          className="modal-overlay"
          onClick={() =>
            setSelected(null)
          }
        >

          <div
            className="modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="modal-header">

              <div>
                <p className="eyebrow">
                  EMPLOYEE DETAILS
                </p>

                <h2>
                  {selected.name}
                </h2>
              </div>

              <button
                className="close-btn"
                onClick={() =>
                  setSelected(null)
                }
              >
                ×
              </button>

            </div>

            <div className="profile-header">

              <div className="large-avatar">
                {getInitials(
                  selected.name
                )}
              </div>

              <div>
                <h3>
                  {selected.name}
                </h3>

                <p>
                  {selected.designation}
                </p>

                <span
                  className={`status ${
                    String(
                      selected.status
                    ).toLowerCase() ===
                    "active"
                      ? "active"
                      : "inactive"
                  }`}
                >
                  {selected.status}
                </span>
              </div>

            </div>

            <div className="detail-grid">

              <div className="detail-item">
                <span>
                  EMAIL
                </span>

                <strong>
                  {selected.email}
                </strong>
              </div>

              <div className="detail-item">
                <span>
                  CONTACT
                </span>

                <strong>
                  {selected.contact}
                </strong>
              </div>

              <div className="detail-item">
                <span>
                  DEPARTMENT
                </span>

                <strong>
                  {selected.department}
                </strong>
              </div>

              <div className="detail-item">
                <span>
                  DESIGNATION
                </span>

                <strong>
                  {selected.designation}
                </strong>
              </div>

              <div className="detail-item">
                <span>
                  JOINING DATE
                </span>

                <strong>
                  {formatDate(
                    selected.joiningDate
                  )}
                </strong>
              </div>

              <div className="detail-item">
                <span>
                  STATUS
                </span>

                <strong>
                  {selected.status}
                </strong>
              </div>

            </div>

            <div className="modal-footer">

              <button
                className="secondary-btn"
                onClick={() =>
                  setSelected(null)
                }
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}

      <style jsx>{`

        .page {
          padding: 38px 42px 60px;
          background: #f7f7f5;
          min-height: calc(100vh - 70px);
          color: #17191c;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 32px;
        }

        .eyebrow {
          margin: 0 0 7px;
          font-size: 10px;
          letter-spacing: 1.8px;
          font-weight: 700;
          color: #74777b;
        }

        h1 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 38px;
          font-weight: 500;
          letter-spacing: -1px;
        }

        .subtitle {
          margin: 8px 0 0;
          color: #777a7e;
          font-size: 14px;
        }

        .refresh-btn {
          border: 1px solid #d9dad8;
          background: white;
          padding: 10px 16px;
          border-radius: 7px;
          font-size: 13px;
          cursor: pointer;
        }

        .refresh-btn:hover {
          background: #f0f1ef;
        }

        .notice {
          background: #fff;
          border: 1px solid #e2e2df;
          border-left: 3px solid #202327;
          padding: 15px 18px;
          margin-bottom: 24px;
          font-size: 13px;
          color: #666;
        }

        .notice-title {
          color: #202327;
          font-weight: 700;
          margin-bottom: 4px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-bottom: 28px;
        }

        .stat-card {
          background: #fff;
          border: 1px solid #e2e2df;
          padding: 21px;
          border-radius: 8px;
        }

        .stat-label {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.2px;
          color: #85878a;
        }

        .stat-value {
          margin-top: 9px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 30px;
        }

        .stat-description {
          margin-top: 5px;
          font-size: 12px;
          color: #888;
        }

        .controls {
          display: flex;
          gap: 12px;
          margin-bottom: 15px;
        }

        .search-box {
          display: flex;
          align-items: center;
          background: #fff;
          border: 1px solid #dedfdd;
          border-radius: 7px;
          padding: 0 13px;
          flex: 1;
          max-width: 520px;
        }

        .search-box span {
          font-size: 20px;
          color: #888;
          margin-right: 8px;
        }

        .search-box input {
          width: 100%;
          border: 0;
          outline: 0;
          padding: 12px 0;
          background: transparent;
          font-size: 13px;
        }

        .controls select {
          border: 1px solid #dedfdd;
          background: #fff;
          padding: 0 14px;
          border-radius: 7px;
          font-size: 13px;
          outline: none;
        }

        .table-card {
          background: #fff;
          border: 1px solid #e2e2df;
          border-radius: 9px;
          overflow: hidden;
        }

        .table-heading {
          padding: 22px 23px;
          border-bottom: 1px solid #e8e8e5;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .table-heading h2 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-weight: 500;
          font-size: 21px;
        }

        .table-heading p {
          margin: 5px 0 0;
          color: #888;
          font-size: 12px;
        }

        .result-count {
          font-size: 12px;
          color: #777;
        }

        .table-wrap {
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        th {
          text-align: left;
          padding: 13px 18px;
          background: #fafaf8;
          border-bottom: 1px solid #e8e8e5;
          color: #8a8b8d;
          font-size: 10px;
          letter-spacing: 1px;
          font-weight: 700;
          white-space: nowrap;
        }

        td {
          padding: 16px 18px;
          border-bottom: 1px solid #eeeeeb;
          font-size: 13px;
          vertical-align: middle;
          white-space: nowrap;
        }

        tbody tr:hover {
          background: #fcfcfa;
        }

        tbody tr:last-child td {
          border-bottom: 0;
        }

        .employee-cell {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #e8eaec;
          color: #383b3f;
          font-size: 11px;
          font-weight: 700;
          flex-shrink: 0;
        }

        .employee-name {
          font-weight: 600;
          margin-bottom: 3px;
        }

        .employee-email {
          font-size: 11px;
          color: #909194;
        }

        .department {
          font-weight: 500;
        }

        .designation {
          color: #666;
        }

        .status {
          display: inline-flex;
          align-items: center;
          padding: 6px 10px;
          border-radius: 5px;
          font-size: 10px;
          font-weight: 700;
          text-transform: capitalize;
        }

        .status.active {
          background: #e7f0e8;
          color: #315b39;
        }

        .status.inactive {
          background: #f0e7e5;
          color: #77463e;
        }

        .view-btn {
          background: transparent;
          border: 1px solid #d9dad8;
          border-radius: 5px;
          padding: 7px 11px;
          font-size: 11px;
          cursor: pointer;
        }

        .view-btn:hover {
          background: #202327;
          color: white;
          border-color: #202327;
        }

        .empty-state {
          text-align: center;
          padding: 65px 20px;
        }

        .empty-icon {
          width: 45px;
          height: 45px;
          border-radius: 50%;
          margin: 0 auto 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #eeeeec;
          color: #555;
          font-size: 10px;
          font-weight: 700;
        }

        .empty-state h3 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 19px;
          font-weight: 500;
        }

        .empty-state p {
          margin: 7px auto 0;
          color: #888;
          font-size: 12px;
          max-width: 430px;
          line-height: 1.6;
        }

        .loader {
          width: 25px;
          height: 25px;
          border: 2px solid #ddd;
          border-top-color: #333;
          border-radius: 50%;
          margin: 0 auto 17px;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .support-section {
          margin-top: 38px;
          padding-top: 30px;
          border-top: 1px solid #dddeda;
        }

        .support-header {
          max-width: 680px;
        }

        .support-header h2 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 25px;
          font-weight: 500;
        }

        .support-header p:last-child {
          margin: 8px 0 0;
          color: #85878a;
          font-size: 13px;
          line-height: 1.65;
        }

        .support-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-top: 23px;
        }

        .support-card {
          background: white;
          border: 1px solid #e2e2df;
          border-radius: 8px;
          padding: 21px;
        }

        .support-number {
          color: #999;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 13px;
          margin-bottom: 15px;
        }

        .support-card h3 {
          margin: 0 0 7px;
          font-size: 14px;
        }

        .support-card p {
          margin: 0;
          color: #85878a;
          font-size: 12px;
          line-height: 1.6;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(20, 22, 24, 0.42);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          padding: 20px;
        }

        .modal {
          width: 100%;
          max-width: 650px;
          max-height: 90vh;
          overflow-y: auto;
          background: #fff;
          border-radius: 10px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18);
        }

        .modal-header {
          padding: 25px;
          border-bottom: 1px solid #e7e7e4;
          display: flex;
          justify-content: space-between;
        }

        .modal-header h2 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 27px;
          font-weight: 500;
        }

        .close-btn {
          width: 31px;
          height: 31px;
          border: 0;
          background: #f0f0ee;
          border-radius: 50%;
          font-size: 20px;
          cursor: pointer;
        }

        .profile-header {
          display: flex;
          align-items: center;
          gap: 17px;
          padding: 24px;
        }

        .large-avatar {
          width: 62px;
          height: 62px;
          border-radius: 50%;
          background: #e8eaec;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          color: #3c3f42;
        }

        .profile-header h3 {
          margin: 0 0 4px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 21px;
          font-weight: 500;
        }

        .profile-header p {
          margin: 0 0 9px;
          color: #888;
          font-size: 12px;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          margin: 0 24px;
          border-top: 1px solid #e6e6e3;
          border-left: 1px solid #e6e6e3;
        }

        .detail-item {
          padding: 15px;
          border-right: 1px solid #e6e6e3;
          border-bottom: 1px solid #e6e6e3;
        }

        .detail-item span {
          display: block;
          font-size: 10px;
          color: #888;
          letter-spacing: 0.8px;
          margin-bottom: 5px;
        }

        .detail-item strong {
          font-size: 13px;
          font-weight: 600;
          word-break: break-word;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          padding: 22px 24px;
        }

        .secondary-btn {
          border: 1px solid #d7d8d5;
          background: white;
          border-radius: 6px;
          padding: 10px 17px;
          cursor: pointer;
          font-size: 12px;
        }

        @media (max-width: 900px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .support-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 600px) {
          .page {
            padding: 25px 18px 40px;
          }

          .page-header {
            flex-direction: column;
            gap: 15px;
          }

          h1 {
            font-size: 30px;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .controls {
            flex-direction: column;
          }

          .search-box {
            max-width: none;
          }

          .controls select {
            height: 42px;
          }

          .detail-grid {
            grid-template-columns: 1fr;
          }
        }

      `}</style>
    </AdminLayout>
  );
}