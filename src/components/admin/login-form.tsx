"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { signIn } from "@/actions/auth";
import { initialAdminFormState } from "@/lib/admin/types";
import { AdminSubmitButton } from "@/components/admin/submit-button";

export function LoginForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(signIn, initialAdminFormState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="next" value={next} />

      <div>
        <label htmlFor="admin-email" className="admin-label">
          Email address
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          required
          autoComplete="username"
          autoFocus
          className="admin-input"
          placeholder="editor@example.com"
        />
      </div>

      <div>
        <label htmlFor="admin-password" className="admin-label">
          Password
        </label>
        <div className="relative">
          <input
            id="admin-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            className="admin-input pr-11"
            placeholder="••••••••••••"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-0 top-0 inline-flex h-full w-10 items-center justify-center text-[#8a8170] transition-colors hover:text-[#1b1a16]"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {state.status === "error" ? (
        <p role="alert" className="border-l-2 border-[#6e2b2f] bg-[#f5e8e8] px-3 py-2 text-[0.8rem] leading-relaxed text-[#6e2b2f]">
          {state.message}
        </p>
      ) : null}

      <AdminSubmitButton pendingLabel="Signing in…" className="w-full">
        <LockKeyhole className="h-4 w-4" strokeWidth={1.5} />
        Sign in to the archive
      </AdminSubmitButton>

      <div className="flex items-center justify-between border-t border-[#e3d9c8] pt-4 text-[0.7rem] text-[#8a8170]">
        <Link href="/bn" className="inline-flex items-center gap-1.5 transition-colors hover:text-[#1b1a16]">
          <ArrowLeft className="h-3.5 w-3.5" /> Public site
        </Link>
        <span>Secure session · 7 days</span>
      </div>
    </form>
  );
}
