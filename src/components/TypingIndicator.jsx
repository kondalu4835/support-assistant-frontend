import React from "react";

export default function TypingIndicator() {
  return (
    <div className="message-wrapper assistant-wrapper">
      <div className="message-bubble assistant-bubble">
        <div className="message-avatar">🤖</div>
        <div className="typing-indicator">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}
