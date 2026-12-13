# Pairing

Pairing links one phone to one parent account. It has to be easy (no typing long IDs) but safe (a stranger shouldn't be able to grab someone's phone).

## The flow

1. The app connects to the server and registers the device.
2. If the phone isn't paired yet, the server creates a **6-digit code** and sends it to the phone (`PAIRING_REQUIRED`). The phone shows it on screen.
3. The parent signs in to the dashboard with Google and types the code.
4. The server looks up the code, checks it's still valid and that the phone is still waiting, then links the phone to the parent's workspace and sends `PAIR_RESULT` back.

## Decisions

- **Crypto-random codes.** Codes come from Node's `crypto.randomInt`, not `Math.random`, so they can't be predicted. The server also makes sure two waiting phones never get the same code.
- **Codes expire after 10 minutes.** An old code that someone saw over a shoulder is useless later.
- **Unpaired phones are isolated.** Until pairing finishes, the phone can't send data and won't accept any commands.
- **The parent must be signed in.** A code alone isn't enough. Only an authenticated dashboard can use it.

## What I'd add next

A limit on wrong attempts. A 6-digit code has a million possibilities and expires in 10 minutes, but rate-limiting guesses per account would make brute-forcing it practically impossible.
