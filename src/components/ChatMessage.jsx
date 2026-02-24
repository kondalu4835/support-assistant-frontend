import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function formatTime(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function ChatMessage({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`message-wrapper ${isUser ? "user-wrapper" : "assistant-wrapper"}`}>
      <div className={`message-bubble ${isUser ? "user-bubble" : "assistant-bubble"}`}>
        <div className="message-avatar">
          {isUser ? "👤" : "🤖"}
        </div>
        <div className="message-body">
          <div className="message-content">
            {isUser ? (
              <p>{message.content}</p>
            ) : (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            )}
          </div>
          <div className="message-time">{formatTime(message.created_at)}</div>
        </div>
      </div>
    </div>
  );
}
