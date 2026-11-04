import crypto from "crypto";
import { db } from "@/lib/db";

const VERIFICATION_TOKEN_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours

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
