const NONTERMINAL_LIVE_MEDIA_STATES = new Set([
  "starting",
  "connecting",
  "waiting_hardware",
  // Older Android builds reported the pre-offer callback as `idle`.
  "idle",
]);

export function isNonterminalLiveMediaState(state: unknown, hasError = false): boolean {
  if (typeof state !== "string") return false;
  const normalizedState = state.toLowerCase();
  if (["waiting_hardware", "connected"].includes(normalizedState)) return true;
  return !hasError && NONTERMINAL_LIVE_MEDIA_STATES.has(normalizedState);
}

export function isLiveMediaSessionIdMatch(expectedSessionId: unknown, receivedSessionId: unknown): boolean {
  return typeof expectedSessionId === "string"
    && expectedSessionId.length > 0
    && typeof receivedSessionId === "string"
    && receivedSessionId === expectedSessionId;
}
