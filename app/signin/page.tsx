"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConvexError } from "convex/values";

export default function SignIn() {
  const { signIn } = useAuthActions();
  const [flow, setFlow] = useState<"signIn" | "signUp">("signIn");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  return (
    <div className="flex flex-col gap-8 w-96 mx-auto h-screen justify-center items-center">
      <p>Log in to see the numbers</p>
      <form
        className="flex flex-col gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          setSubmitting(true);
          setError(null);

          const formData = new FormData(e.target as HTMLFormElement);
          formData.set("flow", flow);

          console.log("About to call signIn with flow:", flow);

          try {
            const result = await signIn("password", formData);
              router.push("/");
          } catch (error) {
            let errorMessage = (error as Error).message as string;

            if (errorMessage.includes("Invalid password")) {
              setError("Invalid password. It must be at least 8 characters long, with at least one number, one uppercase letter and one lowercase letter.");
            } else if (errorMessage.includes("InvalidSecret")) {
              setError("Please check your credentials and try again.");
            } else if (errorMessage.includes("InvalidAccountId")) {
              setError("Invalid email. Maybe you want to sign up?");
            } else {
              setError(errorMessage);
            }
          } finally {
            setSubmitting(false);
          }
        }}
      >
        <input
          className="bg-background text-foreground rounded-md p-2 border-2 border-slate-200 dark:border-slate-800"
          type="email"
          name="email"
          placeholder="Email"
          required
          disabled={submitting}
        />
        <input
          className="bg-background text-foreground rounded-md p-2 border-2 border-slate-200 dark:border-slate-800"
          type="password"
          name="password"
          placeholder="Password"
          required
          disabled={submitting}
        />
        <button
          className="bg-foreground text-background rounded-md p-2 disabled:opacity-50"
          type="submit"
          disabled={submitting}
        >
          {submitting ? "Loading..." : flow === "signIn" ? "Sign in" : "Sign up"}
        </button>
        <div className="flex flex-row gap-2">
          <span>
            {flow === "signIn"
              ? "Don't have an account?"
              : "Already have an account?"}
          </span>
          <span
            className="text-foreground underline hover:no-underline cursor-pointer"
            onClick={() => {
              setFlow(flow === "signIn" ? "signUp" : "signIn");
              setError(null);
            }}
          >
            {flow === "signIn" ? "Sign up instead" : "Sign in instead"}
          </span>
        </div>
        {error && (
          <div className="bg-red-500/20 border-2 border-red-500/50 rounded-md p-2">
            <p className="text-foreground font-mono text-xs">
              Error: {error}
            </p>
          </div>
        )}
      </form>
    </div>
  );
}
