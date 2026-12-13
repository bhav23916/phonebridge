import assert from "node:assert/strict";
import test from "node:test";
import { hasApprovedCustomerAccess, hasCurrentCustomerGrant, hasCurrentCustomerNonTrialGrant, isTrialFeatureEnabled } from "./customer-access";

const now = Date.parse("2026-12-05T12:00:00.000Z");

test("launch mode does not accept a trial grant as paid access", () => {
  const trial = [{ source: "trial", expires_at: "2026-12-06T12:00:00.000Z" }];
  assert.equal(hasCurrentCustomerGrant(trial, false, now), false);
  assert.equal(hasCurrentCustomerNonTrialGrant(trial, now), false);
});

test("paid and complimentary grants continue to authorize access with trials disabled", () => {
  for (const source of ["payment", "complimentary"]) {
    assert.equal(hasCurrentCustomerGrant([{ source, expires_at: "2026-12-06T12:00:00.000Z" }], false, now), true);
  }
  assert.equal(hasCurrentCustomerGrant([{ source: null, expires_at: "2026-12-06T12:00:00.000Z" }], false, now), true);
  assert.equal(hasCurrentCustomerNonTrialGrant([{ source: null, expires_at: "2026-12-06T12:00:00.000Z" }], now), true);
});

test("expired grants never authorize access", () => {
  const expired = [{ source: "payment", expires_at: "2026-12-05T11:59:59.000Z" }];
  assert.equal(hasCurrentCustomerGrant(expired, false, now), false);
  assert.equal(hasCurrentCustomerNonTrialGrant(expired, now), false);
});

test("future trial mode still accepts an active trial grant", () => {
  const trial = [{ source: "trial", expires_at: "2026-12-06T12:00:00.000Z" }];
  assert.equal(hasCurrentCustomerGrant(trial, true, now), true);
});

test("only an active approved account with a current allowed grant receives dashboard access", () => {
  const paidGrant = [{ source: "payment", expires_at: "2026-12-06T12:00:00.000Z" }];
  assert.equal(hasApprovedCustomerAccess("pending_review", paidGrant, false, now), false);
  assert.equal(hasApprovedCustomerAccess("active", [], false, now), false);
  assert.equal(hasApprovedCustomerAccess("active", paidGrant, false, now), true);
});

test("trials are disabled by missing, false, or any non-explicit launch value", () => {
  assert.equal(isTrialFeatureEnabled(undefined), false);
  assert.equal(isTrialFeatureEnabled("false"), false);
  assert.equal(isTrialFeatureEnabled("TRUE"), false);
  assert.equal(isTrialFeatureEnabled("true"), true);
});
