import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { mockSend } = vi.hoisted(() => ({
  mockSend: vi.fn(),
}));

vi.mock("resend", () => ({
  Resend: vi.fn(
    class {
      emails = {
        send: mockSend,
      };
    }
  ),
}));

import { sendVerificationEmail, sendPasswordResetEmail } from "@/lib/email";

describe("sendVerificationEmail", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.NEXT_PUBLIC_APP_URL;
    delete process.env.NEXTAUTH_URL;
    delete process.env.RESEND_FROM_EMAIL;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("sends verification email with default sender and base URL", async () => {
    mockSend.mockResolvedValue({
      data: { id: "email_123" },
      error: null,
    });

    const result = await sendVerificationEmail("user@example.com", "token-abc");

    expect(result).toEqual({ id: "email_123" });
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        from: "DevStash <onboarding@resend.dev>",
        to: ["user@example.com"],
        subject: "Verify your DevStash email address",
        html: expect.stringContaining(
          "http://localhost:3000/verify-email?token=token-abc"
        ),
      })
    );
  });

  it("uses custom NEXT_PUBLIC_APP_URL and RESEND_FROM_EMAIL when configured", async () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://devstash.io/";
    process.env.RESEND_FROM_EMAIL = "DevStash <noreply@devstash.io>";

    mockSend.mockResolvedValue({
      data: { id: "email_456" },
      error: null,
    });

    await sendVerificationEmail("dev@example.com", "tok_xyz");

    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        from: "DevStash <noreply@devstash.io>",
        to: ["dev@example.com"],
        html: expect.stringContaining(
          "https://devstash.io/verify-email?token=tok_xyz"
        ),
      })
    );
  });

  it("throws an error when Resend returns an API error", async () => {
    mockSend.mockResolvedValue({
      data: null,
      error: { message: "Invalid API key", name: "validation_error" },
    });

    await expect(
      sendVerificationEmail("user@example.com", "token-abc")
    ).rejects.toThrow("Invalid API key");
  });
});

describe("sendPasswordResetEmail", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.NEXT_PUBLIC_APP_URL;
    delete process.env.NEXTAUTH_URL;
    delete process.env.RESEND_FROM_EMAIL;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("sends password reset email with /reset-password link", async () => {
    mockSend.mockResolvedValue({
      data: { id: "email_reset_1" },
      error: null,
    });

    const result = await sendPasswordResetEmail(
      "user@example.com",
      "reset-tok-123"
    );

    expect(result).toEqual({ id: "email_reset_1" });
    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        from: "DevStash <onboarding@resend.dev>",
        to: ["user@example.com"],
        subject: "Reset your DevStash password",
        html: expect.stringContaining(
          "http://localhost:3000/reset-password?token=reset-tok-123"
        ),
      })
    );
  });

  it("throws when Resend returns an error", async () => {
    mockSend.mockResolvedValue({
      data: null,
      error: { message: "Rate limited", name: "rate_limit_exceeded" },
    });

    await expect(
      sendPasswordResetEmail("user@example.com", "reset-tok-123")
    ).rejects.toThrow("Rate limited");
  });
});
