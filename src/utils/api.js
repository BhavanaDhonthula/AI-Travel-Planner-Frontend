const API_URL =
  import.meta.env.NEXT_PUBLIC_API_URL ||
  "https://ai-travel-planner-backend-szft.onrender.com";

function getToken() {
  return localStorage.getItem("token");
}

async function request(path, options = {}) {
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  let data = null;
  try {
    data = await res.json();
  } catch {
    // no body
  }

  if (!res.ok) {
    throw new Error(
      data?.message || `Request failed with status ${res.status}`,
    );
  }

  return data;
}

export const api = {
  // Auth
  register: (name, email, password) =>
    request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),
  login: (email, password) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  getMe: () => request("/api/auth/me"),

  // Trips
  getTrips: () => request("/api/trips"),
  getTrip: (id) => request(`/api/trips/${id}`),
  generateTrip: (payload) =>
    request("/api/trips/generate", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateTrip: (id, updates) =>
    request(`/api/trips/${id}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    }),
  deleteTrip: (id) => request(`/api/trips/${id}`, { method: "DELETE" }),
  regenerateDay: (id, dayNumber, feedback) =>
    request(`/api/trips/${id}/regenerate-day`, {
      method: "POST",
      body: JSON.stringify({ dayNumber, feedback }),
    }),
};

export { getToken };
