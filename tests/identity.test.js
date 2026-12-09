import test from "node:test";
import assert from "node:assert/strict";
import {
  formatMembershipNumber,
  nextBatchLetter,
  parseMembershipNumber,
} from "../src/services/identity.js";

test("recruitment batches advance through alphabetic suffixes", () => {
  assert.equal(nextBatchLetter(1), "A");
  assert.equal(nextBatchLetter(26), "Z");
  assert.equal(nextBatchLetter(27), "AA");
  assert.equal(nextBatchLetter(28), "AB");
});

test("membership numbers follow the official LAUTECH Unit format", () => {
  assert.equal(formatMembershipNumber(2027, 1, "A"), "MOW/LC/2027/001A");
  assert.equal(formatMembershipNumber("2027", 27, "B"), "MOW/LC/2027/027B");
});

test("membership number parser returns structured identity fields", () => {
  assert.deepEqual(parseMembershipNumber("MOW/LC/2027/001A"), {
    year: 2027,
    sequence: 1,
    batch: "A",
  });
  assert.equal(parseMembershipNumber("MOW-LC-2027-0001"), null);
  assert.equal(parseMembershipNumber("not-a-number"), null);
});

test("invalid batch indexes and membership number fields are rejected", () => {
  assert.throws(() => nextBatchLetter(0));
  assert.throws(() => nextBatchLetter(1.5));
  assert.throws(() => formatMembershipNumber(2027, 0, "A"));
  assert.throws(() => formatMembershipNumber(2027, 1000, "A"));
  assert.throws(() => formatMembershipNumber(2027, 1, "a"));
  assert.throws(() => formatMembershipNumber(27, 1, "A"));
});
