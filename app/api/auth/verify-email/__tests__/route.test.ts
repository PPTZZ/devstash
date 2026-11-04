import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, POST } from "@/app/api/auth/verify-email/route";

const {
  mockFindUniqueToken,
  mockDeleteToken,
  mockFindUniqueUser,
  mockUpdateUser,
} = vi.hoisted(() => ({
  mockFindUniqueToken: vi.fn(),
  mockDeleteToken: vi.fn(),
  mockFindUniqueUser: vi.fn(),
  mockUpdateUser: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    verificationToken: {
      findUnique: mockFindUniqueToken,
      delete: mockDeleteToken,
    },
    user: {
      findUnique: mockFindUniqueUser,
      update: mockUpdateUser,
    },
  },
}));

describe("/api/auth/verify-email route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 when token is missing in POST body", async () => {
    const req = new Request("http://localhost:3000/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Verification token is required");
  });

  it("returns 400 when token does not exist", async () => {
    mockFindUniqueToken.mockResolvedValue(null);

    const req = new Request("http://localhost:3000/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "unknown-token" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Invalid or already used verification link");
  });

  it("deletes expired token and returns 400", async () => {
    mockFindUniqueToken.mockResolvedValue({
      identifier: "user@example.com",
      token: "expired-token",
      expires: new Date(Date.now() - 60_000),
    });
    mockDeleteToken.mockResolvedValue({});

    const req = new Request("http://localhost:3000/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "expired-token" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Verification link has expired");
    expect(mockDeleteToken).toHaveBeenCalledWith({
      where: {
        identifier_token: {
          identifier: "user@example.com",
          token: "expired-token",
        },
      },
    });
  });

  it("returns 404 when associated user is not found", async () => {
    mockFindUniqueToken.mockResolvedValue({
      identifier: "missing@example.com",
      token: "valid-token",
      expires: new Date(Date.now() + 60_000),
    });
    mockFindUniqueUser.mockResolvedValue(null);

    const req = new Request("http://localhost:3000/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "valid-token" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(404);
    expect(body.error).toBe("User account not found");
  });

  it("marks user emailVerified and deletes token on valid POST", async () => {
    mockFindUniqueToken.mockResolvedValue({
      identifier: "user@example.com",
      token: "valid-token",
      expires: new Date(Date.now() + 60_000),
    });
    mockFindUniqueUser.mockResolvedValue({
      id: "user_1",
      email: "user@example.com",
    });
    mockUpdateUser.mockResolvedValue({});
    mockDeleteToken.mockResolvedValue({});

    const req = new Request("http://localhost:3000/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "valid-token" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.message).toBe("Email verified successfully");
    expect(mockUpdateUser).toHaveBeenCalledWith({
      where: { id: "user_1" },
      data: { emailVerified: expect.any(Date) },
    });
    expect(mockDeleteToken).toHaveBeenCalledWith({
      where: {
        identifier_token: {
          identifier: "user@example.com",
          token: "valid-token",
        },
      },
    });
  });

  it("redirects to /sign-in?verified=true on valid GET request", async () => {
    mockFindUniqueToken.mockResolvedValue({
      identifier: "user@example.com",
      token: "valid-token",
      expires: new Date(Date.now() + 60_000),
    });
    mockFindUniqueUser.mockResolvedValue({
      id: "user_1",
      email: "user@example.com",
    });
    mockUpdateUser.mockResolvedValue({});
    mockDeleteToken.mockResolvedValue({});

    const req = new Request(
      "http://localhost:3000/api/auth/verify-email?token=valid-token",
      { method: "GET" }
    );

    const res = await GET(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/sign-in?verified=true"
    );
  });

  it("redirects to /verify-email with error query param on invalid GET request", async () => {
    mockFindUniqueToken.mockResolvedValue(null);

    const req = new Request(
      "http://localhost:3000/api/auth/verify-email?token=bad-token",
      { method: "GET" }
    );

    const res = await GET(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/verify-email?error=");
  });
});
