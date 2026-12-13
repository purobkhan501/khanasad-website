"use client";

import { useActionState, useEffect, useRef } from "react";
import { Check } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n";
import { subscribeNewsletter, type FormState } from "@/actions/public";
import { Honeypot } from "@/components/site/honeypot";
import { SubmitButton } from "@/components/ui/submit-button";

const initial: FormState = { status: "idle" };

export function NewsletterForm({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const dict = getDictionary(locale);
  const [state, formAction] = useActionState(subscribeNewsletter, initial);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  const message =
    state.status === "success"
      ? state.code === "already"
        ? dict.newsletter.already
        : dict.newsletter.success
      : state.status === "error"
        ? state.code === "rate"
          ? dict.contact.tooMany
          : state.code === "invalid"
            ? dict.newsletter.emailInvalid
            : dict.newsletter.error
        : null;

  return (
    <div className={compact ? "" : "w-full"}>
      <form ref={formRef} action={formAction} className="relative" noValidate={false}>
        <input type="hidden" name="locale" value={locale} />
        <Honeypot />
        <div className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor={`newsletter-email-${compact ? "compact" : "full"}`} className="sr-only">
            {dict.newsletter.placeholder}
          </label>
          <input
            id={`newsletter-email-${compact ? "compact" : "full"}`}
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={dict.newsletter.placeholder}
            className="field h-12 flex-1 border-ink/25 bg-paper/60 sm:min-w-0"
          />
          <SubmitButton pendingLabel={dict.common.loading} className="h-12 shrink-0 px-6">
            {dict.newsletter.submit}
          </SubmitButton>
        </div>
        <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-[0.78rem] leading-relaxed text-muted">
          <input
            type="checkbox"
            name="consent"
            required
            className="mt-1 h-3.5 w-3.5 shrink-0 accent-[rgb(var(--burgundy))]"
          />
          <span>{dict.newsletter.consent}</span>
        </label>
      </form>
      {message ? (
        <p
          role="status"
          aria-live="polite"
          className="mt-4 flex items-start gap-2 font-ui text-[0.8rem] text-olive"
        >
          {state.status === "success" ? <Check className="mt-0.5 h-4 w-4 shrink-0" /> : null}
          {message}
        </p>
      ) : null}
    </div>
  );
}
