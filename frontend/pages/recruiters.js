import { apiFetch } from "../lib/api";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

const API_URL = "http://localhost:8000";

const navItems = [
  ["Dashboard", "/dashboard"],
  ["Users", "/users"],
  ["Candidates", "/candidates"],
  ["Recruiters", "/recruiters"],
  ["Jobs", "/jobs"],
  ["Applications", "/applications"],
  ["Interviews", "/interviews"],
  ["AI Screening", "/ai-screening"],
  ["Employees", "/employees"],
  ["FAQ", "/faq"],
  ["Reports", "/reports"],
  ["Settings", "/settings"],
];

export default function Recruiters() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [recruiters, setRecruiters] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRecruiter, setSelectedRecruiter] = useState(null);

  useEffect(() => {
    apiFetch("/auth/me").then(async (response) => {
      if (!response.ok) throw new Error("Sign in required");
      const { user: currentUser } = await response.json();
      if (currentUser.role !== "admin") return router.replace("/dashboard");
      setUser(currentUser);
      loadRecruiters();
    }).catch(() => router.replace("/login"));
  }, [router]);

  const loadRecruiters = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch(
        `${API_URL}/admin/recruiters`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to load recruiters"
        );
      }

      setRecruiters(
        Array.isArray(data) ? data : []
      );
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to server"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (recruiter) => {
    const newStatus =
      recruiter.status === "active"
        ? "inactive"
        : "active";

    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus} this recruiter?`
    );

    if (!confirmed) return;

    try {
      const response = await apiFetch(
        `${API_URL}/admin/recruiters/${recruiter.id}/status?status=${newStatus}`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            "Unable to update recruiter status"
        );
      }

      setSelectedRecruiter(null);

      await loadRecruiters();
    } catch (err) {
      alert(
        err.message ||
          "Something went wrong"
      );
    }
  };

  const filteredRecruiters = useMemo(() => {
    const searchText =
      search.toLowerCase().trim();

    return recruiters.filter((recruiter) => {
      const matchesSearch =
        !searchText ||
        String(recruiter.id).includes(
          searchText
        ) ||
        (recruiter.name || "")
          .toLowerCase()
          .includes(searchText) ||
        (recruiter.email || "")
          .toLowerCase()
          .includes(searchText) ||
        (recruiter.company_name || "")
          .toLowerCase()
          .includes(searchText) ||
        (recruiter.designation || "")
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "all" ||
        recruiter.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });
  }, [
    recruiters,
    search,
    statusFilter,
  ]);

  const totalRecruiters =
    recruiters.length;

  const activeRecruiters =
    recruiters.filter(
      (recruiter) =>
        recruiter.status === "active"
    ).length;

  const inactiveRecruiters =
    recruiters.filter(
      (recruiter) =>
        recruiter.status === "inactive"
    ).length;

  const totalJobsPosted =
    recruiters.reduce(
      (total, recruiter) =>
        total +
        Number(
          recruiter.jobs_posted || 0
        ),
      0
    );

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const formatValue = (value) => {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return "Not provided";
    }

    return value;
  };

  const logout = async () => {
    await apiFetch("/logout", { method: "POST" }).catch(() => {});
    router.push("/login");
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-slate-900 flex">

      {/* =====================================================
          SIDEBAR
      ====================================================== */}

      <aside className="hidden lg:flex w-[260px] shrink-0 bg-[#111315] text-white min-h-screen px-5 py-6 flex-col sticky top-0 h-screen">

        {/* LOGO */}

        <div className="px-3 mb-9">

          <div className="flex items-center gap-3">

            <div className="h-9 w-9 rounded-xl bg-white text-[#111315] flex items-center justify-center font-bold">
              H
            </div>

            <div>

              <h1 className="text-[17px] font-semibold tracking-tight">
                HireMind AI
              </h1>

              <p className="text-[11px] text-white/45 mt-0.5">
                Administration
              </p>

            </div>

          </div>

        </div>


        {/* WORKSPACE */}

        <p className="px-3 mb-3 text-[10px] uppercase tracking-[0.18em] text-white/35">
          Workspace
        </p>


        {/* NAVIGATION */}

        <nav className="space-y-1">

          {navItems.map(
            ([label, path]) => (

              <button
                key={path}
                onClick={() =>
                  router.push(path)
                }
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] transition ${
                  label === "Recruiters"
                    ? "bg-[#eef5ff] text-blue-600 font-medium"
                    : "text-white/65 hover:bg-white/[0.07] hover:text-white"
                }`}
              >

                <span>
                  {label}
                </span>

                {label ===
                  "Recruiters" && (
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                )}

              </button>

            )
          )}

        </nav>


        {/* LOGOUT */}

        <div className="mt-auto pt-5 border-t border-white/10">

          <div className="px-3 mb-3">

            <p className="text-xs text-white/40">
              Signed in as
            </p>

            <p className="text-sm text-white/80 truncate mt-1">
              {user.email}
            </p>

          </div>

          <button
            onClick={logout}
            className="w-full text-left px-3.5 py-2.5 rounded-xl text-[13px] text-white/55 hover:bg-white/[0.07] hover:text-white transition"
          >
            Log out
          </button>

        </div>

      </aside>


      {/* =====================================================
          MAIN CONTENT
      ====================================================== */}

      <main className="flex-1 min-w-0">

        <div className="max-w-[1500px] mx-auto px-5 sm:px-8 lg:px-10 py-6 lg:py-9">

          {/* MOBILE HEADER */}

          <div className="lg:hidden flex items-center justify-between mb-7">

            <button
              onClick={() =>
                router.push(
                  "/dashboard"
                )
              }
              className="font-semibold tracking-tight"
            >
              HireMind AI
            </button>

            <button
              onClick={logout}
              className="text-sm text-slate-500"
            >
              Logout
            </button>

          </div>


          {/* =================================================
              PAGE HEADER
          ================================================== */}

          <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 pb-7 border-b border-slate-200">

            <div>

              <button
                onClick={() =>
                  router.push(
                    "/dashboard"
                  )
                }
                className="text-xs text-slate-400 hover:text-slate-700 transition mb-4"
              >
                ← Dashboard
              </button>

              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                Administration / Talent
              </p>

              <h2 className="font-serif text-4xl md:text-5xl font-medium tracking-tight mt-2">
                Recruiters
              </h2>

              <p className="text-[15px] leading-7 text-slate-500 mt-2 max-w-xl">
                Manage recruiter accounts,
                organizations and job posting
                activity from one centralized
                workspace.
              </p>

            </div>


            <button
              onClick={loadRecruiters}
              className="self-start md:self-auto px-4 py-2.5 rounded-xl bg-[#111315] text-white text-sm hover:bg-black transition"
            >
              Refresh
            </button>

          </header>


          {/* =================================================
              STATISTICS
          ================================================== */}

          <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 mt-6">

            {/* TOTAL */}

            <div className="bg-white border border-slate-200 rounded-2xl px-5 py-5">

              <p className="text-xs text-slate-400">
                Total recruiters
              </p>

              <p className="text-2xl font-semibold tracking-tight mt-2">
                {totalRecruiters}
              </p>

            </div>


            {/* ACTIVE */}

            <div className="bg-white border border-slate-200 rounded-2xl px-5 py-5">

              <p className="text-xs text-slate-400">
                Active
              </p>

              <p className="text-2xl font-semibold tracking-tight mt-2">
                {activeRecruiters}
              </p>

            </div>


            {/* INACTIVE */}

            <div className="bg-white border border-slate-200 rounded-2xl px-5 py-5">

              <p className="text-xs text-slate-400">
                Inactive
              </p>

              <p className="text-2xl font-semibold tracking-tight mt-2">
                {inactiveRecruiters}
              </p>

            </div>


            {/* JOBS */}

            <div className="bg-white border border-slate-200 rounded-2xl px-5 py-5">

              <p className="text-xs text-slate-400">
                Jobs posted
              </p>

              <p className="text-2xl font-semibold tracking-tight mt-2">
                {totalJobsPosted}
              </p>

            </div>

          </section>


          {/* =================================================
              FILTER TOOLBAR
          ================================================== */}

          <section className="bg-white border border-slate-200 rounded-2xl p-4 mt-4">

            <div className="flex flex-col xl:flex-row gap-3">

              {/* SEARCH */}

              <div className="flex-1">

                <input
                  type="text"
                  value={search}
                  onChange={(e) =>
                    setSearch(
                      e.target.value
                    )
                  }
                  placeholder="Search by name, email, company or recruiter ID..."
                  className="w-full bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300 transition"
                />

              </div>


              {/* STATUS */}

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value
                  )
                }
                className="xl:w-48 bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300"
              >

                <option value="all">
                  All status
                </option>

                <option value="active">
                  Active
                </option>

                <option value="inactive">
                  Inactive
                </option>

              </select>

            </div>

          </section>


          {/* =================================================
              ERROR
          ================================================== */}

          {error && (

            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              {error}
            </div>

          )}


          {/* =================================================
              RECRUITER DIRECTORY
          ================================================== */}

          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden mt-4">

            <div className="px-5 sm:px-6 py-5 border-b border-slate-200">

              <h3 className="font-serif text-2xl font-medium">
                Recruiter directory
              </h3>

              <p className="text-xs text-slate-400 mt-1">
                {filteredRecruiters.length} recruiter
                {filteredRecruiters.length ===
                1
                  ? ""
                  : "s"} shown
              </p>

            </div>


            {/* LOADING */}

            {loading ? (

              <div className="p-14 text-center text-sm text-slate-400">
                Loading recruiters...
              </div>

            ) : filteredRecruiters.length ===
              0 ? (

              /* EMPTY STATE */

              <div className="p-14 text-center">

                <div className="mx-auto h-12 w-12 rounded-2xl bg-[#f7f7f5] flex items-center justify-center text-slate-400">
                  —
                </div>

                <p className="text-sm font-medium mt-4">
                  No recruiters found
                </p>

                <p className="text-xs text-slate-400 mt-1">
                  Recruiter accounts will appear
                  here once they register.
                </p>

              </div>

            ) : (

              /* TABLE */

              <div className="overflow-x-auto">

                <table className="w-full min-w-[1100px]">

                  <thead>

                    <tr className="border-b border-slate-100">

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Recruiter
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Company
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Contact
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Jobs posted
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Status
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Created
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Action
                      </th>

                    </tr>

                  </thead>


                  <tbody>

                    {filteredRecruiters.map(
                      (recruiter) => (

                        <tr
                          key={
                            recruiter.id
                          }
                          className="border-b border-slate-100 last:border-0 hover:bg-[#fbfbfa] transition"
                        >

                          {/* RECRUITER */}

                          <td className="px-6 py-5">

                            <div className="flex items-center gap-3">

                              <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-sm font-semibold text-slate-600">

                                {(
                                  recruiter.name ||
                                  "R"
                                )
                                  .charAt(
                                    0
                                  )
                                  .toUpperCase()}

                              </div>


                              <div>

                                <p className="text-sm font-medium text-slate-800">

                                  {recruiter.name ||
                                    "Unnamed"}

                                </p>

                                <p className="text-xs text-slate-400 mt-0.5">

                                  {recruiter.email ||
                                    "No email"}

                                </p>

                                <p className="text-[11px] text-slate-400 mt-0.5">

                                  Recruiter #
                                  {
                                    recruiter.id
                                  }

                                </p>

                              </div>

                            </div>

                          </td>


                          {/* COMPANY */}

                          <td className="px-6 py-5">

                            <p className="text-sm font-medium text-slate-700">
                              {recruiter.company_name ||
                                "Not provided"}
                            </p>

                            <p className="text-xs text-slate-400 mt-1">
                              {recruiter.designation ||
                                "Designation not provided"}
                            </p>

                          </td>


                          {/* CONTACT */}

                          <td className="px-6 py-5 text-sm text-slate-500">

                            {recruiter.contact_no ||
                              "Not provided"}

                          </td>


                          {/* JOBS */}

                          <td className="px-6 py-5">

                            <span className="inline-flex items-center justify-center min-w-8 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">

                              {recruiter.jobs_posted ||
                                0}

                            </span>

                          </td>


                          {/* STATUS */}

                          <td className="px-6 py-5">

                            <span className="inline-flex items-center gap-2 text-xs font-medium">

                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  recruiter.status ===
                                  "active"
                                    ? "bg-emerald-500"
                                    : "bg-slate-400"
                                }`}
                              />

                              <span className="text-slate-600 capitalize">
                                {recruiter.status ||
                                  "unknown"}
                              </span>

                            </span>

                          </td>


                          {/* CREATED */}

                          <td className="px-6 py-5 text-sm text-slate-500">

                            {formatDate(
                              recruiter.created_at
                            )}

                          </td>


                          {/* ACTION */}

                          <td className="px-6 py-5">

                            <div className="flex items-center gap-4">

                              <button
                                onClick={() =>
                                  setSelectedRecruiter(
                                    recruiter
                                  )
                                }
                                className="text-sm font-medium text-slate-800 hover:text-black"
                              >
                                View
                              </button>

                              <button
                                onClick={() =>
                                  handleStatusChange(
                                    recruiter
                                  )
                                }
                                className="text-sm text-slate-400 hover:text-slate-800"
                              >
                                {recruiter.status ===
                                "active"
                                  ? "Deactivate"
                                  : "Activate"}
                              </button>

                            </div>

                          </td>

                        </tr>

                      )
                    )}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        </div>

      </main>


      {/* =====================================================
          RECRUITER DETAILS MODAL
      ====================================================== */}

      {selectedRecruiter && (

        <div
          className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] px-4 flex items-center justify-center"
          onClick={() =>
            setSelectedRecruiter(
              null
            )
          }
        >

          <div
            className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* MODAL HEADER */}

            <div className="px-6 py-6 border-b border-slate-200 flex items-start justify-between">

              <div>

                <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-slate-400">
                  Recruiter profile
                </p>

                <h3 className="font-serif text-3xl font-medium mt-1">
                  Recruiter details
                </h3>

              </div>


              <button
                onClick={() =>
                  setSelectedRecruiter(
                    null
                  )
                }
                className="h-9 w-9 rounded-xl hover:bg-slate-100 text-xl text-slate-400"
              >
                ×
              </button>

            </div>


            {/* MODAL BODY */}

            <div className="p-6 overflow-y-auto">

              {/* PROFILE HEADER */}

              <div className="flex items-center gap-4 mb-7">

                <div className="h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center text-xl font-semibold text-slate-600">

                  {(
                    selectedRecruiter.name ||
                    "R"
                  )
                    .charAt(0)
                    .toUpperCase()}

                </div>


                <div className="min-w-0">

                  <h4 className="text-xl font-medium truncate">

                    {selectedRecruiter.name ||
                      "Unnamed"}

                  </h4>

                  <p className="text-sm text-slate-500 truncate mt-1">

                    {selectedRecruiter.email ||
                      "No email"}

                  </p>

                  <p className="text-xs text-slate-400 mt-1">

                    Recruiter #
                    {
                      selectedRecruiter.id
                    }

                  </p>

                </div>

              </div>


              {/* DETAILS */}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    User ID
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {formatValue(
                      selectedRecruiter.user_id
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Status
                  </p>

                  <p className="text-sm font-medium mt-2 capitalize">
                    {formatValue(
                      selectedRecruiter.status
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Company
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {formatValue(
                      selectedRecruiter.company_name
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Designation
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {formatValue(
                      selectedRecruiter.designation
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Contact
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {formatValue(
                      selectedRecruiter.contact_no
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Jobs posted
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {selectedRecruiter.jobs_posted ||
                      0}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4 md:col-span-2">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Registered
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {formatDate(
                      selectedRecruiter.created_at
                    )}
                  </p>

                </div>

              </div>

            </div>


            {/* MODAL FOOTER */}

            <div className="px-6 py-4 bg-[#f7f7f5] border-t border-slate-200 flex justify-end gap-3">

              <button
                onClick={() =>
                  setSelectedRecruiter(
                    null
                  )
                }
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium hover:bg-slate-50"
              >
                Close
              </button>


              <button
                onClick={() =>
                  handleStatusChange(
                    selectedRecruiter
                  )
                }
                className="px-4 py-2.5 rounded-xl bg-[#111315] text-white text-sm font-medium hover:bg-black"
              >
                {selectedRecruiter.status ===
                "active"
                  ? "Deactivate"
                  : "Activate"}
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}
