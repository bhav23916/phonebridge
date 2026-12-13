// Excerpt from PhoneBridge's server.ts: the heartbeat that runs every 25 seconds.
// It replaces expired pairing codes, closes expired dashboard sessions, and drops
// sockets that missed two pings in a row. (Temporary file cleanup that also runs
// here is left out.)

// Active heartbeat to prune dead sockets every 25 seconds with missed ping tolerance
const pingInterval = setInterval(() => {
  for (const [code, pending] of pendingPairings) {
    if (pending.expiresAt <= Date.now()) {
      pendingPairings.delete(code);
      if (pending.socket.readyState === WebSocket.OPEN && pending.socket.clientType === "PENDING_PHONE") {
        issuePairingCode(pending.socket);
      }
    }
  }
  wss.clients.forEach((ws) => {
    const extWs = ws as ExtWebSocket;
    if (extWs.clientType === "DASHBOARD" && (extWs.authExpiresAt || 0) <= Date.now()) {
      extWs.terminate();
      return;
    }
    if ((extWs.missedPings || 0) >= 2) {
      const devId = extWs.deviceId;
      console.log(`[Heartbeat] Terminating unresponsive ${devId ? `device ${devId.slice(0, 8)}` : "unauthenticated"} socket after 2 missed pings`);
      return extWs.terminate();
    }

    extWs.isAlive = false;
    extWs.missedPings = (extWs.missedPings || 0) + 1;
    extWs.ping();
  });
}, 25000);

wss.on("close", () => {
  clearInterval(pingInterval);
});
