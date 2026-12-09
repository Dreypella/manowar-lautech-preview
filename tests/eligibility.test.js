import test from "node:test";
import assert from "node:assert/strict";
import { recruitmentLevelEligible } from "../src/services/eligibility.js";

test("recruitment accepts current students in 100, 200 and 300 level", () => {
  for (const level of ["100", "100 Level", "100L", "200", "200 level", "300", "300 Level", "300L"]) {
    assert.equal(recruitmentLevelEligible(level), true, level);
  }
});

test("recruitment blocks 400 level and above", () => {
  for (const level of ["400", "400 Level", "500", "600L", "4000"]) {
    assert.equal(recruitmentLevelEligible(level), false, level);
  }
});

test("recruitment rejects missing, malformed and ambiguous level values", () => {
  for (const level of [null, undefined, "", "Level 300", "300/400", "three hundred", "N/A"]) {
    assert.equal(recruitmentLevelEligible(level), false, String(level));
  }
});
