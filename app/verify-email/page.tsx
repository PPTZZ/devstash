"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Layers, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const urlError = searchParams.get("error");

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    urlError ? "error" : token ? "loading" : "error"
  );
  const [message, setMessage] = useState<string>(
    urlError ||
      (token
        ? "Verifying your email address..."
        : "Missing verification token. Please use the link from your email.")
  );

  const hasVerifiedRef = useRef(false);

  useEffect(() => {
    if (!token || urlError || hasVerifiedRef.current) {
      return;
    }

    hasVerifiedRef.current = true;

    async function verify() {
      try {
        const response = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token }),
        });

        const data = (await response.json()) as {
          message?: string;
          error?: string;
        };

        if (!response.ok) {
          setStatus("error");
          setMessage(
            data.error || "Unable to verify your email. The link may have expired."
          );
          return;
        }

        setStatus("success");
        setMessage(
          data.message ||
            "Your email address has been verified. You can now sign in to your account."
        );
      } catch {
        setStatus("error");
        setMessage("An unexpected error occurred while verifying your email.");
      }
    }

    verify();
  }, [token, urlError]);

  return (
    <div className="w-full max-w-md space-y-6 rounded-2xl border border-border/60 bg-card/40 p-6 sm:p-8 shadow-xl backdrop-blur">
      {/* Header */}
      <div className="flex flex-col items-center space-y-2 text-center">
        <div className="flex items-center gap-2 font-semibold text-foreground tracking-tight">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Layers className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold">DevStash</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground pt-2">
          Email Verification
        </h1>
        <p className="text-sm text-muted-foreground">
          Confirming your developer account email
        </p>
      </div>

      {/* Status Display */}
      {status === "loading" && (
        <div className="flex flex-col items-center justify-center space-y-3 py-6 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
      )}

      {status === "success" && (
        <div className="space-y-5">
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-3 text-xs font-medium text-emerald-400"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{message}</span>
          </div>

          <Button
            render={<Link href="/sign-in?verified=true" />}
            size="lg"
            className="w-full font-semibold cursor-pointer"
          >
            Continue to Sign In
          </Button>
        </div>
      )}

      {status === "error" && (
        <div className="space-y-5">
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-3 text-xs font-medium text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{message}</span>
          </div>

          <div className="flex flex-col gap-2">
            <Button
              render={<Link href="/sign-in" />}
              size="lg"
              className="w-full font-semibold cursor-pointer"
            >
              Back to Sign In
            </Button>
            <p className="text-center text-xs text-muted-foreground pt-1">
              Need a new account?{" "}
              <Link
                href="/register"
                className="font-semibold text-primary hover:underline underline-offset-4"
              >
                Register
              </Link>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 text-foreground">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-2xl border border-border/60 bg-card/40 p-8 text-center text-sm text-muted-foreground">
            Loading...
          </div>
        }
      >
        <VerifyEmailContent />
      </Suspense>
    </main>
  );
}
