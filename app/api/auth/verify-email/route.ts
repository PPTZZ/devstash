import { NextResponse } from "next/server";
import { db } from "@/lib/db";

async function verifyToken(token: string): Promise<{
  success: boolean;
  error?: string;
  status: number;
}> {
  if (!token || typeof token !== "string") {
    return {
      success: false,
      error: "Verification token is required",
      status: 400,
    };
  }

  const existingToken = await db.verificationToken.findUnique({
    where: { token },
  });

  if (!existingToken) {
    return {
      success: false,
      error: "Invalid or already used verification link",
      status: 400,
    };
  }

  if (existingToken.expires < new Date()) {
    await db.verificationToken.delete({
      where: {
        identifier_token: {
          identifier: existingToken.identifier,
          token: existingToken.token,
        },
      },
    });

    return {
      success: false,
      error: "Verification link has expired",
      status: 400,
    };
  }

  const user = await db.user.findUnique({
    where: { email: existingToken.identifier },
  });

  if (!user) {
    return {
      success: false,
      error: "User account not found",
      status: 404,
    };
  }

  await db.user.update({
    where: { id: user.id },
    data: {
      emailVerified: new Date(),
    },
  });

  await db.verificationToken.delete({
    where: {
      identifier_token: {
        identifier: existingToken.identifier,
        token: existingToken.token,
      },
    },
  });

  return {
    success: true,
    status: 200,
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { token?: string };
    const result = await verifyToken(body.token || "");

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(
      { message: "Email verified successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error verifying email:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const token = searchParams.get("token") || "";

  const result = await verifyToken(token);

  if (!result.success) {
    const errorUrl = new URL("/verify-email", origin);
    errorUrl.searchParams.set("error", result.error || "Verification failed");
    return NextResponse.redirect(errorUrl);
  }

  return NextResponse.redirect(new URL("/sign-in?verified=true", origin));
}
