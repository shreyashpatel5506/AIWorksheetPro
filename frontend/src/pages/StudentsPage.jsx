import { useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

const initialForm = {
  name: "",
  roll_no: "",
  standard: "",
};

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await api.getStudents();
      setStudents(data);
    } catch (fetchError) {
      setError(fetchError.message || "Unable to load students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const run = async () => {
      await fetchStudents();
    };

    run();
  }, []);

  const sortedStudents = useMemo(
    () => [...students].sort((a, b) => Number(a.roll_no) - Number(b.roll_no)),
    [students],
  );

  const validate = () => {
    if (form.name.trim().length < 2) {
      return "Name must be at least 2 characters";
    }

    const roll = Number(form.roll_no);
    if (!Number.isInteger(roll) || roll <= 0) {
      return "Roll number must be a positive integer";
    }

    if (!form.standard.trim()) {
      return "Class/Standard is required";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const validation = validate();
    if (validation) {
      setError(validation);
      return;
    }

    try {
      setSaving(true);
      await api.addStudent({
        name: form.name.trim(),
        roll_no: Number(form.roll_no),
        standard: form.standard.trim(),
      });
      setForm(initialForm);
      setSuccess("Student added successfully");
      await fetchStudents();
    } catch (saveError) {
      setError(saveError.message || "Unable to add student");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Add Student</h2>
        <p className="mt-1 text-sm text-slate-500">
          Create a new student record.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Student Name
            </label>
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              value={form.name}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, name: event.target.value }))
              }
              placeholder="Enter full name"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Roll Number
            </label>
            <input
              type="number"
              min="1"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              value={form.roll_no}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, roll_no: event.target.value }))
              }
              placeholder="e.g. 12"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Class / Standard
            </label>
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              value={form.standard}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, standard: event.target.value }))
              }
              placeholder="e.g. 10-A"
            />
          </div>

          {error && <p className="text-sm font-medium text-red-600">{error}</p>}
          {success && (
            <p className="text-sm font-medium text-emerald-600">{success}</p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {saving ? "Saving..." : "Add Student"}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Students List
          </h2>
          <button
            type="button"
            onClick={fetchStudents}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-blue-700">Loading students...</p>
        ) : sortedStudents.length === 0 ? (
          <p className="text-sm text-slate-500">No students found.</p>
        ) : (
          <div className="max-h-105 space-y-2 overflow-auto pr-1">
            {sortedStudents.map((student) => (
              <div
                key={student.id}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
              >
                <p className="text-sm font-semibold text-slate-900">
                  {student.name}
                </p>
                <p className="text-xs text-slate-600">
                  Roll: {student.roll_no} • Class: {student.standard}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
