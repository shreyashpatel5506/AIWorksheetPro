import { useState } from "react";
import StudentsPage from "./pages/StudentsPage";
import ReportPage from "./pages/ReportPage";

const tabs = [
  { key: "students", label: "Students" },
  { key: "report", label: "Report Generator" },
];

function App() {
  const [activeTab, setActiveTab] = useState("students");

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Student Score Card
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Add/get students, enter marks for fixed subjects, and generate full
            report cards.
          </p>

          <nav className="mt-4 flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  activeTab === tab.key
                    ? "bg-indigo-600 text-white shadow"
                    : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </header>

        {activeTab === "students" && <StudentsPage />}
        {activeTab === "report" && <ReportPage />}
      </div>
    </div>
  );
}

export default App;
