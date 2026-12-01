import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  generateVerificationToken,
  generatePasswordResetToken,
  getEmailFromPasswordResetIdentifier,
  validatePasswordResetToken,
} from "@/lib/tokens";

const { mockDeleteMany, mockCreate, mockFindUnique } = vi.hoisted(() => ({
  mockDeleteMany: vi.fn(),
  mockCreate: vi.fn(),
  mockFindUnique: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    verificationToken: {
      deleteMany: mockDeleteMany,
      create: mockCreate,
      findUnique: mockFindUnique,
    },
  },
}));

describe("generateVerificationToken", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("normalizes email, deletes old tokens, and creates a new 24h verification token", async () => {
    mockDeleteMany.mockResolvedValue({ count: 1 });
    mockCreate.mockImplementation(async ({ data }) => data);

    const before = Date.now();
    const result = await generateVerificationToken("  User@Example.com ");
    const after = Date.now();

    expect(mockDeleteMany).toHaveBeenCalledWith({
      where: { identifier: "user@example.com" },
    });

    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(result.identifier).toBe("user@example.com");
    expect(result.token).toMatch(/^[a-f0-9]{64}$/);

    const twentyFourHoursMs = 24 * 60 * 60 * 1000;
    expect(result.expires.getTime()).toBeGreaterThanOrEqual(
      before + twentyFourHoursMs
    );
    expect(result.expires.getTime()).toBeLessThanOrEqual(
      after + twentyFourHoursMs
    );
  });

  it("propagates database errors when token creation fails", async () => {
    mockDeleteMany.mockResolvedValue({ count: 0 });
    mockCreate.mockRejectedValue(new Error("Database connection error"));

    await expect(
      generateVerificationToken("user@example.com")
    ).rejects.toThrow("Database connection error");
  });
});

describe("generatePasswordResetToken", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("prefixes identifier, deletes old reset tokens, and creates a 1h token", async () => {
    mockDeleteMany.mockResolvedValue({ count: 1 });
    mockCreate.mockImplementation(async ({ data }) => data);

    const before = Date.now();
    const result = await generatePasswordResetToken("  User@Example.com ");
    const after = Date.now();

    expect(mockDeleteMany).toHaveBeenCalledWith({
      where: { identifier: "password-reset:user@example.com" },
    });
    expect(result.identifier).toBe("password-reset:user@example.com");
    expect(result.token).toMatch(/^[a-f0-9]{64}$/);

    const oneHourMs = 60 * 60 * 1000;
    expect(result.expires.getTime()).toBeGreaterThanOrEqual(before + oneHourMs);
    expect(result.expires.getTime()).toBeLessThanOrEqual(after + oneHourMs);
  });
});

describe("getEmailFromPasswordResetIdentifier", () => {
  it("extracts email from prefixed identifier and rejects non-prefixed identifiers", () => {
    expect(
      getEmailFromPasswordResetIdentifier("password-reset:user@example.com")
    ).toBe("user@example.com");
    expect(getEmailFromPasswordResetIdentifier("user@example.com")).toBeNull();
    expect(getEmailFromPasswordResetIdentifier("password-reset:")).toBeNull();
  });
});

describe("validatePasswordResetToken", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns missing when token is empty", async () => {
    const result = await validatePasswordResetToken("   ");
    expect(result).toEqual(
      expect.objectContaining({ valid: false, reason: "missing" })
    );
    expect(mockFindUnique).not.toHaveBeenCalled();
  });

  it("returns invalid for missing record or non-reset identifier", async () => {
    mockFindUnique.mockResolvedValueOnce(null);
    expect(await validatePasswordResetToken("unknown")).toEqual(
      expect.objectContaining({ valid: false, reason: "invalid" })
    );

    mockFindUnique.mockResolvedValueOnce({
      identifier: "user@example.com",
      token: "verify-tok",
      expires: new Date(Date.now() + 60_000),
    });
    expect(await validatePasswordResetToken("verify-tok")).toEqual(
      expect.objectContaining({ valid: false, reason: "invalid" })
    );
  });

  it("deletes expired token and returns expired", async () => {
    const record = {
      identifier: "password-reset:user@example.com",
      token: "expired-tok",
      expires: new Date(Date.now() - 60_000),
    };
    mockFindUnique.mockResolvedValue(record);
    mockDeleteMany.mockResolvedValue({ count: 1 });

    const result = await validatePasswordResetToken("expired-tok");
    expect(result).toEqual(
      expect.objectContaining({ valid: false, reason: "expired" })
    );
    expect(mockDeleteMany).toHaveBeenCalledWith({
      where: {
        identifier: "password-reset:user@example.com",
        token: "expired-tok",
      },
    });
  });

  it("returns valid with extracted email for an active reset token without deleting it", async () => {
    const record = {
      identifier: "password-reset:user@example.com",
      token: "active-tok",
      expires: new Date(Date.now() + 60_000),
    };
    mockFindUnique.mockResolvedValue(record);

    const result = await validatePasswordResetToken(" active-tok ");
    expect(result).toEqual({
      valid: true,
      email: "user@example.com",
      record,
    });
    expect(mockDeleteMany).not.toHaveBeenCalled();
  });
});
