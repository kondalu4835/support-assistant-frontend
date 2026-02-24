import { useState, useCallback, useEffect, useRef } from "react";
import { sendMessage, fetchConversation } from "../services/api";

export function useChat(sessionId) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tokensUsed, setTokensUsed] = useState(0);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  // Load existing conversation when sessionId changes
  useEffect(() => {
    if (!sessionId) return;

    async function loadConversation() {
      try {
        const data = await fetchConversation(sessionId);
        if (isMounted.current) {
          setMessages(data.messages || []);
          setError(null);
        }
      } catch (err) {
        // 404 means new session — no messages yet
        if (!err.message.includes("404") && !err.message.includes("not found")) {
          console.error("Failed to load conversation:", err);
        }
        if (isMounted.current) {
          setMessages([]);
        }
      }
    }

    loadConversation();
  }, [sessionId]);

  const send = useCallback(
    async (text) => {
      if (!text.trim() || loading) return;

      const userMsg = {
        id: Date.now(),
        role: "user",
        content: text.trim(),
        created_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setLoading(true);
      setError(null);

      try {
        const data = await sendMessage(sessionId, text.trim());

        if (isMounted.current) {
          const assistantMsg = {
            id: Date.now() + 1,
            role: "assistant",
            content: data.reply,
            created_at: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, assistantMsg]);
          setTokensUsed((prev) => prev + (data.tokensUsed || 0));
        }
      } catch (err) {
        if (isMounted.current) {
          setError(err.message || "Something went wrong. Please try again.");
          // Remove the optimistic user message on error
          setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
        }
      } finally {
        if (isMounted.current) {
          setLoading(false);
        }
      }
    },
    [sessionId, loading]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
    setTokensUsed(0);
  }, []);

  return { messages, loading, error, tokensUsed, send, clearMessages };
}
