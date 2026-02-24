import React, { useState, useEffect } from "react";
import { fetchSessions, deleteSession } from "../services/api";

function formatDate(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
}

export default function Sidebar({
  currentSessionId,
  onSessionSelect,
  onNewChat,
  refreshTrigger,
}) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);

  async function loadSessions() {
    setLoading(true);
    try {
      const data = await fetchSessions();
      setSessions(data.sessions || []);
    } catch (err) {
      console.error("Failed to load sessions:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSessions();
  }, [refreshTrigger]);

  async function handleDelete(e, sessionId) {
    e.stopPropagation();
    // if (!window.confirm("Delete this conversation?")) return;

    try {
      await deleteSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      if (sessionId === currentSessionId) {
        onNewChat();
      }
    } catch (err) {
      alert("Failed to delete session.");
    }
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2 className="sidebar-title">💬 Conversations</h2>
        <button className="new-chat-btn" onClick={onNewChat}>
          + New Chat
        </button>
      </div>

      <div className="sessions-list">
        {loading && <div className="sidebar-loading">Loading...</div>}

        {!loading && sessions.length === 0 && (
          <div className="sidebar-empty">No conversations yet</div>
        )}

        {sessions.map((session) => (
          <div
            key={session.id}
            className={`session-item ${session.id === currentSessionId ? "active" : ""}`}
            onClick={() => onSessionSelect(session.id)}
          >
            <div className="session-info">
              <div className="session-preview">
                {session.last_message
                  ? session.last_message.slice(0, 45) + (session.last_message.length > 45 ? "…" : "")
                  : "Empty conversation"}
              </div>
              <div className="session-meta">
                <span className="session-count">{session.message_count} msgs</span>
                <span className="session-time">{formatDate(session.updated_at)}</span>
              </div>
            </div>
            <button
              className="delete-session-btn"
              onClick={(e) => handleDelete(e, session.id)}
              title="Delete conversation"
            >
              <span className="material-icons">delete</span>
            </button>
          </div>
        ))}
      </div>
    </aside>
  );
}
