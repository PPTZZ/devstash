import React from "react";
import Link from "next/link";
import { Layers, AlertCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { validatePasswordResetToken } from "@/lib/tokens";
import { ResetPasswordForm } from "./ResetPasswordForm";

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  const rawToken = Array.isArray(token) ? token[0] ?? "" : token ?? "";
  const validation = await validatePasswordResetToken(rawToken);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 text-foreground">
      {validation.valid ? (
        <ResetPasswordForm token={validation.record.token} />
      ) : (
        <div className="w-full max-w-md space-y-6 rounded-2xl border border-border/60 bg-card/40 p-6 sm:p-8 shadow-xl backdrop-blur">
          <div className="flex flex-col items-center space-y-2 text-center">
            <div className="flex items-center gap-2 font-semibold text-foreground tracking-tight">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <Layers className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold">DevStash</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground pt-2">
              Reset password
            </h1>
          </div>

          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-3 text-xs font-medium text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{validation.error}</span>
          </div>

          <div className="flex flex-col gap-2">
            <Link
              href="/forgot-password"
              className={cn(buttonVariants({ size: "lg" }), "w-full font-semibold")}
            >
              Request new reset link
            </Link>
            <p className="text-center text-xs text-muted-foreground pt-1">
              Remember your password?{" "}
              <Link
                href="/sign-in"
                className="font-semibold text-primary hover:underline underline-offset-4"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
