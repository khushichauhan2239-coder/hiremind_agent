import React, { useState } from "react";
import AdminLayout from "../components/AdminLayout";

export default function AIInterviews() {

  const [interviews] = useState([
    {
      candidate: "No interviews yet",
      job: "AI Interview System",
      score: "-",
      status: "Ready",
    },
  ]);

  return (
    <AdminLayout>

      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="mb-8">

          <p className="text-xs uppercase tracking-[0.16em] text-gray-400">
            AI & Automation
          </p>

          <h1 className="text-3xl font-semibold mt-2">
            AI Interviews
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Manage AI-assisted candidate interviews and evaluation.
          </p>

        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">

          <div className="bg-white border border-black/[0.06] rounded-2xl p-6">
            <p className="text-xs text-gray-400">
              Total Interviews
            </p>

            <p className="text-3xl font-semibold mt-3">
              0
            </p>
          </div>

          <div className="bg-white border border-black/[0.06] rounded-2xl p-6">
            <p className="text-xs text-gray-400">
              Completed
            </p>

            <p className="text-3xl font-semibold mt-3">
              0
            </p>
          </div>

          <div className="bg-white border border-black/[0.06] rounded-2xl p-6">
            <p className="text-xs text-gray-400">
              Average Score
            </p>

            <p className="text-3xl font-semibold mt-3">
              -
            </p>
          </div>

        </div>

        {/* AI INTERVIEW ENGINE */}
        <div className="bg-white border border-black/[0.06] rounded-2xl p-6 mb-6">

          <div className="flex items-start gap-4">

            <div className="w-11 h-11 rounded-xl bg-[#f1f2f0] flex items-center justify-center">
              ◈
            </div>

            <div>

              <h2 className="font-medium">
                AI Interview Engine
              </h2>

              <p className="text-sm text-gray-500 mt-1 max-w-2xl">
                The AI interview engine can ask role-related questions,
                process candidate responses and generate an
                AI-assisted evaluation for HR review.
              </p>

            </div>

          </div>

        </div>

        {/* INTERVIEW TABLE */}
        <div className="bg-white border border-black/[0.06] rounded-2xl overflow-hidden">

          <div className="px-6 py-5 border-b border-black/[0.06]">

            <h2 className="font-medium">
              Interview Records
            </h2>

            <p className="text-xs text-gray-400 mt-1">
              AI interview activity and evaluation results.
            </p>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full">

              <thead>

                <tr className="text-left text-[11px] uppercase tracking-wider text-gray-400 border-b border-black/[0.06]">

                  <th className="px-6 py-4">
                    Candidate
                  </th>

                  <th className="px-6 py-4">
                    Job
                  </th>

                  <th className="px-6 py-4">
                    Score
                  </th>

                  <th className="px-6 py-4">
                    Status
                  </th>

                </tr>

              </thead>

              <tbody>

                {interviews.map((item, index) => (

                  <tr
                    key={index}
                    className="border-b border-black/[0.04]"
                  >

                    <td className="px-6 py-5 text-sm">
                      {item.candidate}
                    </td>

                    <td className="px-6 py-5 text-sm text-gray-600">
                      {item.job}
                    </td>

                    <td className="px-6 py-5 text-sm">
                      {item.score}
                    </td>

                    <td className="px-6 py-5">

                      <span className="px-2.5 py-1 rounded-full text-[11px] bg-gray-100 text-gray-600">
                        {item.status}
                      </span>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>

      </div>

    </AdminLayout>
  );
}