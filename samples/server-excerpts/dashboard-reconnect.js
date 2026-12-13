// Excerpt from the dashboard's browser code: retrying when sign-in verification
// fails. Errors that won't fix themselves (most 4xx) stop immediately; everything
// else retries with exponential backoff: 1s, 2s, 4s, 8s, 16s, then 30s max.

.catch(error => {
  const message = error.message || "Account status could not be checked.";
  setAuthError(message);
  const status = Number(error.status) || 0;
  const permanentClientError = status >= 400 && status < 500 && status !== 408 && status !== 429;
  if (permanentClientError) {
    showAuthFailure("Could not verify your PhoneBridge access. " + message);
    return;
  }
  const delay = Math.min(30000, 1000 * (2 ** Math.min(dashboardReconnectAttempt, 5)));
  dashboardReconnectAttempt++;
  showAuthLoading("PhoneBridge could not verify this sign-in (" + message + "). Retrying in " + Math.ceil(delay / 1000) + " seconds…", true);
  clearTimeout(dashboardReconnectTimer);
  dashboardReconnectTimer = window.setTimeout(() => {
    if (currentSession === session && !dashboardAuthenticated) connectDashboard(session);
  }, delay);
});
