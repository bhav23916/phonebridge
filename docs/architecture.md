# Architecture

## Three parts, one server in the middle

1. **The Android app** (Kotlin) runs on the child's phone and keeps a WebSocket connection open to the server.
2. **The server** (Node.js + TypeScript) runs on Render. It is one process doing two jobs:
   - an **HTTP server** for the web pages (`/login`, `/pricing`, `/privacy`…) and the `/api/...` routes
   - a **WebSocket server** on top of the same HTTP server, for everything live
3. **The dashboard** is plain HTML/CSS/JavaScript served from Cloudflare Pages. It also keeps a WebSocket open to the server.

## Why everything goes through the server

The phone is usually on mobile data and the parent is on home Wi-Fi. Neither can reach the other directly, but both can reach a public server. So the server acts like a post office: it receives a message from one side, checks who is allowed to see it, and forwards it to the other side.

This also gives me one place to check access. An unpaired phone, an expired account or a dashboard from an unknown website gets rejected at the server.

## Messages

Everything live is a small JSON message with a `type` field. The server reads the type and decides what to do.

| Direction | Examples |
|-----------|----------|
| Phone → server | `REGISTER_DEVICE`, `TELEMETRY_DATA` (battery, network, screen), `CALL_LOG_DATA`, `NOTIFICATION_DATA`, `COMMAND_RESULT` |
| Dashboard → server | `DASHBOARD_AUTH` (sign-in token), pairing requests, commands for the phone |
| Server → phone | `PAIRING_REQUIRED` (with the 6-digit code), commands from the parent |
| Server → dashboard | `PAIR_RESULT`, live data from the phone, `AUTH_ERROR` |

There are around 60 message types in total. Most features are just a new message type plus the code that handles it on each side.

## Security basics on the HTTP side

- Every response sets safe headers (`X-Frame-Options: DENY`, `nosniff`, a Content Security Policy, HSTS over HTTPS)
- API calls from a browser are only allowed from trusted dashboard origins (see [`samples/dashboard-cors.ts`](../samples/dashboard-cors.ts))
- WebSocket connections from a browser are checked the same way before they're accepted
