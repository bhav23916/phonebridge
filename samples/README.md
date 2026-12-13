# Code samples

Small modules copied from the PhoneBridge server, each with its tests. Tests run with Node's built-in runner (`node --test`) after compiling with TypeScript.

| File | What it does |
|------|--------------|
| `dashboard-cors.ts` | Decides whether a browser request comes from a trusted dashboard website. Rejects plain HTTP, extra ports, usernames in the URL, and look-alike domains like `phonebridgetest.pages.dev.attacker.example`. |
| `live-media-status.ts` | Tracks the state of a live camera/mic session, and makes sure status messages from an old session can't affect the current one. |
| `customer-access.ts` | Decides whether an account can use the dashboard, based on its status and its time-limited access grants. |

The tests are the interesting part: most of them try inputs that *should* fail.

## Excerpts from the main server

These are cut straight out of the private `server.ts`. They call helpers that aren't included, so they're for reading, not running.

| File | What it shows |
|------|---------------|
| `server-excerpts/pairing.ts` | Creating the 6-digit code, checking it when the parent types it, the one-phone-per-account rule, and sending live data only to the right parent |
| `server-excerpts/heartbeat.ts` | The 25-second loop that replaces expired codes and drops dead connections |
| `server-excerpts/dashboard-reconnect.js` | Retrying with exponential backoff in the browser |

## Database

| File | What it does |
|------|--------------|
| `database/202610020001_phonebridge_workspaces_devices.sql` | Workspaces, members and devices, row-level security so users only see their own data, and a trigger that creates a workspace on sign-up |
| `database/202611070001_phonebridge_one_device_per_account.sql` | Enforces one phone per account with unique indexes, and refuses to run if existing data would break the rule |
