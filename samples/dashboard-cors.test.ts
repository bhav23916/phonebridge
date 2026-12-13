import assert from "node:assert/strict";
import test from "node:test";
import { isTrustedDashboardOrigin, normalizeHttpsOrigin } from "./dashboard-cors";

const configured = ["https://phonebridge.in", "https://www.phonebridge.in", "https://phonebridgetest.pages.dev"];

test("trusted production and Pages preview origins are accepted", () => {
  for (const origin of [
    ...configured,
    "https://c7462ee0.phonebridgetest.pages.dev",
    "https://preview.branch.phonebridgetest.pages.dev",
  ]) assert.equal(isTrustedDashboardOrigin(origin, configured), true, origin);
});

test("unrelated, insecure, or URL-manipulated origins are rejected", () => {
  for (const origin of [
    "http://phonebridge.in",
    "https://phonebridgetest.pages.dev.attacker.example",
    "https://attacker.pages.dev",
    "https://phonebridgetest.pages.dev:8443",
    "https://user@phonebridgetest.pages.dev",
    "null",
  ]) assert.equal(isTrustedDashboardOrigin(origin, configured), false, origin);
});

test("HTTPS origin normalization rejects paths, credentials, and non-HTTPS values", () => {
  assert.equal(normalizeHttpsOrigin("https://www.phonebridge.in"), "https://www.phonebridge.in");
  assert.equal(normalizeHttpsOrigin("https://www.phonebridge.in/path"), "");
  assert.equal(normalizeHttpsOrigin("http://www.phonebridge.in"), "");
  assert.equal(normalizeHttpsOrigin("https://user@www.phonebridge.in"), "");
});
