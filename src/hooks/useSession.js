import { useState, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";

const SESSION_KEY = "support_session_id";

function getOrCreateSessionId() {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = uuidv4();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export function useSession() {
  const [sessionId, setSessionId] = useState(() => getOrCreateSessionId());

  const createNewSession = useCallback(() => {
    const newId = uuidv4();
    localStorage.setItem(SESSION_KEY, newId);
    setSessionId(newId);
    return newId;
  }, []);

  const switchSession = useCallback((id) => {
    localStorage.setItem(SESSION_KEY, id);
    setSessionId(id);
  }, []);

  return { sessionId, createNewSession, switchSession };
}
