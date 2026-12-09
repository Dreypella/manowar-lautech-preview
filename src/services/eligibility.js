/**
 * Recruitment is open only to current LAUTECH students below 400 level.
 * Accepts common level labels such as "100", "200 Level" and "300L".
 */
export function recruitmentLevelEligible(value) {
  const match = String(value ?? "").trim().match(/^(100|200|300)(?:\s*(?:level|l))?$/i);
  return Boolean(match);
}
