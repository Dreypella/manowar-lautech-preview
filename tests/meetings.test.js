import test from "node:test";
import assert from "node:assert/strict";
import { assessMeetingQuorum } from "../src/services/meetings.js";

test("meeting quorum reports when recorded attendance reaches the stated requirement", () => {
  assert.equal(assessMeetingQuorum(5, 5), "Reported quorum met");
  assert.equal(assessMeetingQuorum("5", "8"), "Reported quorum met");
});

test("meeting quorum reports when recorded attendance is below the stated requirement", () => {
  assert.equal(assessMeetingQuorum(8, 7), "Reported quorum not met");
});

test("meeting quorum remains unrecorded if either figure is missing", () => {
  assert.equal(assessMeetingQuorum("", 7), "Not recorded");
  assert.equal(assessMeetingQuorum(8, ""), "Not recorded");
  assert.equal(assessMeetingQuorum(null, null), "Not recorded");
});

test("meeting quorum rejects non-integer and unsafe values", () => {
  for (const [required, present] of [["five", "7"], ["5.5", "7"], ["5", "-1"], ["0", "2"], ["9007199254740992", "4"]]) {
    assert.throws(() => assessMeetingQuorum(required, present));
  }
});
