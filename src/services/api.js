const API_BASE = process.env.REACT_APP_API_URL || "";

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

export async function sendMessage(sessionId, message) {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, message }),
  });
  return handleResponse(res);
}

export async function fetchConversation(sessionId) {
  const res = await fetch(`${API_BASE}/api/conversations/${sessionId}`);
  return handleResponse(res);
}

export async function fetchSessions() {
  const res = await fetch(`${API_BASE}/api/sessions`);
  return handleResponse(res);
}

export async function deleteSession(sessionId) {
  const res = await fetch(`${API_BASE}/api/conversations/${sessionId}`, {
    method: "DELETE",
  });
  return handleResponse(res);
}
