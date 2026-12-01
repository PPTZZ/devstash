import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "@/app/api/auth/forgot-password/route";

const {
  mockFindUniqueUser,
  mockGeneratePasswordResetToken,
  mockSendPasswordResetEmail,
} = vi.hoisted(() => ({
  mockFindUniqueUser: vi.fn(),
  mockGeneratePasswordResetToken: vi.fn(),
  mockSendPasswordResetEmail: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    user: {
      findUnique: mockFindUniqueUser,
    },
  },
}));

vi.mock("@/lib/tokens", () => ({
  generatePasswordResetToken: mockGeneratePasswordResetToken,
}));

vi.mock("@/lib/email", () => ({
  sendPasswordResetEmail: mockSendPasswordResetEmail,
}));

describe("POST /api/auth/forgot-password", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 for an invalid email", async () => {
    const req = new Request("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "not-an-email" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Please enter a valid email address");
  });

  it("returns generic 200 without sending email when user does not exist", async () => {
    mockFindUniqueUser.mockResolvedValue(null);

    const req = new Request("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "missing@example.com" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.message).toContain("If an account with that email exists");
    expect(mockGeneratePasswordResetToken).not.toHaveBeenCalled();
    expect(mockSendPasswordResetEmail).not.toHaveBeenCalled();
  });

  it("returns generic 200 without sending email for OAuth-only accounts", async () => {
    mockFindUniqueUser.mockResolvedValue({
      id: "oauth_user",
      email: "oauth@example.com",
      passwordHash: null,
    });

    const req = new Request("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "oauth@example.com" }),
    });

    const res = await POST(req);

    expect(res.status).toBe(200);
    expect(mockGeneratePasswordResetToken).not.toHaveBeenCalled();
    expect(mockSendPasswordResetEmail).not.toHaveBeenCalled();
  });

  it("generates token and sends reset email for credentials user", async () => {
    mockFindUniqueUser.mockResolvedValue({
      id: "user_1",
      email: "user@example.com",
      passwordHash: "hashed_pw",
    });
    mockGeneratePasswordResetToken.mockResolvedValue({
      identifier: "password-reset:user@example.com",
      token: "reset-token-123",
      expires: new Date(Date.now() + 3600_000),
    });
    mockSendPasswordResetEmail.mockResolvedValue({ id: "email_1" });

    const req = new Request("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "  User@Example.com " }),
    });

    const res = await POST(req);

    expect(res.status).toBe(200);
    expect(mockFindUniqueUser).toHaveBeenCalledWith({
      where: { email: "user@example.com" },
      select: { id: true, email: true, passwordHash: true },
    });
    expect(mockGeneratePasswordResetToken).toHaveBeenCalledWith(
      "user@example.com"
    );
    expect(mockSendPasswordResetEmail).toHaveBeenCalledWith(
      "user@example.com",
      "reset-token-123"
    );
  });
});
