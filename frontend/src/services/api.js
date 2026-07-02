const API_BASE =
  import.meta.env.VITE_API_BASE_URL?.trim() || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.error || "Request failed";
    throw new Error(message);
  }

  return data;
}

export const api = {
  getSubjects: () => request("/subjects"),
  getStudents: () => request("/students"),
  addStudent: (payload) =>
    request("/createstudent", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getMarksByStudent: (studentId) => request(`/marks/${studentId}`),
  upsertMark: (payload) =>
    request("/marks", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
