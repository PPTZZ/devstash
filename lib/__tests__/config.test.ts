import { describe, it, expect, afterEach, vi } from "vitest";
import { isEmailVerificationEnabled } from "@/lib/config";

describe("isEmailVerificationEnabled", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("defaults to true when ENABLE_EMAIL_VERIFICATION is unset", () => {
    vi.stubEnv("ENABLE_EMAIL_VERIFICATION", "");
    delete process.env.ENABLE_EMAIL_VERIFICATION;
    expect(isEmailVerificationEnabled()).toBe(true);
  });

  it("returns true when ENABLE_EMAIL_VERIFICATION is true", () => {
    vi.stubEnv("ENABLE_EMAIL_VERIFICATION", "true");
    expect(isEmailVerificationEnabled()).toBe(true);
  });

  it("returns false when ENABLE_EMAIL_VERIFICATION is false (case/whitespace insensitive)", () => {
    vi.stubEnv("ENABLE_EMAIL_VERIFICATION", "false");
    expect(isEmailVerificationEnabled()).toBe(false);

    vi.stubEnv("ENABLE_EMAIL_VERIFICATION", " FALSE ");
    expect(isEmailVerificationEnabled()).toBe(false);
  });
});
