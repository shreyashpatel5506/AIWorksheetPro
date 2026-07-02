import { useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

const PASSING_MARKS = 35;

const getGrade = (percentage) => {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C";
  if (percentage >= 40) return "D";
  return "F";
};

export default function ReportPage() {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [marksForm, setMarksForm] = useState({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [reportCard, setReportCard] = useState(null);

  const selectedStudent = useMemo(
    () =>
      students.find(
        (student) => Number(student.id) === Number(selectedStudentId),
      ),
    [students, selectedStudentId],
  );

  const buildReport = (student, marksList, subjectList) => {
    const completeMarks = subjectList.map((subject) => {
      const item = marksList.find(
        (mark) => String(mark.subject) === String(subject.subject),
      );
      return {
        subject: subject.subject,
        score: Number(item?.score ?? 0),
      };
    });

    const total = completeMarks.reduce(
      (sum, item) => sum + Number(item.score),
      0,
    );
    const maxTotal = completeMarks.length * 100;
    const percentage = maxTotal ? (total / maxTotal) * 100 : 0;
    const pass = completeMarks.every(
      (item) => Number(item.score) >= PASSING_MARKS,
    );

    return {
      student,
      marks: completeMarks,
      total,
      maxTotal,
      percentage,
      grade: pass ? getGrade(percentage) : "F",
      status: pass ? "PASS" : "FAIL",
    };
  };

  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError("");
      const [studentData, subjectData] = await Promise.all([
        api.getStudents(),
        api.getSubjects(),
      ]);

      setStudents(studentData);
      setSubjects(subjectData);

      setMarksForm(
        subjectData.reduce((acc, subject) => {
          acc[subject.id] = "";
          return acc;
        }, {}),
      );
    } catch (initialError) {
      setError(initialError.message || "Unable to load report page data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const handleSelectStudent = async (studentId) => {
    setSelectedStudentId(studentId);
    setReportCard(null);
    setError("");

    if (!studentId) {
      setMarksForm(
        subjects.reduce((acc, subject) => {
          acc[subject.id] = "";
          return acc;
        }, {}),
      );
      return;
    }

    try {
      const marks = await api.getMarksByStudent(Number(studentId));
      const nextForm = subjects.reduce((acc, subject) => {
        const existing = marks.find(
          (mark) => String(mark.subject) === String(subject.subject),
        );
        acc[subject.id] = existing ? String(existing.score) : "";
        return acc;
      }, {});
      setMarksForm(nextForm);
      const student = students.find(
        (item) => Number(item.id) === Number(studentId),
      );
      if (student) {
        setReportCard(buildReport(student, marks, subjects));
      }
    } catch (marksError) {
      setError(marksError.message || "Unable to load marks");
    }
  };

  const validate = () => {
    if (!selectedStudentId) {
      return "Please select a student first";
    }

    for (const subject of subjects) {
      const value = marksForm[subject.id];
      const score = Number(value);
      if (!Number.isInteger(score) || score < 0 || score > 100) {
        return `Enter valid marks (0-100) for ${subject.subject}`;
      }
    }

    return "";
  };

  const handleGenerateReport = async (event) => {
    event.preventDefault();
    setError("");

    const validation = validate();
    if (validation) {
      setError(validation);
      return;
    }

    try {
      setSaving(true);
      await Promise.all(
        subjects.map((subject) =>
          api.upsertMark({
            student_id: Number(selectedStudentId),
            subject_id: Number(subject.id),
            score: Number(marksForm[subject.id]),
          }),
        ),
      );

      const latestMarks = await api.getMarksByStudent(
        Number(selectedStudentId),
      );
      if (selectedStudent) {
        setReportCard(buildReport(selectedStudent, latestMarks, subjects));
      }
    } catch (saveError) {
      setError(saveError.message || "Unable to save marks");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr,1fr]">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          Generate Report Card
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Select student, enter marks for all subjects, then generate final
          report.
        </p>

        {loading ? (
          <p className="mt-4 text-sm text-blue-700">
            Loading students and subjects...
          </p>
        ) : (
          <form onSubmit={handleGenerateReport} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Student
              </label>
              <select
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                value={selectedStudentId}
                onChange={(event) => handleSelectStudent(event.target.value)}
              >
                <option value="">Select student</option>
                {students
                  .slice()
                  .sort((a, b) => Number(a.roll_no) - Number(b.roll_no))
                  .map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} (Roll: {student.roll_no}, Class:{" "}
                      {student.standard})
                    </option>
                  ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {subjects.map((subject) => (
                <div key={subject.id}>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    {subject.subject}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    value={marksForm[subject.id] ?? ""}
                    onChange={(event) =>
                      setMarksForm((prev) => ({
                        ...prev,
                        [subject.id]: event.target.value,
                      }))
                    }
                    placeholder="0 - 100"
                  />
                </div>
              ))}
            </div>

            {error && (
              <p className="text-sm font-medium text-red-600">{error}</p>
            )}

            <button
              type="submit"
              disabled={saving || loading}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {saving ? "Generating..." : "Generate Report Card"}
            </button>
          </form>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Report Card</h2>

        {!reportCard ? (
          <p className="mt-3 text-sm text-slate-500">
            No report generated yet. Select student, enter marks, and click
            generate.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            <div>
              <p className="text-base font-semibold text-slate-900">
                {reportCard.student.name}
              </p>
              <p className="text-sm text-slate-600">
                Roll: {reportCard.student.roll_no} • Class:{" "}
                {reportCard.student.standard}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full border border-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="border border-slate-200 px-3 py-2 text-left">
                      Subject
                    </th>
                    <th className="border border-slate-200 px-3 py-2 text-left">
                      Marks
                    </th>
                    <th className="border border-slate-200 px-3 py-2 text-left">
                      Remark
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {reportCard.marks.map((item) => (
                    <tr key={item.subject}>
                      <td className="border border-slate-200 px-3 py-2">
                        {item.subject}
                      </td>
                      <td className="border border-slate-200 px-3 py-2">
                        {item.score}
                      </td>
                      <td className="border border-slate-200 px-3 py-2">
                        {item.score >= PASSING_MARKS ? "Pass" : "Fail"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-2 rounded-lg bg-slate-50 p-3 text-sm sm:grid-cols-2">
              <p>
                <span className="font-semibold">Total:</span> {reportCard.total}
                /{reportCard.maxTotal}
              </p>
              <p>
                <span className="font-semibold">Percentage:</span>{" "}
                {reportCard.percentage.toFixed(2)}%
              </p>
              <p>
                <span className="font-semibold">Grade:</span> {reportCard.grade}
              </p>
              <p>
                <span className="font-semibold">Status:</span>{" "}
                <span
                  className={
                    reportCard.status === "PASS"
                      ? "font-semibold text-emerald-700"
                      : "font-semibold text-red-700"
                  }
                >
                  {reportCard.status}
                </span>
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
