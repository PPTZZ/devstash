"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Layers,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [invalidField, setInvalidField] = useState<
    "password" | "confirmPassword" | null
  >(null);
  const [isLoading, setIsLoading] = useState(false);

  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setInvalidField(null);

    if (!password) {
      setError("Password is required");
      setInvalidField("password");
      passwordRef.current?.focus();
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long");
      setInvalidField("password");
      passwordRef.current?.focus();
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setInvalidField("confirmPassword");
      confirmPasswordRef.current?.focus();
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          password,
          confirmPassword,
        }),
      });

      const data = (await response.json()) as {
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        setError(
          data.error ||
            "Unable to reset password. The link may be invalid or expired."
        );
        setIsLoading(false);
        return;
      }

      router.push("/sign-in?reset=true");
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  };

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
          Choose a new password
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter a new password for your DevStash account
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div
          id="reset-password-error"
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Reset Password Form */}
      <form
        onSubmit={handleSubmit}
        method="POST"
        noValidate
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="text-xs font-medium text-foreground"
          >
            New Password
          </label>
          <div className="relative">
            <Input
              ref={passwordRef}
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="new-password"
              minLength={8}
              enterKeyHint="next"
              aria-invalid={invalidField === "password"}
              aria-describedby={
                error
                  ? "password-constraints reset-password-error"
                  : "password-constraints"
              }
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) {
                  setError(null);
                  setInvalidField(null);
                }
              }}
              disabled={isLoading}
              className="h-9 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              disabled={isLoading}
              className="absolute inset-y-0 right-0 flex items-center px-2.5 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring rounded-r-md cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          <p
            id="password-constraints"
            className="text-xs text-muted-foreground"
          >
            Must be at least 8 characters.
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="confirmPassword"
            className="text-xs font-medium text-foreground"
          >
            Confirm New Password
          </label>
          <div className="relative">
            <Input
              ref={confirmPasswordRef}
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="new-password"
              minLength={8}
              enterKeyHint="done"
              aria-invalid={invalidField === "confirmPassword"}
              aria-describedby={error ? "reset-password-error" : undefined}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (error) {
                  setError(null);
                  setInvalidField(null);
                }
              }}
              disabled={isLoading}
              className="h-9 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-pressed={showConfirmPassword}
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              disabled={isLoading}
              className="absolute inset-y-0 right-0 flex items-center px-2.5 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring rounded-r-md cursor-pointer"
            >
              {showConfirmPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isLoading}
          className="w-full font-semibold cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Resetting password...</span>
            </>
          ) : (
            <span>Reset password</span>
          )}
        </Button>
      </form>

      {/* Footer Links */}
      <p className="text-center text-xs text-muted-foreground">
        Need a new link?{" "}
        <Link
          href="/forgot-password"
          className="font-semibold text-primary hover:underline underline-offset-4"
        >
          Request another
        </Link>{" "}
        or{" "}
        <Link
          href="/sign-in"
          className="font-semibold text-primary hover:underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
