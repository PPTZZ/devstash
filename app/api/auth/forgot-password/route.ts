import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generatePasswordResetToken } from "@/lib/tokens";
import { sendPasswordResetEmail } from "@/lib/email";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GENERIC_SUCCESS_MESSAGE =
  "If an account with that email exists, we've sent a password reset link.";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: unknown };
    const rawEmail = typeof body.email === "string" ? body.email.trim() : "";

    if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 }
      );
    }

    const normalizedEmail = rawEmail.toLowerCase();

    const user = await db.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        email: true,
        passwordHash: true,
      },
    });

    // Only send reset emails for credentials accounts; return generic success otherwise to avoid enumeration
    if (user?.email && user.passwordHash) {
      const resetToken = await generatePasswordResetToken(user.email);
      await sendPasswordResetEmail(user.email, resetToken.token);
    }

    return NextResponse.json(
      { message: GENERIC_SUCCESS_MESSAGE },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in forgot-password route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
