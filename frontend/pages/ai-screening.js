import { apiFetch } from "../lib/api";
import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../components/AdminLayout";

const API = "http://localhost:8000";

export default function AIScreening() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [scoreFilter, setScoreFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    loadScreeningData();
  }, []);

  async function loadScreeningData() {
    try {
      setLoading(true);
      setError("");

      const res = await apiFetch(`${API}/admin/ai-screening`);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();

      const records = Array.isArray(data)
        ? data
        : data.applications || data.results || data.data || [];

      setApplications(records);
    } catch (err) {
      console.error(err);
      setError(
        "AI screening data is not available yet. Connect the /admin/ai-screening API to display live results."
      );
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }

  const normalized = applications.map((item) => ({
    ...item,
    candidateName:
      item.candidate_name ||
      item.name ||
      item.candidateName ||
      "Unknown Candidate",

    candidateEmail:
      item.candidate_email ||
      item.email ||
      "—",

    jobTitle:
      item.job_title ||
      item.jobTitle ||
      item.title ||
      "—",

    score:
      Number(
        item.ai_score ??
          item.match_score ??
          item.score ??
          item.aiScore ??
          0
      ) || 0,

    skills:
      item.skills ||
      item.matched_skills ||
      item.matchedSkills ||
      "—",

    missingSkills:
      item.missing_skills ||
      item.missingSkills ||
      "—",

    status:
      item.status ||
      item.screening_status ||
      "pending",

    resume:
      item.resume_filename ||
      item.resume ||
      "—",
  }));

  const filtered = useMemo(() => {
    return normalized.filter((item) => {
      const text =
        `${item.candidateName} ${item.candidateEmail} ${item.jobTitle} ${item.skills}`
          .toLowerCase();

      const matchesSearch = text.includes(search.toLowerCase());

      let matchesScore = true;

      if (scoreFilter === "excellent") {
        matchesScore = item.score >= 80;
      }

      if (scoreFilter === "good") {
        matchesScore = item.score >= 60 && item.score < 80;
      }

      if (scoreFilter === "low") {
        matchesScore = item.score < 60;
      }

      return matchesSearch && matchesScore;
    });
  }, [applications, search, scoreFilter]);

  const stats = {
    total: normalized.length,
    excellent: normalized.filter((x) => x.score >= 80).length,
    good: normalized.filter((x) => x.score >= 60 && x.score < 80).length,
    low: normalized.filter((x) => x.score < 60).length,
  };

  function scoreLabel(score) {
    if (score >= 80) return "Strong Match";
    if (score >= 60) return "Moderate Match";
    return "Low Match";
  }

  function scoreClass(score) {
    if (score >= 80) return "score-high";
    if (score >= 60) return "score-medium";
    return "score-low";
  }

  return (
    <AdminLayout title="AI Screening">
      <div className="page">

        {/* Header */}
        <div className="page-header">
          <div>
            <p className="eyebrow">RECRUITMENT INTELLIGENCE</p>
            <h1>AI Screening</h1>
            <p className="subtitle">
              Review AI-generated candidate matching and screening results.
            </p>
          </div>

          <button className="refresh-btn" onClick={loadScreeningData}>
            ↻ Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="notice">
            <div className="notice-title">AI Screening API</div>
            <div>{error}</div>
          </div>
        )}

        {/* Stats */}
        <div className="stats-grid">

          <div className="stat-card">
            <div className="stat-label">TOTAL SCREENED</div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-description">
              Applications evaluated
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">STRONG MATCH</div>
            <div className="stat-value">{stats.excellent}</div>
            <div className="stat-description">
              Score 80% or above
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">MODERATE MATCH</div>
            <div className="stat-value">{stats.good}</div>
            <div className="stat-description">
              Score between 60–79%
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">LOW MATCH</div>
            <div className="stat-value">{stats.low}</div>
            <div className="stat-description">
              Score below 60%
            </div>
          </div>

        </div>

        {/* Controls */}
        <div className="controls">

          <div className="search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search candidate, email or job..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={scoreFilter}
            onChange={(e) => setScoreFilter(e.target.value)}
          >
            <option value="all">All Scores</option>
            <option value="excellent">80%+ Strong Match</option>
            <option value="good">60–79% Moderate</option>
            <option value="low">Below 60% Low</option>
          </select>

        </div>

        {/* Table */}
        <div className="table-card">

          <div className="table-heading">
            <div>
              <h2>Screening Results</h2>
              <p>
                AI-based resume and job requirement matching.
              </p>
            </div>

            <span className="result-count">
              {filtered.length} results
            </span>
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="loader"></div>
              <h3>Loading screening results</h3>
              <p>Fetching data from HireMind AI backend.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">AI</div>
              <h3>No screening results</h3>
              <p>
                AI screening results will appear here once candidate
                applications have been evaluated.
              </p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>CANDIDATE</th>
                    <th>JOB</th>
                    <th>AI SCORE</th>
                    <th>MATCH LEVEL</th>
                    <th>STATUS</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((item, index) => (
                    <tr key={item.id || index}>

                      <td>
                        <div className="candidate-cell">
                          <div className="avatar">
                            {item.candidateName
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <div className="candidate-name">
                              {item.candidateName}
                            </div>
                            <div className="candidate-email">
                              {item.candidateEmail}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="job-name">
                          {item.jobTitle}
                        </span>
                      </td>

                      <td>
                        <div className="score-wrapper">
                          <div
                            className={`score-circle ${scoreClass(
                              item.score
                            )}`}
                          >
                            {item.score}%
                          </div>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`match-badge ${scoreClass(
                            item.score
                          )}`}
                        >
                          {scoreLabel(item.score)}
                        </span>
                      </td>

                      <td>
                        <span className="status-badge">
                          {String(item.status).replace("_", " ")}
                        </span>
                      </td>

                      <td>
                        <button
                          className="view-btn"
                          onClick={() => setSelected(item)}
                        >
                          View
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>

        {/* Information */}
        <div className="info-section">

          <div>
            <p className="eyebrow">HOW IT WORKS</p>
            <h2>AI-assisted candidate evaluation</h2>
          </div>

          <div className="process-grid">

            <div className="process-item">
              <span>01</span>
              <div>
                <h3>Resume Processing</h3>
                <p>
                  Candidate resume information is extracted and
                  structured for analysis.
                </p>
              </div>
            </div>

            <div className="process-item">
              <span>02</span>
              <div>
                <h3>Skill Matching</h3>
                <p>
                  Candidate skills are compared with the
                  requirements of the selected job.
                </p>
              </div>
            </div>

            <div className="process-item">
              <span>03</span>
              <div>
                <h3>AI Scoring</h3>
                <p>
                  The system calculates a matching score to help
                  HR identify suitable candidates.
                </p>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Details Modal */}
      {selected && (
        <div
          className="modal-overlay"
          onClick={() => setSelected(null)}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-header">
              <div>
                <p className="eyebrow">SCREENING DETAILS</p>
                <h2>{selected.candidateName}</h2>
              </div>

              <button
                className="close-btn"
                onClick={() => setSelected(null)}
              >
                ×
              </button>
            </div>

            <div className="modal-score">

              <div
                className={`large-score ${scoreClass(
                  selected.score
                )}`}
              >
                {selected.score}%
              </div>

              <div>
                <div className="modal-score-label">
                  {scoreLabel(selected.score)}
                </div>

                <p>
                  AI-generated candidate-to-job matching score.
                </p>
              </div>

            </div>

            <div className="detail-grid">

              <div className="detail-item">
                <span>Candidate</span>
                <strong>{selected.candidateName}</strong>
              </div>

              <div className="detail-item">
                <span>Email</span>
                <strong>{selected.candidateEmail}</strong>
              </div>

              <div className="detail-item">
                <span>Job</span>
                <strong>{selected.jobTitle}</strong>
              </div>

              <div className="detail-item">
                <span>Resume</span>
                <strong>{selected.resume}</strong>
              </div>

              <div className="detail-item full">
                <span>Matched Skills</span>
                <strong>{selected.skills}</strong>
              </div>

              <div className="detail-item full">
                <span>Missing Skills</span>
                <strong>{selected.missingSkills}</strong>
              </div>

            </div>

            <div className="modal-footer">
              <button
                className="secondary-btn"
                onClick={() => setSelected(null)}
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
          max-width: 460px;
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
        }

        tbody tr:hover {
          background: #fcfcfa;
        }

        tbody tr:last-child td {
          border-bottom: 0;
        }

        .candidate-cell {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .avatar {
          width: 35px;
          height: 35px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #e8eaec;
          color: #383b3f;
          font-size: 12px;
          font-weight: 700;
        }

        .candidate-name {
          font-weight: 600;
          margin-bottom: 3px;
        }

        .candidate-email {
          font-size: 11px;
          color: #909194;
        }

        .job-name {
          font-weight: 500;
        }

        .score-wrapper {
          display: flex;
          align-items: center;
        }

        .score-circle {
          min-width: 48px;
          height: 30px;
          padding: 0 8px;
          border-radius: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
        }

        .score-high {
          background: #e7f0e8;
          color: #315b39;
        }

        .score-medium {
          background: #f1eee2;
          color: #75652f;
        }

        .score-low {
          background: #f0e7e5;
          color: #77463e;
        }

        .match-badge {
          display: inline-flex;
          padding: 6px 9px;
          border-radius: 5px;
          font-size: 10px;
          font-weight: 700;
        }

        .status-badge {
          display: inline-flex;
          padding: 6px 9px;
          border: 1px solid #dedfdd;
          border-radius: 5px;
          font-size: 10px;
          text-transform: capitalize;
          color: #606266;
          background: #fafafa;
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
          font-size: 11px;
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
          max-width: 420px;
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

        .info-section {
          margin-top: 35px;
          padding: 27px 0;
          border-top: 1px solid #dddeda;
        }

        .info-section h2 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-weight: 500;
          font-size: 24px;
        }

        .process-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-top: 24px;
        }

        .process-item {
          display: flex;
          gap: 15px;
          padding: 20px;
          background: #fff;
          border: 1px solid #e2e2df;
          border-radius: 8px;
        }

        .process-item > span {
          font-family: Georgia, "Times New Roman", serif;
          color: #888;
          font-size: 14px;
        }

        .process-item h3 {
          margin: 0 0 6px;
          font-size: 13px;
        }

        .process-item p {
          margin: 0;
          color: #888;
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
          box-shadow: 0 20px 60px rgba(0,0,0,0.18);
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

        .modal-score {
          margin: 24px;
          padding: 20px;
          border: 1px solid #e3e3e0;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .large-score {
          min-width: 75px;
          height: 55px;
          border-radius: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 17px;
        }

        .modal-score-label {
          font-weight: 700;
          font-size: 14px;
        }

        .modal-score p {
          margin: 4px 0 0;
          color: #888;
          font-size: 12px;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0;
          margin: 0 24px;
          border-top: 1px solid #e6e6e3;
          border-left: 1px solid #e6e6e3;
        }

        .detail-item {
          padding: 15px;
          border-right: 1px solid #e6e6e3;
          border-bottom: 1px solid #e6e6e3;
        }

        .detail-item.full {
          grid-column: 1 / -1;
        }

        .detail-item span {
          display: block;
          font-size: 10px;
          color: #888;
          text-transform: uppercase;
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

          .process-grid {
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

          .detail-item.full {
            grid-column: auto;
          }
        }

      `}</style>
    </AdminLayout>
  );
}