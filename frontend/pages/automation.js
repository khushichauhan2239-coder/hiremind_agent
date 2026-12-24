import React, { useState } from "react";
import AdminLayout from "../components/AdminLayout";

export default function Automation() {

  const [automations, setAutomations] = useState([
    {
      name: "Resume Screening",
      description: "Process newly uploaded candidate resumes.",
      enabled: true,
    },
    {
      name: "Candidate Matching",
      description: "Compare candidate skills with open jobs.",
      enabled: true,
    },
    {
      name: "Candidate Shortlisting",
      description: "Generate AI-assisted shortlist recommendations.",
      enabled: true,
    },
    {
      name: "Interview Notification",
      description: "Prepare interview notifications for candidates.",
      enabled: true,
    },
    {
      name: "AI Interview Evaluation",
      description: "Evaluate completed AI interview responses.",
      enabled: false,
    },
  ]);

  const toggleAutomation = (index) => {

    setAutomations((current) =>
      current.map((item, i) =>
        i === index
          ? {
              ...item,
              enabled: !item.enabled,
            }
          : item
      )
    );
  };

  return (
    <AdminLayout>

      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="mb-8">

          <p className="text-xs uppercase tracking-[0.16em] text-gray-400">
            AI & Automation
          </p>

          <h1 className="text-3xl font-semibold mt-2">
            Automation
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Configure automated recruitment workflows.
          </p>

        </div>

        {/* OVERVIEW */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">

          <div className="bg-white border border-black/[0.06] rounded-2xl p-6">
            <p className="text-xs text-gray-400">
              Total Automations
            </p>

            <p className="text-3xl font-semibold mt-3">
              {automations.length}
            </p>
          </div>

          <div className="bg-white border border-black/[0.06] rounded-2xl p-6">
            <p className="text-xs text-gray-400">
              Active
            </p>

            <p className="text-3xl font-semibold mt-3">
              {automations.filter((a) => a.enabled).length}
            </p>
          </div>

          <div className="bg-white border border-black/[0.06] rounded-2xl p-6">
            <p className="text-xs text-gray-400">
              Paused
            </p>

            <p className="text-3xl font-semibold mt-3">
              {automations.filter((a) => !a.enabled).length}
            </p>
          </div>

        </div>

        {/* AUTOMATIONS */}
        <div className="bg-white border border-black/[0.06] rounded-2xl">

          <div className="px-6 py-5 border-b border-black/[0.06]">

            <h2 className="font-medium">
              Recruitment Automations
            </h2>

            <p className="text-xs text-gray-400 mt-1">
              Enable or pause individual automation workflows.
            </p>

          </div>

          <div className="divide-y divide-black/[0.06]">

            {automations.map((automation, index) => (

              <div
                key={automation.name}
                className="px-6 py-5 flex items-center justify-between"
              >

                <div className="flex items-center gap-4">

                  <div className="w-10 h-10 rounded-xl bg-[#f1f2f0] flex items-center justify-center">
                    ↻
                  </div>

                  <div>

                    <h3 className="text-sm font-medium">
                      {automation.name}
                    </h3>

                    <p className="text-xs text-gray-500 mt-1">
                      {automation.description}
                    </p>

                  </div>

                </div>

                <button
                  onClick={() => toggleAutomation(index)}
                  className={`
                    relative
                    w-11
                    h-6
                    rounded-full
                    transition
                    ${
                      automation.enabled
                        ? "bg-[#111315]"
                        : "bg-gray-200"
                    }
                  `}
                >

                  <span
                    className={`
                      absolute
                      top-1
                      w-4
                      h-4
                      rounded-full
                      bg-white
                      transition
                      ${
                        automation.enabled
                          ? "left-6"
                          : "left-1"
                      }
                    `}
                  />

                </button>

              </div>

            ))}

          </div>

        </div>

        {/* WORKFLOW */}
        <div className="bg-white border border-black/[0.06] rounded-2xl mt-6 p-6">

          <h2 className="font-medium">
            Recruitment Automation Flow
          </h2>

          <div className="flex flex-wrap items-center gap-3 mt-6">

            {[
              "Resume Upload",
              "Resume Processing",
              "Skill Matching",
              "AI Scoring",
              "Shortlisting",
              "Notification",
              "Interview",
              "Evaluation",
            ].map((step, index) => (

              <React.Fragment key={step}>

                <div className="px-4 py-3 rounded-xl bg-[#f4f4f2] text-sm">
                  {step}
                </div>

                {index < 7 && (
                  <span className="text-gray-400">
                    →
                  </span>
                )}

              </React.Fragment>

            ))}

          </div>

        </div>

      </div>

    </AdminLayout>
  );
}