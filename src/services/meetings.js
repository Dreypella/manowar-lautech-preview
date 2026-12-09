/**
 * Assess only the figures entered by the authorised minute-taker.
 * This reports the supplied numbers; it does not determine the Unit's
 * constitutional quorum or certify that a meeting was lawfully constituted.
 */
export function assessMeetingQuorum(requiredValue, presentValue) {
  const requiredText = String(requiredValue ?? "").trim();
  const presentText = String(presentValue ?? "").trim();
  if (!requiredText || !presentText) return "Not recorded";
  if (!/^\d+$/.test(requiredText) || !/^\d+$/.test(presentText)) {
    throw new Error("Quorum and attendance must be whole numbers.");
  }
  const required = Number(requiredText);
  const present = Number(presentText);
  if (!Number.isSafeInteger(required) || required < 1 || !Number.isSafeInteger(present) || present < 0) {
    throw new Error("Enter a positive quorum requirement and a non-negative attendance count.");
  }
  return present >= required ? "Reported quorum met" : "Reported quorum not met";
}
