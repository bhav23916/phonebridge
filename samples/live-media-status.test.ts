import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { isLiveMediaSessionIdMatch, isNonterminalLiveMediaState } from "./live-media-status";

describe("Live Camera and Microphone status lifecycle", () => {
  for (const state of ["starting", "connecting", "connected", "waiting_hardware", "idle"]) {
    test(`${state} remains nonterminal while media is not ready`, () => {
      assert.equal(isNonterminalLiveMediaState(state), true);
    });
  }

  for (const state of ["error", "stopped", "offline", "failed", "unknown"]) {
    test(`${state} is not classified as a startup state`, () => {
      assert.equal(isNonterminalLiveMediaState(state), false);
    });
  }

  test("missing and non-string states are not startup states", () => {
    assert.equal(isNonterminalLiveMediaState(undefined), false);
    assert.equal(isNonterminalLiveMediaState(null), false);
    assert.equal(isNonterminalLiveMediaState(1), false);
  });

  test("an error attached to idle is terminal, but hardware-wait detail is not", () => {
    assert.equal(isNonterminalLiveMediaState("idle", true), false);
    assert.equal(isNonterminalLiveMediaState("starting", true), false);
    assert.equal(isNonterminalLiveMediaState("waiting_hardware", true), true);
    assert.equal(isNonterminalLiveMediaState("connected", true), true);
  });

  test("statuses and signaling require the matching nonempty session ID", () => {
    const currentSessionId = "session-current";
    assert.equal(isLiveMediaSessionIdMatch(currentSessionId, currentSessionId), true);
    assert.equal(isLiveMediaSessionIdMatch(currentSessionId, "session-stale"), false);
    assert.equal(isLiveMediaSessionIdMatch(currentSessionId, undefined), false);
    assert.equal(isLiveMediaSessionIdMatch("", ""), false);
  });

  test("normal startup statuses remain valid through signaling setup and first camera frame", () => {
    const sequence = ["starting", "connecting", "waiting_hardware", "idle", "connected"];
    assert.deepEqual(sequence.slice(0, 4).map(state => isNonterminalLiveMediaState(state)), [true, true, true, true]);
    assert.equal(isNonterminalLiveMediaState(sequence[4]), true);
  });
});
