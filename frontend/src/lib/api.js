const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000/api";

function headers() {
  const h = { "Content-Type": "application/json" };
  const token = localStorage.getItem("token");
  if (token) h["Authorization"] = `Bearer ${token}`;
  return h;
}

async function handleError(res) {
  let message = "An error occurred";
  try {
    const text = await res.text();
    if (text) {
      try {
        const json = JSON.parse(text);
        message = json.message || json.error || text;
      } catch {
        message = text;
      }
    }
  } catch {
    message = `Server error (${res.status})`;
  }

  if (res.status === 401) {
    message = "Invalid username or password";
  } else if (res.status === 409) {
    message = "Username already taken";
  } else if (res.status === 400) {
    message = message || "Invalid request. Please check your input.";
  } else if (res.status === 404) {
    message = "Resource not found";
  } else if (res.status >= 500) {
    message = "Server error. Please try again later.";
  }

  const error = new Error(message);
  error.status = res.status;
  throw error;
}

export async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`, { headers: headers() });
  if (!res.ok) await handleError(res);
  return res.json();
}

export async function apiPost(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(body),
  });
  if (!res.ok) await handleError(res);
  return res.json();
}
