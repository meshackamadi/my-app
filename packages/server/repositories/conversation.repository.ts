const sessionsHistory = new Map<
  string,
  Array<{ role: 'user' | 'assistant'; content: string }>
>();

export function getSessionHistory(sessionID: string) {
  let history = sessionsHistory.get(sessionID);
  if (!history) {
    history = [];
    sessionsHistory.set(sessionID, history);
  }

  return history;
}
