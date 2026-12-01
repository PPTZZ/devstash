import crypto from "crypto";
import { db } from "@/lib/db";

const VERIFICATION_TOKEN_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours
const PASSWORD_RESET_TOKEN_EXPIRY_MS = 60 * 60 * 1000; // 1 hour
export const PASSWORD_RESET_IDENTIFIER_PREFIX = "password-reset:";

export async function generateVerificationToken(email: string) {
  const normalizedEmail = email.toLowerCase().trim();
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + VERIFICATION_TOKEN_EXPIRY_MS);

  await db.verificationToken.deleteMany({
    where: { identifier: normalizedEmail },
  });

  const verificationToken = await db.verificationToken.create({
    data: {
      identifier: normalizedEmail,
      token,
      expires,
    },
  });

  return verificationToken;
}

export async function generatePasswordResetToken(email: string) {
  const normalizedEmail = email.toLowerCase().trim();
  // Prefix prevents collision with email verification tokens in the shared VerificationToken table
  const identifier = `${PASSWORD_RESET_IDENTIFIER_PREFIX}${normalizedEmail}`;
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + PASSWORD_RESET_TOKEN_EXPIRY_MS);

  await db.verificationToken.deleteMany({
    where: { identifier },
  });

  return db.verificationToken.create({
    data: {
      identifier,
      token,
      expires,
    },
  });
}

export function getEmailFromPasswordResetIdentifier(
  identifier: string
): string | null {
  if (!identifier.startsWith(PASSWORD_RESET_IDENTIFIER_PREFIX)) {
    return null;
  }

  const email = identifier.slice(PASSWORD_RESET_IDENTIFIER_PREFIX.length);
  return email || null;
}

export type PasswordResetTokenValidation =
  | {
      valid: true;
      email: string;
      record: { identifier: string; token: string; expires: Date };
    }
  | {
      valid: false;
      reason: "missing" | "invalid" | "expired";
      error: string;
    };

export async function validatePasswordResetToken(
  rawToken: string
): Promise<PasswordResetTokenValidation> {
  const token = rawToken.trim();
  if (!token) {
    return {
      valid: false,
      reason: "missing",
      error: "Missing password reset token. Please request a new reset link.",
    };
  }

  const record = await db.verificationToken.findUnique({
    where: { token },
  });

  const email = record
    ? getEmailFromPasswordResetIdentifier(record.identifier)
    : null;

  if (!record || !email) {
    return {
      valid: false,
      reason: "invalid",
      error: "Invalid or already used password reset link",
    };
  }

  if (record.expires < new Date()) {
    // Only expired tokens are deleted here; active tokens stay untouched on GET/SSR
    await db.verificationToken.deleteMany({
      where: {
        identifier: record.identifier,
        token: record.token,
      },
    });

    return {
      valid: false,
      reason: "expired",
      error: "Password reset link has expired. Please request a new one.",
    };
  }

  return { valid: true, email, record };
}
