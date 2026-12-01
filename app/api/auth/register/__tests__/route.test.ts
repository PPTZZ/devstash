import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { POST } from "@/app/api/auth/register/route";

const {
  mockFindUniqueUser,
  mockCreateUser,
  mockGenerateVerificationToken,
  mockSendVerificationEmail,
} = vi.hoisted(() => ({
  mockFindUniqueUser: vi.fn(),
  mockCreateUser: vi.fn(),
  mockGenerateVerificationToken: vi.fn(),
  mockSendVerificationEmail: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    user: {
      findUnique: mockFindUniqueUser,
      create: mockCreateUser,
    },
  },
}));

vi.mock("@/lib/tokens", () => ({
  generateVerificationToken: mockGenerateVerificationToken,
}));

vi.mock("@/lib/email", () => ({
  sendVerificationEmail: mockSendVerificationEmail,
}));

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("ENABLE_EMAIL_VERIFICATION", "true");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("creates user, generates verification token, and sends verification email when enabled", async () => {
    mockFindUniqueUser.mockResolvedValue(null);
    mockCreateUser.mockResolvedValue({
      id: "user_1",
      name: "Jane Doe",
      email: "jane@example.com",
      createdAt: new Date("2026-01-01T00:00:00Z"),
    });
    mockGenerateVerificationToken.mockResolvedValue({
      identifier: "jane@example.com",
      token: "verify-token-123",
      expires: new Date(Date.now() + 86400000),
    });
    mockSendVerificationEmail.mockResolvedValue({ id: "email_1" });

    const req = new Request("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Jane Doe",
        email: "Jane@Example.com",
        password: "password123",
        confirmPassword: "password123",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(201);
    expect(body.requiresVerification).toBe(true);
    expect(body.message).toBe(
      "Registration successful. Please check your email to verify your account."
    );
    expect(mockCreateUser).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.not.objectContaining({
          emailVerified: expect.anything(),
        }),
      })
    );
    expect(mockGenerateVerificationToken).toHaveBeenCalledWith(
      "jane@example.com"
    );
    expect(mockSendVerificationEmail).toHaveBeenCalledWith(
      "jane@example.com",
      "verify-token-123"
    );
  });

  it("auto-verifies user and skips verification email when disabled", async () => {
    vi.stubEnv("ENABLE_EMAIL_VERIFICATION", "false");
    mockFindUniqueUser.mockResolvedValue(null);
    mockCreateUser.mockResolvedValue({
      id: "user_2",
      name: "John Doe",
      email: "john@example.com",
      createdAt: new Date("2026-01-01T00:00:00Z"),
    });

    const req = new Request("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "John Doe",
        email: "John@Example.com",
        password: "password123",
        confirmPassword: "password123",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(201);
    expect(body.requiresVerification).toBe(false);
    expect(body.message).toBe("Registration successful. You can now sign in.");
    expect(mockCreateUser).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          emailVerified: expect.any(Date),
        }),
      })
    );
    expect(mockGenerateVerificationToken).not.toHaveBeenCalled();
    expect(mockSendVerificationEmail).not.toHaveBeenCalled();
  });

  it("returns 409 and does not send email when user already exists", async () => {
    mockFindUniqueUser.mockResolvedValue({ id: "existing_user" });

    const req = new Request("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Jane Doe",
        email: "jane@example.com",
        password: "password123",
        confirmPassword: "password123",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(409);
    expect(body.error).toBe("A user with this email already exists");
    expect(mockGenerateVerificationToken).not.toHaveBeenCalled();
    expect(mockSendVerificationEmail).not.toHaveBeenCalled();
  });

  it("returns 400 when required fields are missing or invalid", async () => {
    const missingReq = new Request("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "jane@example.com" }),
    });
    const missingRes = await POST(missingReq);
    expect(missingRes.status).toBe(400);

    const mismatchReq = new Request("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "jane@example.com",
        password: "password123",
        confirmPassword: "differentPassword",
      }),
    });
    const mismatchRes = await POST(mismatchReq);
    expect(mismatchRes.status).toBe(400);

    const shortReq = new Request("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "jane@example.com",
        password: "short",
        confirmPassword: "short",
      }),
    });
    const shortRes = await POST(shortReq);
    expect(shortRes.status).toBe(400);
  });
});
