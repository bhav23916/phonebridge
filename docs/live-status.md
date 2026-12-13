# Live status and reconnection

## Why WebSockets

With normal HTTP, the browser has to keep asking "anything new?", which is slow and wasteful. A WebSocket keeps one connection open in both directions, so the server can **push** a battery change to the dashboard the moment the phone reports it. Normal REST calls are still used for one-off things.

## How a battery update travels

1. The app sends `TELEMETRY_DATA` (battery, network type, screen state) over its WebSocket.
2. The server checks which paired device that socket belongs to.
3. The server forwards the data to the dashboard sockets of the parent who owns that device.
4. The dashboard updates the page.

## Keeping connections healthy

Phones switch between Wi-Fi and mobile data, go to sleep and lose signal. A connection can look open when it's actually dead.

- **Server side: heartbeat.** Every 25 seconds the server pings each socket. Any message or pong marks it alive. After 2 missed pings in a row, the server closes it and cleans up.
- **Dashboard side: exponential backoff.** If the connection drops, the dashboard retries after 1s, then 2s, 4s, 8s, 16s, and caps at 30s. That reconnects fast after a small blip without hammering the server during a real outage.
- **Phone side:** the app reconnects by itself whenever the phone has internet again, so the parent never has to touch the phone after the first setup.
