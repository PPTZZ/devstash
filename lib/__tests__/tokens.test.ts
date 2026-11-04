import { describe, it, expect, vi, beforeEach } from "vitest";
import { generateVerificationToken } from "@/lib/tokens";

const { mockDeleteMany, mockCreate } = vi.hoisted(() => ({
  mockDeleteMany: vi.fn(),
  mockCreate: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    verificationToken: {
      deleteMany: mockDeleteMany,
      create: mockCreate,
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
