// Defaults to enabled unless explicitly set to "false" so production stays fail-safe.
export function isEmailVerificationEnabled(): boolean {
  return process.env.ENABLE_EMAIL_VERIFICATION?.trim().toLowerCase() !== "false";
}
