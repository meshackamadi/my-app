// implementation details for conversation repository
export type ConversationMessage = {
  role: 'user' | 'assistant';
  content: string;
};

// In-memory storage for conversation histories, keyed by session ID
const sessionsHistory = new Map<string, ConversationMessage[]>();

function getOrCreateSessionHistory(sessionID: string) {
  let history = sessionsHistory.get(sessionID);
  if (!history) {
    history = [];
    sessionsHistory.set(sessionID, history);
  }

  return history;
}

export function getSessionHistory(sessionID: string) {
  return getOrCreateSessionHistory(sessionID);
}

export function getConversationHistory(sessionID: string) {
  return [...(sessionsHistory.get(sessionID) ?? [])];
}

export function addUserMessage(sessionID: string, content: string) {
  getOrCreateSessionHistory(sessionID).push({ role: 'user', content });
}

export function addAssistantMessage(sessionID: string, content: string) {
  getOrCreateSessionHistory(sessionID).push({ role: 'assistant', content });
}
