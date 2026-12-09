import test from "node:test";
import assert from "node:assert/strict";
import { buildLetterPrompt } from "../src/services/letterAssistant.js";

test("official document prompts use the current LAUTECH Unit identity", () => {
  const prompt = buildLetterPrompt({
    type: "Meeting notice",
    recipient: "Unit Members",
    subject: "Monthly meeting",
    details: "Meeting date to be confirmed by the authorised office.",
  });
  assert.match(prompt, /Man O' War Nigeria, LAUTECH Unit/);
  assert.match(prompt, /LAUTECH Unit letterhead/);
  assert.doesNotMatch(prompt, /LAUTECH Command letterhead/);
});

test("official document prompts protect factual and approval integrity", () => {
  const prompt = buildLetterPrompt({});
  assert.match(prompt, /Do not invent facts, approvals, dates, names, references or decisions/);
  assert.match(prompt, /distinction between a proposal, recommendation and an approved decision/);
  assert.match(prompt, /must not claim to be issued/);
  assert.match(prompt, /\[Insert verified facts\]/);
  assert.match(prompt, /\[Recipient\]/);
});
