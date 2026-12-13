// Excerpt from PhoneBridge's server.ts: how a phone gets a pairing code and how
// a signed-in dashboard uses that code to link the phone to its workspace.
// Helper functions it calls (getPairedDevice, saveDevicePairing, ...) are in the
// private codebase, so this file is for reading, not compiling.

function issuePairingCode(socket: ExtWebSocket) {
  if (!socket.deviceId || !socket.deviceTokenHash || socket.readyState !== WebSocket.OPEN) return;
  if (socket.pairingCode) pendingPairings.delete(socket.pairingCode);
  let code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  while (pendingPairings.has(code)) code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const expiresAt = Date.now() + 10 * 60 * 1000;
  socket.clientType = "PENDING_PHONE";
  socket.pairingCode = code;
  pendingPairings.set(code, { socket, expiresAt });
  socket.send(JSON.stringify({ type: "PAIRING_REQUIRED", code, expiresAt }));
}

async function pairPendingDevice(dashboard: ExtWebSocket, code: string) {
  if (!dashboard.userId || !dashboard.workspaceIds?.length) return;
  const pending = pendingPairings.get(code);
  if (!pending || pending.expiresAt <= Date.now() || pending.socket.readyState !== WebSocket.OPEN) {
    pendingPairings.delete(code);
    dashboard.send(JSON.stringify({ type: "PAIR_RESULT", ok: false, message: "Code not found or expired. Use the current code shown in PhoneBridge." }));
    return;
  }
  const phone = pending.socket;
  const deviceId = phone.deviceId;
  if (!deviceId || !phone.deviceTokenHash || phone.clientType !== "PENDING_PHONE") {
    pendingPairings.delete(code);
    dashboard.send(JSON.stringify({ type: "PAIR_RESULT", ok: false, message: "This phone is no longer waiting to be paired." }));
    return;
  }
  const workspaceId = dashboard.workspaceIds[0];
  let existingPairing: { workspaceId: string; tokenHash: string; pairedBy: string } | null;
  try {
    existingPairing = await getPairedDevice(deviceId);
  } catch (error) {
    console.error("Could not verify existing device pairing:", error);
    dashboard.send(JSON.stringify({ type: "PAIR_RESULT", ok: false, message: "Could not verify the existing pairing. Try again shortly." }));
    return;
  }
  if (existingPairing && existingPairing.workspaceId !== workspaceId) {
    dashboard.send(JSON.stringify({ type: "PAIR_RESULT", ok: false, message: "This phone is paired to another workspace. Unpair it there before pairing it here." }));
    return;
  }
  let accountDeviceIds: string[];
  try {
    accountDeviceIds = await getWorkspaceDeviceIds(dashboard.workspaceIds);
  } catch (error) {
    console.error("Could not check the account's current phone pairing:", error);
    dashboard.send(JSON.stringify({ type: "PAIR_RESULT", ok: false, message: "Could not verify this account's one-phone limit. Try again shortly." }));
    return;
  }
  if (accountDeviceIds.some(pairedDeviceId => pairedDeviceId !== deviceId)) {
    dashboard.send(JSON.stringify({ type: "PAIR_RESULT", ok: false, message: "This account already has a paired phone. Choose Forget device on that phone before pairing a replacement." }));
    return;
  }
  const saved = await saveDevicePairing(deviceId, workspaceId, dashboard.userId, phone.deviceTokenHash);
  if (saved === "device_limit") {
    dashboard.send(JSON.stringify({ type: "PAIR_RESULT", ok: false, message: "This account already has a paired phone. Choose Forget device on that phone before pairing a replacement." }));
    return;
  }
  if (saved !== "saved") {
    dashboard.send(JSON.stringify({ type: "PAIR_RESULT", ok: false, message: "Could not save pairing. Check the Supabase server key and migration." }));
    return;
  }
  pendingPairings.delete(code);
  phone.pairingCode = undefined;
  dashboard.send(JSON.stringify({ type: "PAIR_RESULT", ok: true, message: "Phone paired to your account." }));
  registerPairedDevice(phone, deviceId, workspaceId, dashboard.userId);
  if (phone.pendingFcmToken) await saveDevicePushToken(deviceId, phone.pendingFcmToken);
}

// Live data only goes to dashboards that are signed in, not expired, and own the device.
function broadcastToDashboards(messageObj: object) {
  const payload = JSON.stringify(messageObj);
  const deviceId = (messageObj as { deviceId?: string }).deviceId;
  const workspaceId = deviceId ? deviceOwnerIds.get(deviceId) : undefined;
  dashboardSockets.forEach((dash) => {
    if (dash.readyState === WebSocket.OPEN && dash.userId && (dash.authExpiresAt || 0) > Date.now() && (!deviceId || dash.workspaceIds?.includes(workspaceId || ""))) {
      dash.send(payload);
    }
  });
}
