import { apiFetch } from "../lib/api";
import { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";

const API = "http://localhost:8000";

export default function Settings() {
  const [settings, setSettings] = useState({
    systemName: "HireMind AI",
    systemEmail: "admin@hiremind.com",
    recruitmentStatus: "active",
    aiScreening: true,
    emailNotifications: true,
    interviewNotifications: true,
    whatsappNotifications: true,
    candidateRegistration: true,
  });

  const [saved, setSaved] = useState(false);
  const [checking, setChecking] = useState(true);
  const [backendStatus, setBackendStatus] = useState("checking");

  useEffect(() => {
    checkBackend();
  }, []);

  async function checkBackend() {
    try {
      setChecking(true);

      const response = await apiFetch(`${API}/docs`, {
        method: "GET",
      });

      if (response.ok) {
        setBackendStatus("connected");
      } else {
        setBackendStatus("error");
      }
    } catch (error) {
      console.error(error);
      setBackendStatus("offline");
    } finally {
      setChecking(false);
    }
  }

  function updateSetting(key, value) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSaved(false);
  }

  function saveSettings() {
    localStorage.setItem(
      "hiremind_settings",
      JSON.stringify(settings)
    );

    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2500);
  }

  function resetSettings() {
    const defaultSettings = {
      systemName: "HireMind AI",
      systemEmail: "admin@hiremind.com",
      recruitmentStatus: "active",
      aiScreening: true,
      emailNotifications: true,
      interviewNotifications: true,
      whatsappNotifications: true,
      candidateRegistration: true,
    };

    setSettings(defaultSettings);
    localStorage.setItem(
      "hiremind_settings",
      JSON.stringify(defaultSettings)
    );

    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2500);
  }

  return (
    <AdminLayout title="Settings">
      <div className="page">

        {/* Header */}
        <div className="page-header">

          <div>
            <p className="eyebrow">
              SYSTEM CONFIGURATION
            </p>

            <h1>Settings</h1>

            <p className="subtitle">
              Manage HireMind AI system preferences and
              administrative configuration.
            </p>
          </div>

          <div className="header-actions">

            <button
              className="reset-btn"
              onClick={resetSettings}
            >
              Reset
            </button>

            <button
              className="save-btn"
              onClick={saveSettings}
            >
              {saved ? "✓ Saved" : "Save Changes"}
            </button>

          </div>

        </div>

        {/* System Overview */}
        <div className="overview-card">

          <div className="overview-left">

            <div className="system-mark">
              HM
            </div>

            <div>

              <p className="eyebrow">
                PLATFORM
              </p>

              <h2>
                HireMind AI
              </h2>

              <p>
                Intelligent Recruitment and Employee Support
                Platform
              </p>

            </div>

          </div>

          <div className="connection">

            <span
              className={`connection-dot ${
                backendStatus
              }`}
            ></span>

            <div>

              <strong>
                {checking
                  ? "Checking backend"
                  : backendStatus === "connected"
                  ? "Backend connected"
                  : "Backend unavailable"}
              </strong>

              <span>
                {API}
              </span>

            </div>

          </div>

        </div>

        {/* General Settings */}
        <section className="settings-section">

          <div className="section-heading">

            <div>
              <p className="eyebrow">
                GENERAL
              </p>

              <h2>
                System information
              </h2>

              <p>
                Basic information used throughout the
                administration interface.
              </p>
            </div>

          </div>

          <div className="settings-card">

            <div className="form-grid">

              <div className="field">

                <label>
                  SYSTEM NAME
                </label>

                <input
                  type="text"
                  value={settings.systemName}
                  onChange={(e) =>
                    updateSetting(
                      "systemName",
                      e.target.value
                    )
                  }
                />

              </div>

              <div className="field">

                <label>
                  ADMIN EMAIL
                </label>

                <input
                  type="email"
                  value={settings.systemEmail}
                  onChange={(e) =>
                    updateSetting(
                      "systemEmail",
                      e.target.value
                    )
                  }
                />

              </div>

            </div>

          </div>

        </section>

        {/* Recruitment Settings */}
        <section className="settings-section">

          <div className="section-heading">

            <div>
              <p className="eyebrow">
                RECRUITMENT
              </p>

              <h2>
                Recruitment configuration
              </h2>

              <p>
                Control the primary recruitment features of the
                HireMind AI platform.
              </p>
            </div>

          </div>

          <div className="settings-card">

            <div className="setting-row">

              <div>
                <h3>
                  Recruitment system
                </h3>

                <p>
                  Allow the recruitment workflow to operate
                  normally.
                </p>
              </div>

              <select
                value={settings.recruitmentStatus}
                onChange={(e) =>
                  updateSetting(
                    "recruitmentStatus",
                    e.target.value
                  )
                }
              >
                <option value="active">
                  Active
                </option>

                <option value="maintenance">
                  Maintenance
                </option>

                <option value="disabled">
                  Disabled
                </option>

              </select>

            </div>

            <div className="divider"></div>

            <ToggleRow
              title="AI resume screening"
              description="Enable AI-assisted resume matching and candidate scoring."
              value={settings.aiScreening}
              onChange={(value) =>
                updateSetting(
                  "aiScreening",
                  value
                )
              }
            />

            <div className="divider"></div>

            <ToggleRow
              title="Candidate registration"
              description="Allow new candidates to create accounts and profiles."
              value={settings.candidateRegistration}
              onChange={(value) =>
                updateSetting(
                  "candidateRegistration",
                  value
                )
              }
            />

          </div>

        </section>

        {/* Notifications */}
        <section className="settings-section">

          <div className="section-heading">

            <div>
              <p className="eyebrow">
                COMMUNICATION
              </p>

              <h2>
                Notifications
              </h2>

              <p>
                Configure communication channels used by the
                recruitment workflow.
              </p>
            </div>

          </div>

          <div className="settings-card">

            <ToggleRow
              title="Email notifications"
              description="Send recruitment and system notifications through email."
              value={settings.emailNotifications}
              onChange={(value) =>
                updateSetting(
                  "emailNotifications",
                  value
                )
              }
            />

            <div className="divider"></div>

            <ToggleRow
              title="Interview notifications"
              description="Send interview scheduling and update notifications."
              value={settings.interviewNotifications}
              onChange={(value) =>
                updateSetting(
                  "interviewNotifications",
                  value
                )
              }
            />

            <div className="divider"></div>

            <ToggleRow
              title="WhatsApp notifications"
              description="Enable WhatsApp communication for interview details and updates."
              value={settings.whatsappNotifications}
              onChange={(value) =>
                updateSetting(
                  "whatsappNotifications",
                  value
                )
              }
            />

          </div>

        </section>

        {/* Security */}
        <section className="settings-section">

          <div className="section-heading">

            <div>
              <p className="eyebrow">
                SECURITY
              </p>

              <h2>
                Access control
              </h2>

              <p>
                Administrative security and account access
                information.
              </p>
            </div>

          </div>

          <div className="security-card">

            <div className="security-item">

              <div className="security-icon">
                AU
              </div>

              <div>

                <h3>
                  Authentication
                </h3>

                <p>
                  Role-based access is used to separate Admin,
                  HR/Recruiter, Candidate and Employee functions.
                </p>

              </div>

              <span className="configured">
                CONFIGURED
              </span>

            </div>

            <div className="divider"></div>

            <div className="security-item">

              <div className="security-icon">
                DB
              </div>

              <div>

                <h3>
                  Database
                </h3>

                <p>
                  HireMind AI uses PostgreSQL for centralized
                  application and system data.
                </p>

              </div>

              <span
                className={`configured ${
                  backendStatus !== "connected"
                    ? "warning"
                    : ""
                }`}
              >
                {backendStatus === "connected"
                  ? "CONNECTED"
                  : "CHECK REQUIRED"}
              </span>

            </div>

            <div className="divider"></div>

            <div className="security-item">

              <div className="security-icon">
                API
              </div>

              <div>

                <h3>
                  REST API
                </h3>

                <p>
                  Frontend services communicate with the
                  Python FastAPI backend through REST endpoints.
                </p>

              </div>

              <span className="configured">
                ENABLED
              </span>

            </div>

          </div>

        </section>

        {/* System Information */}
        <section className="settings-section">

          <div className="section-heading">

            <div>
              <p className="eyebrow">
                SYSTEM
              </p>

              <h2>
                Platform information
              </h2>

              <p>
                Current technology stack used by HireMind AI.
              </p>
            </div>

          </div>

          <div className="technology-grid">

            <TechCard
              label="FRONTEND"
              value="Next.js + React"
            />

            <TechCard
              label="LANGUAGE"
              value="JavaScript / TypeScript"
            />

            <TechCard
              label="BACKEND"
              value="Python + FastAPI"
            />

            <TechCard
              label="DATABASE"
              value="PostgreSQL"
            />

            <TechCard
              label="STYLING"
              value="Tailwind CSS"
            />

            <TechCard
              label="API"
              value="REST API"
            />

          </div>

        </section>

        {/* Save Bar */}
        <div className="bottom-bar">

          <div>

            <strong>
              System configuration
            </strong>

            <p>
              Changes are stored locally until backend
              configuration APIs are connected.
            </p>

          </div>

          <button
            className="save-btn"
            onClick={saveSettings}
          >
            {saved
              ? "✓ Changes Saved"
              : "Save Changes"}
          </button>

        </div>

      </div>

      <style jsx>{`

        .page {
          padding: 38px 42px 70px;
          background: #f7f7f5;
          min-height: calc(100vh - 70px);
          color: #17191c;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 30px;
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

        .header-actions {
          display: flex;
          gap: 9px;
        }

        .reset-btn,
        .save-btn {
          padding: 10px 15px;
          border-radius: 7px;
          font-size: 12px;
          cursor: pointer;
        }

        .reset-btn {
          background: white;
          border: 1px solid #d9dad8;
        }

        .reset-btn:hover {
          background: #f0f1ef;
        }

        .save-btn {
          background: #202327;
          color: white;
          border: 1px solid #202327;
        }

        .save-btn:hover {
          background: #33363a;
        }

        .overview-card {
          background: #202327;
          color: white;
          border-radius: 9px;
          padding: 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 40px;
        }

        .overview-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .system-mark {
          width: 52px;
          height: 52px;
          border: 1px solid rgba(255,255,255,0.18);
          background: rgba(255,255,255,0.07);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 15px;
        }

        .overview-card .eyebrow {
          color: #a9abad;
        }

        .overview-card h2 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 23px;
          font-weight: 500;
        }

        .overview-card p:last-child {
          margin: 5px 0 0;
          color: #a9abad;
          font-size: 12px;
        }

        .connection {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 210px;
        }

        .connection-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #888;
        }

        .connection-dot.connected {
          background: #8eaa91;
        }

        .connection-dot.offline,
        .connection-dot.error {
          background: #b78378;
        }

        .connection strong {
          display: block;
          font-size: 11px;
        }

        .connection span:last-child {
          display: block;
          margin-top: 3px;
          color: #85878a;
          font-size: 10px;
        }

        .settings-section {
          margin-bottom: 38px;
        }

        .section-heading {
          margin-bottom: 17px;
        }

        .section-heading h2 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 24px;
          font-weight: 500;
        }

        .section-heading p:last-child {
          margin: 7px 0 0;
          color: #85878a;
          font-size: 12px;
          line-height: 1.6;
          max-width: 650px;
        }

        .settings-card,
        .security-card {
          background: white;
          border: 1px solid #e2e2df;
          border-radius: 9px;
        }

        .settings-card {
          padding: 23px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .field label {
          display: block;
          margin-bottom: 7px;
          font-size: 10px;
          letter-spacing: 1px;
          font-weight: 700;
          color: #777;
        }

        .field input {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #dcdedb;
          border-radius: 6px;
          padding: 11px 12px;
          font-size: 13px;
          outline: none;
          background: #fff;
        }

        .field input:focus {
          border-color: #777;
        }

        .setting-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
        }

        .setting-row h3,
        .setting-row p {
          margin: 0;
        }

        .setting-row h3 {
          font-size: 13px;
        }

        .setting-row p {
          margin-top: 5px;
          color: #85878a;
          font-size: 12px;
          line-height: 1.5;
        }

        .setting-row select {
          min-width: 145px;
          border: 1px solid #dcdedb;
          background: white;
          padding: 10px 12px;
          border-radius: 6px;
          font-size: 12px;
          outline: none;
        }

        .divider {
          height: 1px;
          background: #ececea;
          margin: 20px 0;
        }

        .toggle-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .toggle-title {
          margin: 0;
          font-size: 13px;
          font-weight: 650;
        }

        .toggle-description {
          margin: 5px 0 0;
          color: #85878a;
          font-size: 12px;
          line-height: 1.5;
        }

        .toggle {
          width: 42px;
          height: 23px;
          border: 0;
          border-radius: 20px;
          background: #d4d5d3;
          padding: 3px;
          cursor: pointer;
          flex-shrink: 0;
          transition: background 0.15s;
        }

        .toggle.on {
          background: #202327;
        }

        .toggle-knob {
          width: 17px;
          height: 17px;
          border-radius: 50%;
          background: white;
          display: block;
          transition: transform 0.15s;
        }

        .toggle.on .toggle-knob {
          transform: translateX(19px);
        }

        .security-card {
          padding: 0 23px;
        }

        .security-item {
          display: grid;
          grid-template-columns: 42px 1fr auto;
          align-items: center;
          gap: 15px;
          padding: 21px 0;
        }

        .security-icon {
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #eeeeec;
          border-radius: 7px;
          font-size: 9px;
          font-weight: 700;
          color: #555;
        }

        .security-item h3 {
          margin: 0 0 5px;
          font-size: 13px;
        }

        .security-item p {
          margin: 0;
          color: #85878a;
          font-size: 12px;
          line-height: 1.55;
          max-width: 650px;
        }

        .configured {
          background: #e7f0e8;
          color: #315b39;
          padding: 6px 9px;
          border-radius: 5px;
          font-size: 9px;
          font-weight: 700;
          white-space: nowrap;
        }

        .configured.warning {
          background: #f1eee2;
          color: #75652f;
        }

        .technology-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }

        .technology-card {
          background: white;
          border: 1px solid #e2e2df;
          border-radius: 8px;
          padding: 19px;
        }

        .technology-label {
          color: #888;
          font-size: 9px;
          letter-spacing: 1.2px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .technology-value {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 17px;
        }

        .bottom-bar {
          border-top: 1px solid #dfe0dd;
          padding-top: 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .bottom-bar strong {
          font-size: 13px;
        }

        .bottom-bar p {
          margin: 5px 0 0;
          color: #85878a;
          font-size: 11px;
        }

        @media (max-width: 850px) {

          .page {
            padding: 28px 22px 50px;
          }

          .overview-card {
            flex-direction: column;
            align-items: flex-start;
            gap: 20px;
          }

          .technology-grid {
            grid-template-columns: repeat(2, 1fr);
          }

        }

        @media (max-width: 650px) {

          .page {
            padding: 25px 18px 40px;
          }

          .page-header {
            flex-direction: column;
            gap: 15px;
          }

          .header-actions {
            width: 100%;
          }

          .header-actions button {
            flex: 1;
          }

          h1 {
            font-size: 30px;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .setting-row {
            align-items: flex-start;
            flex-direction: column;
          }

          .setting-row select {
            width: 100%;
          }

          .security-item {
            grid-template-columns: 42px 1fr;
          }

          .configured {
            grid-column: 2;
            justify-self: start;
          }

          .technology-grid {
            grid-template-columns: 1fr;
          }

          .bottom-bar {
            flex-direction: column;
            align-items: flex-start;
          }

          .bottom-bar .save-btn {
            width: 100%;
          }

        }

      `}</style>
    </AdminLayout>
  );
}


/* Toggle Component */
function ToggleRow({
  title,
  description,
  value,
  onChange,
}) {
  return (
    <div className="toggle-row">

      <div>
        <h3 className="toggle-title">
          {title}
        </h3>

        <p className="toggle-description">
          {description}
        </p>
      </div>

      <button
        type="button"
        className={`toggle ${
          value ? "on" : ""
        }`}
        onClick={() =>
          onChange(!value)
        }
        aria-label={`Toggle ${title}`}
      >
        <span className="toggle-knob"></span>
      </button>

    </div>
  );
}


/* Technology Card */
function TechCard({
  label,
  value,
}) {
  return (
    <div className="technology-card">

      <div className="technology-label">
        {label}
      </div>

      <div className="technology-value">
        {value}
      </div>

    </div>
  );
}