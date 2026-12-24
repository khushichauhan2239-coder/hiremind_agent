import { apiFetch } from "../lib/api";
import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../components/AdminLayout";

const API = "http://localhost:8000";

export default function FAQ() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    question: "",
    answer: "",
    category: "",
    status: "active",
  });

  useEffect(() => {
    loadFAQs();
  }, []);

  async function loadFAQs() {
    try {
      setLoading(true);
      setError("");

      const res = await apiFetch(`${API}/admin/faq`);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();

      const records = Array.isArray(data)
        ? data
        : data.faqs || data.faq || data.data || [];

      setFaqs(records);
    } catch (err) {
      console.error(err);

      setError(
        "FAQ data is not available yet. Connect the /admin/faq API to display live FAQ records."
      );

      setFaqs([]);
    } finally {
      setLoading(false);
    }
  }

  const normalized = faqs.map((faq) => ({
    ...faq,

    question:
      faq.question ||
      faq.faq_question ||
      "Untitled Question",

    answer:
      faq.answer ||
      faq.faq_answer ||
      "No answer available.",

    category:
      faq.category ||
      faq.type ||
      "General",

    status:
      faq.status ||
      "active",

    createdAt:
      faq.created_at ||
      faq.createdAt ||
      faq.date ||
      null,
  }));

  const categories = [
    ...new Set(
      normalized.map((faq) => faq.category)
    ),
  ];

  const filtered = useMemo(() => {
    return normalized.filter((faq) => {
      const searchableText = `
        ${faq.question}
        ${faq.answer}
        ${faq.category}
      `.toLowerCase();

      const matchesSearch =
        searchableText.includes(
          search.toLowerCase()
        );

      const matchesCategory =
        categoryFilter === "all" ||
        faq.category.toLowerCase() ===
          categoryFilter.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [faqs, search, categoryFilter]);

  const stats = {
    total: normalized.length,

    active: normalized.filter(
      (faq) =>
        String(faq.status).toLowerCase() ===
        "active"
    ).length,

    inactive: normalized.filter(
      (faq) =>
        String(faq.status).toLowerCase() ===
        "inactive"
    ).length,

    categories: categories.length,
  };

  function openCreate() {
    setEditing(null);

    setForm({
      question: "",
      answer: "",
      category: "",
      status: "active",
    });

    setShowForm(true);
  }

  function openEdit(faq) {
    setEditing(faq);

    setForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      status: faq.status,
    });

    setShowForm(true);
  }

  async function saveFAQ(e) {
    e.preventDefault();

    if (!form.question.trim() || !form.answer.trim()) {
      alert("Question and answer are required.");
      return;
    }

    try {
      setSaving(true);

      const url = editing
        ? `${API}/admin/faq/${editing.id}`
        : `${API}/admin/faq`;

      const method = editing ? "PUT" : "POST";

      const res = await apiFetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      setShowForm(false);
      setEditing(null);

      await loadFAQs();
    } catch (err) {
      console.error(err);

      alert(
        "FAQ could not be saved. Make sure the backend endpoint is available."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteFAQ(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this FAQ?"
    );

    if (!confirmed) return;

    try {
      const res = await apiFetch(
        `${API}/admin/faq/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      await loadFAQs();

      setSelected(null);
    } catch (err) {
      console.error(err);

      alert(
        "FAQ could not be deleted. Make sure the DELETE endpoint exists."
      );
    }
  }

  return (
    <AdminLayout title="FAQ">

      <div className="page">

        {/* Header */}
        <div className="page-header">

          <div>
            <p className="eyebrow">
              KNOWLEDGE MANAGEMENT
            </p>

            <h1>FAQ</h1>

            <p className="subtitle">
              Manage frequently asked questions for candidates,
              employees and HR support.
            </p>
          </div>

          <div className="header-actions">

            <button
              className="refresh-btn"
              onClick={loadFAQs}
            >
              ↻ Refresh
            </button>

            <button
              className="primary-btn"
              onClick={openCreate}
            >
              + Add FAQ
            </button>

          </div>

        </div>

        {/* Error */}
        {error && (
          <div className="notice">

            <div className="notice-title">
              FAQ API
            </div>

            <div>{error}</div>

          </div>
        )}

        {/* Stats */}
        <div className="stats-grid">

          <div className="stat-card">

            <div className="stat-label">
              TOTAL FAQS
            </div>

            <div className="stat-value">
              {stats.total}
            </div>

            <div className="stat-description">
              Knowledge records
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
              Currently visible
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
              Disabled records
            </div>

          </div>

          <div className="stat-card">

            <div className="stat-label">
              CATEGORIES
            </div>

            <div className="stat-value">
              {stats.categories}
            </div>

            <div className="stat-description">
              FAQ classifications
            </div>

          </div>

        </div>

        {/* Controls */}
        <div className="controls">

          <div className="search-box">

            <span>⌕</span>

            <input
              type="text"
              placeholder="Search questions, answers or categories..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value)
            }
          >

            <option value="all">
              All Categories
            </option>

            {categories.map((category) => (
              <option
                key={category}
                value={category}
              >
                {category}
              </option>
            ))}

          </select>

        </div>

        {/* FAQ Directory */}
        <div className="table-card">

          <div className="table-heading">

            <div>
              <h2>FAQ Directory</h2>

              <p>
                Centralized answers for common recruitment and
                employee support questions.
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
                Loading FAQs
              </h3>

              <p>
                Fetching knowledge records from the HireMind AI
                backend.
              </p>

            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">

              <div className="empty-icon">
                FAQ
              </div>

              <h3>
                No FAQs found
              </h3>

              <p>
                Add frequently asked questions to provide
                centralized HR and recruitment support.
              </p>

              <button
                className="empty-action"
                onClick={openCreate}
              >
                + Add First FAQ
              </button>

            </div>
          ) : (
            <div className="faq-list">

              {filtered.map((faq, index) => (

                <div
                  className="faq-row"
                  key={faq.id || index}
                >

                  <div className="faq-number">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div className="faq-content">

                    <div className="faq-question">
                      {faq.question}
                    </div>

                    <div className="faq-answer">
                      {faq.answer}
                    </div>

                    <div className="faq-meta">

                      <span className="category-badge">
                        {faq.category}
                      </span>

                      <span
                        className={`status ${
                          String(
                            faq.status
                          ).toLowerCase() ===
                          "active"
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {faq.status}
                      </span>

                    </div>

                  </div>

                  <div className="faq-actions">

                    <button
                      className="view-btn"
                      onClick={() =>
                        setSelected(faq)
                      }
                    >
                      View
                    </button>

                    <button
                      className="edit-btn"
                      onClick={() =>
                        openEdit(faq)
                      }
                    >
                      Edit
                    </button>

                  </div>

                </div>

              ))}

            </div>
          )}

        </div>

        {/* Support Information */}
        <div className="support-section">

          <div className="support-heading">

            <div>
              <p className="eyebrow">
                HIREMIND KNOWLEDGE BASE
              </p>

              <h2>
                One source for common questions
              </h2>

              <p>
                FAQs can help candidates and employees quickly
                find information without depending on manual
                HR assistance for every routine question.
              </p>
            </div>

          </div>

          <div className="support-grid">

            <div className="support-card">

              <span>01</span>

              <h3>
                Recruitment
              </h3>

              <p>
                Application process, resume submission,
                interviews and recruitment-related questions.
              </p>

            </div>

            <div className="support-card">

              <span>02</span>

              <h3>
                Employee Support
              </h3>

              <p>
                HR policies, leave information and common
                workplace-related questions.
              </p>

            </div>

            <div className="support-card">

              <span>03</span>

              <h3>
                System Help
              </h3>

              <p>
                Basic guidance for using HireMind AI features
                and accessing system services.
              </p>

            </div>

          </div>

        </div>

      </div>

      {/* View Modal */}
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
                  FAQ DETAILS
                </p>

                <h2>
                  Question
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

            <div className="modal-content">

              <div className="modal-category">
                {selected.category}
              </div>

              <h3>
                {selected.question}
              </h3>

              <div className="answer-box">
                {selected.answer}
              </div>

              <div className="modal-status">

                <span>
                  Status
                </span>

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

            <div className="modal-footer">

              <button
                className="delete-btn"
                onClick={() =>
                  deleteFAQ(selected.id)
                }
              >
                Delete
              </button>

              <div className="footer-right">

                <button
                  className="secondary-btn"
                  onClick={() =>
                    setSelected(null)
                  }
                >
                  Close
                </button>

                <button
                  className="primary-btn"
                  onClick={() => {
                    setSelected(null);
                    openEdit(selected);
                  }}
                >
                  Edit FAQ
                </button>

              </div>

            </div>

          </div>

        </div>
      )}

      {/* Create / Edit Modal */}
      {showForm && (
        <div
          className="modal-overlay"
          onClick={() =>
            setShowForm(false)
          }
        >

          <div
            className="form-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="modal-header">

              <div>

                <p className="eyebrow">
                  {editing
                    ? "UPDATE KNOWLEDGE"
                    : "NEW KNOWLEDGE"}
                </p>

                <h2>
                  {editing
                    ? "Edit FAQ"
                    : "Add FAQ"}
                </h2>

              </div>

              <button
                className="close-btn"
                onClick={() =>
                  setShowForm(false)
                }
              >
                ×
              </button>

            </div>

            <form
              onSubmit={saveFAQ}
              className="form"
            >

              <label>
                Question

                <input
                  type="text"
                  value={form.question}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      question:
                        e.target.value,
                    })
                  }
                  placeholder="Enter frequently asked question"
                />

              </label>

              <label>
                Answer

                <textarea
                  rows="6"
                  value={form.answer}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      answer:
                        e.target.value,
                    })
                  }
                  placeholder="Enter the answer"
                />

              </label>

              <div className="form-grid">

                <label>
                  Category

                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category:
                          e.target.value,
                      })
                    }
                    placeholder="e.g. Recruitment"
                  />

                </label>

                <label>
                  Status

                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status:
                          e.target.value,
                      })
                    }
                  >

                    <option value="active">
                      Active
                    </option>

                    <option value="inactive">
                      Inactive
                    </option>

                  </select>

                </label>

              </div>

              <div className="form-footer">

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() =>
                    setShowForm(false)
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editing
                    ? "Update FAQ"
                    : "Create FAQ"}
                </button>

              </div>

            </form>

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

        .header-actions {
          display: flex;
          gap: 9px;
        }

        .refresh-btn,
        .primary-btn,
        .secondary-btn {
          border-radius: 7px;
          padding: 10px 15px;
          font-size: 12px;
          cursor: pointer;
        }

        .refresh-btn {
          border: 1px solid #d9dad8;
          background: white;
        }

        .refresh-btn:hover {
          background: #f0f1ef;
        }

        .primary-btn {
          border: 1px solid #202327;
          background: #202327;
          color: white;
        }

        .primary-btn:hover {
          background: #33363a;
        }

        .primary-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .secondary-btn {
          border: 1px solid #d7d8d5;
          background: white;
          color: #333;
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
          max-width: 560px;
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

        .faq-list {
          width: 100%;
        }

        .faq-row {
          display: grid;
          grid-template-columns: 50px 1fr auto;
          gap: 15px;
          align-items: start;
          padding: 22px;
          border-bottom: 1px solid #eeeeeb;
        }

        .faq-row:last-child {
          border-bottom: 0;
        }

        .faq-row:hover {
          background: #fcfcfa;
        }

        .faq-number {
          font-family: Georgia, "Times New Roman", serif;
          color: #999;
          font-size: 14px;
          padding-top: 2px;
        }

        .faq-question {
          font-size: 14px;
          font-weight: 650;
          margin-bottom: 7px;
        }

        .faq-answer {
          color: #777;
          font-size: 12px;
          line-height: 1.65;
          max-width: 800px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .faq-meta {
          display: flex;
          gap: 8px;
          margin-top: 11px;
        }

        .category-badge {
          background: #f0f0ee;
          color: #555;
          padding: 5px 8px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 600;
        }

        .status {
          display: inline-flex;
          align-items: center;
          padding: 5px 8px;
          border-radius: 4px;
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

        .faq-actions {
          display: flex;
          gap: 7px;
        }

        .view-btn,
        .edit-btn {
          background: white;
          border: 1px solid #d9dad8;
          border-radius: 5px;
          padding: 7px 11px;
          font-size: 11px;
          cursor: pointer;
        }

        .view-btn:hover,
        .edit-btn:hover {
          background: #202327;
          color: white;
          border-color: #202327;
        }

        .edit-btn {
          color: #555;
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
          margin: 7px auto 18px;
          color: #888;
          font-size: 12px;
          max-width: 430px;
          line-height: 1.6;
        }

        .empty-action {
          background: #202327;
          color: white;
          border: 0;
          border-radius: 6px;
          padding: 10px 15px;
          font-size: 12px;
          cursor: pointer;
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

        .support-heading {
          max-width: 680px;
        }

        .support-heading h2 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 25px;
          font-weight: 500;
        }

        .support-heading p:last-child {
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

        .support-card span {
          color: #999;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 13px;
        }

        .support-card h3 {
          margin: 15px 0 7px;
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

        .modal,
        .form-modal {
          width: 100%;
          max-width: 650px;
          max-height: 90vh;
          overflow-y: auto;
          background: #fff;
          border-radius: 10px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18);
        }

        .form-modal {
          max-width: 620px;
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

        .modal-content {
          padding: 25px;
        }

        .modal-category {
          display: inline-flex;
          background: #f0f0ee;
          color: #555;
          padding: 6px 9px;
          border-radius: 5px;
          font-size: 10px;
          font-weight: 700;
          margin-bottom: 15px;
        }

        .modal-content h3 {
          margin: 0 0 18px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 21px;
          font-weight: 500;
          line-height: 1.4;
        }

        .answer-box {
          background: #fafaf8;
          border: 1px solid #e5e5e2;
          border-radius: 7px;
          padding: 17px;
          color: #666;
          font-size: 13px;
          line-height: 1.7;
        }

        .modal-status {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 18px;
          padding-top: 18px;
          border-top: 1px solid #e6e6e3;
          font-size: 12px;
          color: #777;
        }

        .modal-footer {
          padding: 20px 24px;
          border-top: 1px solid #e7e7e4;
          display: flex;
          justify-content: space-between;
        }

        .footer-right {
          display: flex;
          gap: 8px;
        }

        .delete-btn {
          border: 1px solid #e0cfc9;
          background: #fff8f6;
          color: #77463e;
          border-radius: 6px;
          padding: 9px 14px;
          font-size: 12px;
          cursor: pointer;
        }

        .form {
          padding: 24px;
        }

        .form label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: #555;
          margin-bottom: 17px;
        }

        .form input,
        .form textarea,
        .form select {
          display: block;
          width: 100%;
          margin-top: 7px;
          box-sizing: border-box;
          border: 1px solid #dcdedb;
          border-radius: 6px;
          background: #fff;
          padding: 11px 12px;
          font-family: inherit;
          font-size: 13px;
          outline: none;
        }

        .form textarea {
          resize: vertical;
          line-height: 1.5;
        }

        .form input:focus,
        .form textarea:focus,
        .form select:focus {
          border-color: #777;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .form-footer {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          padding-top: 7px;
        }

        @media (max-width: 900px) {

          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .support-grid {
            grid-template-columns: 1fr;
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

          .faq-row {
            grid-template-columns: 30px 1fr;
          }

          .faq-actions {
            grid-column: 2;
          }

          .form-grid {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .modal-footer {
            flex-direction: column;
            gap: 10px;
          }

          .footer-right {
            justify-content: flex-end;
          }

        }

      `}</style>

    </AdminLayout>
  );
}