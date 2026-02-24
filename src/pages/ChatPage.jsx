import React, { useEffect, useRef, useState } from "react";
import ChatMessage from "../components/ChatMessage";
import ChatInput from "../components/ChatInput";
import Sidebar from "../components/Sidebar";
import TypingIndicator from "../components/TypingIndicator";
import { useChat } from "../hooks/useChat";
import { useSession } from "../hooks/useSession";

export default function ChatPage() {
  const { sessionId, createNewSession, switchSession } = useSession();
  const { messages, loading, error, tokensUsed, send, clearMessages } = useChat(sessionId);
  const messagesEndRef = useRef(null);
  const [sidebarRefresh, setSidebarRefresh] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Refresh sidebar after new messages
  useEffect(() => {
    if (messages.length > 0) {
      setSidebarRefresh((prev) => prev + 1);
    }
  }, [messages.length]);

  function handleNewChat() {
    createNewSession();
    clearMessages();
    setSidebarOpen(false);
  }

  function handleSessionSelect(id) {
    switchSession(id);
    clearMessages();
    setSidebarOpen(false);
  }

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div className={`sidebar-container ${sidebarOpen ? "open" : ""}`}>
        <Sidebar
          currentSessionId={sessionId}
          onSessionSelect={handleSessionSelect}
          onNewChat={handleNewChat}
          refreshTrigger={sidebarRefresh}
        />
      </div>

      {/* Main chat area */}
      <main className="chat-main">
        {/* Header */}
        <header className="chat-header">
          <button
            className="menu-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            ☰
          </button>
          <div className="header-info">
            <h1 className="header-title">🤖 Support Assistant</h1>
            <span className="session-id-badge">
              Session: {sessionId.slice(0, 8)}…
            </span>
          </div>
          <div className="header-tokens">
            {tokensUsed > 0 && (
              <span className="tokens-badge">~{tokensUsed} tokens</span>
            )}
          </div>
        </header>

        {/* Messages */}
        <div className="messages-area">
          {messages.length === 0 && !loading && (
            <div className="welcome-screen">
              <div className="welcome-icon">🤖</div>
              <h2>How can I help you?</h2>
              <p>Ask me anything about our product. I'll answer based on official documentation.</p>
              <div className="suggestion-chips">
                {[
                  "How do I reset my password?",
                  "What's your refund policy?",
                  "How do I enable 2FA?",
                  "What payment methods do you accept?",
                ].map((q) => (
                  <button
                    key={q}
                    className="suggestion-chip"
                    onClick={() => send(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <ChatMessage key={msg.id || msg.created_at + msg.role} message={msg} />
          ))}

          {loading && <TypingIndicator />}

          {error && (
            <div className="error-banner">
              ⚠️ {error}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="input-area">
          <ChatInput onSend={send} loading={loading} />
        </div>
      </main>
    </div>
  );
}
