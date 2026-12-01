import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const DEFAULT_FROM_EMAIL = "DevStash <onboarding@resend.dev>";

function getAppBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXTAUTH_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

export async function sendVerificationEmail(email: string, token: string) {
  const baseUrl = getAppBaseUrl();
  const verificationUrl = `${baseUrl}/verify-email?token=${encodeURIComponent(token)}`;
  const fromEmail = process.env.RESEND_FROM_EMAIL || DEFAULT_FROM_EMAIL;

  const { data, error } = await resend.emails.send({
    from: fromEmail,
    to: [email],
    subject: "Verify your DevStash email address",
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; background-color: #09090b; color: #fafafa; border-radius: 16px; border: 1px solid #27272a;">
        <div style="margin-bottom: 24px;">
          <span style="font-size: 20px; font-weight: 700; color: #fafafa; letter-spacing: -0.02em;">DevStash</span>
        </div>
        <h1 style="font-size: 22px; font-weight: 700; color: #fafafa; margin: 0 0 12px;">
          Verify your email address
        </h1>
        <p style="font-size: 14px; line-height: 1.6; color: #a1a1aa; margin: 0 0 24px;">
          Thanks for signing up for DevStash! Please click the button below to verify your email address and activate your account.
        </p>
        <div style="margin: 0 0 24px;">
          <a
            href="${verificationUrl}"
            style="display: inline-block; background-color: #fafafa; color: #09090b; font-size: 14px; font-weight: 600; text-decoration: none; padding: 10px 20px; border-radius: 8px;"
          >
            Verify Email Address
          </a>
        </div>
        <p style="font-size: 12px; line-height: 1.5; color: #71717a; margin: 0 0 8px;">
          Or copy and paste this link into your browser:
        </p>
        <p style="font-size: 12px; line-height: 1.5; color: #a1a1aa; word-break: break-all; margin: 0 0 24px;">
          <a href="${verificationUrl}" style="color: #60a5fa; text-decoration: underline;">${verificationUrl}</a>
        </p>
        <hr style="border: 0; border-top: 1px solid #27272a; margin: 24px 0;" />
        <p style="font-size: 12px; color: #71717a; margin: 0;">
          This verification link will expire in 24 hours. If you did not create a DevStash account, you can safely ignore this email.
        </p>
      </div>
    `,
  });

  if (error) {
    throw new Error(error.message || "Failed to send verification email");
  }

  return data;
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const baseUrl = getAppBaseUrl();
  const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(token)}`;
  const fromEmail = process.env.RESEND_FROM_EMAIL || DEFAULT_FROM_EMAIL;

  const { data, error } = await resend.emails.send({
    from: fromEmail,
    to: [email],
    subject: "Reset your DevStash password",
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; background-color: #09090b; color: #fafafa; border-radius: 16px; border: 1px solid #27272a;">
        <div style="margin-bottom: 24px;">
          <span style="font-size: 20px; font-weight: 700; color: #fafafa; letter-spacing: -0.02em;">DevStash</span>
        </div>
        <h1 style="font-size: 22px; font-weight: 700; color: #fafafa; margin: 0 0 12px;">
          Reset your password
        </h1>
        <p style="font-size: 14px; line-height: 1.6; color: #a1a1aa; margin: 0 0 24px;">
          We received a request to reset your DevStash password. Click the button below to choose a new password.
        </p>
        <div style="margin: 0 0 24px;">
          <a
            href="${resetUrl}"
            style="display: inline-block; background-color: #fafafa; color: #09090b; font-size: 14px; font-weight: 600; text-decoration: none; padding: 10px 20px; border-radius: 8px;"
          >
            Reset Password
          </a>
        </div>
        <p style="font-size: 12px; line-height: 1.5; color: #71717a; margin: 0 0 8px;">
          Or copy and paste this link into your browser:
        </p>
        <p style="font-size: 12px; line-height: 1.5; color: #a1a1aa; word-break: break-all; margin: 0 0 24px;">
          <a href="${resetUrl}" style="color: #60a5fa; text-decoration: underline;">${resetUrl}</a>
        </p>
        <hr style="border: 0; border-top: 1px solid #27272a; margin: 24px 0;" />
        <p style="font-size: 12px; color: #71717a; margin: 0;">
          This password reset link will expire in 1 hour. If you did not request a password reset, you can safely ignore this email.
        </p>
      </div>
    `,
  });

  if (error) {
    throw new Error(error.message || "Failed to send password reset email");
  }

  return data;
}
