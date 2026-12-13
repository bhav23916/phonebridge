# PhoneBridge

A parental control app: parents pair their child's Android phone once, then see what's going on from a web dashboard.

**Live at [phonebridge.in](https://phonebridge.in)** · launched December 2026 · 20+ users in the first week · Play Store release coming soon

I built PhoneBridge on my own, starting in August 2026. The full source code is private because it's a running product, so this repo has the architecture, the design decisions and a few small pieces of the real code.

## What it does

- **Pairing:** the phone shows a 6-digit code, the parent signs in with Google and types the code into the dashboard
- **Live status:** battery, network, screen state and online status, updated in real time
- **Calls and notifications:** incoming calls and app notifications show up in the browser
- **Live tools (when enabled):** location, live camera or screen, audio and screen recordings. The phone always shows an indicator while these run.
- **Works anywhere:** Wi-Fi or mobile data. The phone and the parent's computer don't need to be on the same network.

## How it works

```
  CHILD'S PHONE                  SERVER (Render)                      PARENT'S BROWSER
 ┌──────────────┐   WebSocket   ┌─────────────────────────┐  WebSocket  ┌──────────────┐
 │ Kotlin app   │ ────────────▶ │  Node.js + TypeScript   │ ◀────────── │  Dashboard   │
 │ sends status,│               │  • HTTP: pages + /api/  │             │  (HTML/JS on │
 │ calls, SMS…  │ ◀──────────── │  • WebSocket: live      │ ──────────▶ │  Cloudflare  │
 └──────┬───────┘   commands    │    messages both ways   │  live data  │  Pages)      │
        │                       └───────┬─────────────────┘             └──────────────┘
        │ direct upload                 │
        │ (presigned URL)      ┌────────▼───┐   ┌──────────────────┐
        └─────────────────────▶│ Supabase   │   │ Cloudflare R2    │
                               │ PostgreSQL │   │ private bucket,  │
                               │ + Google   │   │ encrypted media  │
                               │ sign-in    │   └──────────────────┘
                               └────────────┘
```

The phone and the browser never talk to each other directly. Both keep a WebSocket open to the server, and the server passes messages between them. That's what lets it work across any network.

More detail in [`docs/`](docs):

- [Architecture and messages](docs/architecture.md)
- [Pairing](docs/pairing.md)
- [Live status and reconnection](docs/live-status.md)
- [Media storage and encryption](docs/media-and-encryption.md)
- [Database design](docs/database.md)

## Tech stack

| Part | Built with |
|------|-----------|
| Android app | Kotlin, Android SDK |
| Server | Node.js, TypeScript, `ws` (WebSockets), REST APIs |
| Dashboard | HTML, CSS, JavaScript |
| Database and sign-in | Supabase (PostgreSQL + Google sign-in) |
| Media storage | Cloudflare R2 through the AWS S3 SDK, AES-GCM encryption |
| Hosting | Render (server), Cloudflare Pages (dashboard) |
| Tests | Node's built-in test runner (`node --test`) |

## Code samples

[`samples/`](samples) has a few small modules from the real server, with their tests. They're the kind of thing I'd want a reviewer to see: input checks, edge cases and tests that try to break them.

## Things I'd improve next

- Split the main server file into smaller modules, starting with pairing
- Limit wrong pairing-code attempts (codes already expire after 10 minutes)
- More tests around the WebSocket message handling

---

Shared for portfolio review. All rights reserved: please don't reuse this code without asking.
