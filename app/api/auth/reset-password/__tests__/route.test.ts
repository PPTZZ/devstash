import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "@/app/api/auth/reset-password/route";

const {
  mockFindUniqueToken,
  mockDeleteToken,
  mockDeleteManyToken,
  mockFindUniqueUser,
  mockUpdateUser,
  mockTransaction,
  mockHash,
} = vi.hoisted(() => ({
  mockFindUniqueToken: vi.fn(),
  mockDeleteToken: vi.fn(),
  mockDeleteManyToken: vi.fn(),
  mockFindUniqueUser: vi.fn(),
  mockUpdateUser: vi.fn(),
  mockTransaction: vi.fn(),
  mockHash: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    verificationToken: {
      findUnique: mockFindUniqueToken,
      delete: mockDeleteToken,
      deleteMany: mockDeleteManyToken,
    },
    user: {
      findUnique: mockFindUniqueUser,
      update: mockUpdateUser,
    },
    $transaction: mockTransaction,
  },
}));

vi.mock("bcryptjs", () => ({
  default: {
    hash: mockHash,
  },
}));

describe("POST /api/auth/reset-password", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTransaction.mockImplementation(async (ops: Promise<unknown>[]) =>
      Promise.all(ops)
    );
  });

  it("returns 400 when password is too short or does not match", async () => {
    const shortReq = new Request("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: "tok",
        password: "short",
        confirmPassword: "short",
      }),
    });

    const shortRes = await POST(shortReq);
    expect(shortRes.status).toBe(400);

    const mismatchReq = new Request(
      "http://localhost:3000/api/auth/reset-password",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: "tok",
          password: "newpassword123",
          confirmPassword: "differentpassword",
        }),
      }
    );

    const mismatchRes = await POST(mismatchReq);
    expect(mismatchRes.status).toBe(400);
  });

  it("rejects email verification tokens that lack the password-reset prefix", async () => {
    mockFindUniqueToken.mockResolvedValue({
      identifier: "user@example.com",
      token: "email-verify-token",
      expires: new Date(Date.now() + 60_000),
    });

    const req = new Request("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: "email-verify-token",
        password: "newpassword123",
        confirmPassword: "newpassword123",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Invalid or already used password reset link");
    expect(mockUpdateUser).not.toHaveBeenCalled();
  });

  it("deletes expired reset token and returns 400", async () => {
    mockFindUniqueToken.mockResolvedValue({
      identifier: "password-reset:user@example.com",
      token: "expired-token",
      expires: new Date(Date.now() - 60_000),
    });
    mockDeleteManyToken.mockResolvedValue({ count: 1 });

    const req = new Request("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: "expired-token",
        password: "newpassword123",
        confirmPassword: "newpassword123",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toContain("expired");
    expect(mockDeleteManyToken).toHaveBeenCalledWith({
      where: {
        identifier: "password-reset:user@example.com",
        token: "expired-token",
      },
    });
  });

  it("updates passwordHash and deletes token atomically on valid reset", async () => {
    mockFindUniqueToken.mockResolvedValue({
      identifier: "password-reset:user@example.com",
      token: "valid-reset-token",
      expires: new Date(Date.now() + 60_000),
    });
    mockFindUniqueUser.mockResolvedValue({ id: "user_1" });
    mockHash.mockResolvedValue("new_hashed_password");
    mockUpdateUser.mockResolvedValue({});
    mockDeleteToken.mockResolvedValue({});

    const req = new Request("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: "valid-reset-token",
        password: "newpassword123",
        confirmPassword: "newpassword123",
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.message).toBe(
      "Password reset successfully. You can now sign in."
    );
    expect(mockHash).toHaveBeenCalledWith("newpassword123", 12);
    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(mockUpdateUser).toHaveBeenCalledWith({
      where: { id: "user_1" },
      data: { passwordHash: "new_hashed_password" },
    });
    expect(mockDeleteToken).toHaveBeenCalledWith({
      where: {
        identifier_token: {
          identifier: "password-reset:user@example.com",
          token: "valid-reset-token",
        },
      },
    });
  });
});
