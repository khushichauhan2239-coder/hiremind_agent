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

export default function Users() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    apiFetch("/auth/me").then(async (response) => {
      if (!response.ok) throw new Error("Sign in required");
      const { user: currentUser } = await response.json();
      if (currentUser.role !== "admin") return router.replace("/dashboard");
      setUser(currentUser);
      loadUsers();
    }).catch(() => router.replace("/login"));
  }, [router]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch(`${API_URL}/admin/users`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load users");
      }

      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Could not connect to server");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (item) => {
    const newStatus =
      item.status === "active" ? "inactive" : "active";

    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus} this user?`
    );

    if (!confirmed) return;

    try {
      const response = await apiFetch(
        `${API_URL}/admin/users/${item.id}/status?status=${newStatus}`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to update user status"
        );
      }

      setSelectedUser(null);
      await loadUsers();
    } catch (err) {
      alert(err.message || "Something went wrong");
    }
  };

  const filteredUsers = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return users.filter((item) => {
      const matchesSearch =
        !searchText ||
        item.email?.toLowerCase().includes(searchText) ||
        String(item.id).includes(searchText);

      const matchesRole =
        roleFilter === "all" || item.role === roleFilter;

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const handleLogout = async () => {
    await apiFetch("/logout", { method: "POST" }).catch(() => {});
    router.push("/login");
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatRole = (role) => {
    if (role === "admin") return "Admin";
    if (role === "candidate") return "Candidate";
    if (role === "hr") return "HR / Recruiter";
    if (role === "employee") return "Employee";

    return role || "-";
  };

  const totalUsers = users.length;

  const activeUsers = users.filter(
    (item) => item.status === "active"
  ).length;

  const inactiveUsers = users.filter(
    (item) => item.status === "inactive"
  ).length;

  const candidateUsers = users.filter(
    (item) => item.role === "candidate"
  ).length;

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

        {/* NAVIGATION */}

        <p className="px-3 mb-3 text-[10px] uppercase tracking-[0.18em] text-white/35">
          Workspace
        </p>

        <nav className="space-y-1">

          {navItems.map(([label, path]) => (

            <button
              key={path}
              onClick={() => router.push(path)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] transition ${
                label === "Users"
                  ? "bg-white text-[#111315] font-medium"
                  : "text-white/65 hover:bg-white/[0.07] hover:text-white"
              }`}
            >

              <span>{label}</span>

              {label === "Users" && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#111315]" />
              )}

            </button>

          ))}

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
            onClick={handleLogout}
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
              onClick={() => router.push("/dashboard")}
              className="font-semibold tracking-tight"
            >
              HireMind AI
            </button>

            <button
              onClick={handleLogout}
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
                onClick={() => router.push("/dashboard")}
                className="text-xs text-slate-400 hover:text-slate-700 transition mb-4"
              >
                ← Dashboard
              </button>

              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                Administration / Access
              </p>

              <h2 className="font-serif text-4xl md:text-5xl font-medium tracking-tight mt-2">
                Users
              </h2>

              <p className="text-[15px] leading-7 text-slate-500 mt-2 max-w-xl">
                Manage registered accounts, roles and platform access
                from one centralized workspace.
              </p>

            </div>


            <button
              onClick={loadUsers}
              className="self-start md:self-auto px-4 py-2.5 rounded-xl bg-[#111315] text-white text-sm hover:bg-black transition"
            >
              Refresh
            </button>

          </header>


          {/* =================================================
              STATISTICS
          ================================================== */}

          <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 mt-6">

            {[
              ["Total users", totalUsers],
              ["Active", activeUsers],
              ["Inactive", inactiveUsers],
              ["Candidates", candidateUsers],
            ].map(([label, value]) => (

              <div
                key={label}
                className="bg-white border border-slate-200 rounded-2xl px-5 py-5"
              >

                <p className="text-xs text-slate-400">
                  {label}
                </p>

                <p className="text-2xl font-semibold tracking-tight mt-2">
                  {value}
                </p>

              </div>

            ))}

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
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by email or user ID..."
                  className="w-full bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300 transition"
                />

              </div>


              {/* ROLE */}

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="xl:w-48 bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300"
              >

                <option value="all">
                  All roles
                </option>

                <option value="admin">
                  Admin
                </option>

                <option value="candidate">
                  Candidate
                </option>

                <option value="hr">
                  HR / Recruiter
                </option>

                <option value="employee">
                  Employee
                </option>

              </select>


              {/* STATUS */}

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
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
              USER TABLE
          ================================================== */}

          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden mt-4">

            <div className="px-5 sm:px-6 py-5 border-b border-slate-200 flex items-center justify-between">

              <div>

                <h3 className="font-serif text-2xl font-medium">
                  User directory
                </h3>

                <p className="text-xs text-slate-400 mt-1">
                  {filteredUsers.length} account
                  {filteredUsers.length === 1 ? "" : "s"} shown
                </p>

              </div>

            </div>


            {/* LOADING */}

            {loading ? (

              <div className="p-14 text-center text-sm text-slate-400">
                Loading users...
              </div>

            ) : filteredUsers.length === 0 ? (

              /* EMPTY */

              <div className="p-14 text-center">

                <div className="mx-auto h-12 w-12 rounded-2xl bg-[#f7f7f5] flex items-center justify-center text-slate-400">
                  —
                </div>

                <p className="text-sm font-medium mt-4">
                  No users found
                </p>

                <p className="text-xs text-slate-400 mt-1">
                  Try changing your search or filters.
                </p>

              </div>

            ) : (

              /* TABLE */

              <div className="overflow-x-auto">

                <table className="w-full min-w-[820px]">

                  <thead>

                    <tr className="border-b border-slate-100">

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        User
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Role
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Status
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Created
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Actions
                      </th>

                    </tr>

                  </thead>


                  <tbody>

                    {filteredUsers.map((item) => (

                      <tr
                        key={item.id}
                        className="border-b border-slate-100 last:border-0 hover:bg-[#fbfbfa] transition"
                      >

                        {/* USER */}

                        <td className="px-6 py-5">

                          <div className="flex items-center gap-3">

                            <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-sm font-semibold text-slate-600">

                              {item.email
                                ?.charAt(0)
                                .toUpperCase() || "U"}

                            </div>

                            <div>

                              <p className="text-sm font-medium text-slate-800">
                                {item.email}
                              </p>

                              <p className="text-xs text-slate-400 mt-0.5">
                                User #{item.id}
                              </p>

                            </div>

                          </div>

                        </td>


                        {/* ROLE */}

                        <td className="px-6 py-5">

                          <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1.5 rounded-lg">
                            {formatRole(item.role)}
                          </span>

                        </td>


                        {/* STATUS */}

                        <td className="px-6 py-5">

                          <span className="inline-flex items-center gap-2 text-xs font-medium">

                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                item.status === "active"
                                  ? "bg-emerald-500"
                                  : "bg-slate-400"
                              }`}
                            />

                            <span className="text-slate-600">
                              {item.status}
                            </span>

                          </span>

                        </td>


                        {/* CREATED */}

                        <td className="px-6 py-5 text-sm text-slate-500">
                          {formatDate(item.created_at)}
                        </td>


                        {/* ACTIONS */}

                        <td className="px-6 py-5">

                          <div className="flex items-center gap-4">

                            <button
                              onClick={() =>
                                setSelectedUser(item)
                              }
                              className="text-sm font-medium text-slate-800 hover:text-black"
                            >
                              View
                            </button>

                            <button
                              onClick={() =>
                                handleStatusChange(item)
                              }
                              className="text-sm text-slate-400 hover:text-slate-800"
                            >
                              {item.status === "active"
                                ? "Deactivate"
                                : "Activate"}
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        </div>

      </main>


      {/* =====================================================
          USER DETAILS MODAL
      ====================================================== */}

      {selectedUser && (

        <div
          className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] px-4 flex items-center justify-center"
          onClick={() => setSelectedUser(null)}
        >

          <div
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}

            <div className="px-6 py-6 border-b border-slate-200 flex items-start justify-between">

              <div>

                <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-slate-400">
                  Account
                </p>

                <h3 className="font-serif text-3xl font-medium mt-1">
                  User details
                </h3>

              </div>


              <button
                onClick={() => setSelectedUser(null)}
                className="h-9 w-9 rounded-xl hover:bg-slate-100 text-xl text-slate-400"
              >
                ×
              </button>

            </div>


            {/* MODAL BODY */}

            <div className="p-6">

              <div className="flex items-center gap-4 mb-6">

                <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center text-lg font-semibold">

                  {selectedUser.email
                    ?.charAt(0)
                    .toUpperCase() || "U"}

                </div>

                <div className="min-w-0">

                  <p className="font-medium truncate">
                    {selectedUser.email}
                  </p>

                  <p className="text-xs text-slate-400 mt-1">
                    User #{selectedUser.id}
                  </p>

                </div>

              </div>


              {/* DETAILS */}

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">

                <div className="flex items-center justify-between gap-5 px-5 py-4">

                  <span className="text-sm text-slate-400">
                    User ID
                  </span>

                  <span className="text-sm font-medium text-slate-700">
                    #{selectedUser.id}
                  </span>

                </div>


                <div className="flex items-center justify-between gap-5 px-5 py-4">

                  <span className="text-sm text-slate-400">
                    Email
                  </span>

                  <span className="text-sm font-medium text-slate-700 text-right break-all">
                    {selectedUser.email || "-"}
                  </span>

                </div>


                <div className="flex items-center justify-between gap-5 px-5 py-4">

                  <span className="text-sm text-slate-400">
                    Role
                  </span>

                  <span className="text-sm font-medium text-slate-700">
                    {formatRole(selectedUser.role)}
                  </span>

                </div>


                <div className="flex items-center justify-between gap-5 px-5 py-4">

                  <span className="text-sm text-slate-400">
                    Status
                  </span>

                  <span
                    className={`text-xs font-medium px-2.5 py-1.5 rounded-lg ${
                      selectedUser.status === "active"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {selectedUser.status}
                  </span>

                </div>


                <div className="flex items-center justify-between gap-5 px-5 py-4">

                  <span className="text-sm text-slate-400">
                    Created
                  </span>

                  <span className="text-sm font-medium text-slate-700">
                    {formatDate(selectedUser.created_at)}
                  </span>

                </div>

              </div>

            </div>


            {/* MODAL FOOTER */}

            <div className="px-6 py-4 bg-[#f7f7f5] border-t border-slate-200 flex justify-end gap-3">

              <button
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium hover:bg-slate-50"
              >
                Close
              </button>

              <button
                onClick={() =>
                  handleStatusChange(selectedUser)
                }
                className="px-4 py-2.5 rounded-xl bg-[#111315] text-white text-sm font-medium hover:bg-black"
              >
                {selectedUser.status === "active"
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
