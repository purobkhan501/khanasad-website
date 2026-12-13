"use client";

import { useActionState, useEffect, useRef } from "react";
import { Check } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n";
import { submitContact, type FormState } from "@/actions/public";
import { Honeypot } from "@/components/site/honeypot";
import { SubmitButton } from "@/components/ui/submit-button";

const initial: FormState = { status: "idle" };

export function ContactForm({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [state, formAction] = useActionState(submitContact, initial);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  const message =
    state.status === "success"
      ? dict.contact.success
      : state.status === "error"
        ? state.code === "rate"
          ? dict.contact.tooMany
          : state.code === "invalid"
            ? dict.contact.error
            : dict.contact.error
        : null;

  return (
    <form ref={formRef} action={formAction} className="relative space-y-6">
      <input type="hidden" name="locale" value={locale} />
      <Honeypot />

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="eyebrow mb-2 block">
            {dict.contact.name} <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={100}
            autoComplete="name"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="eyebrow mb-2 block">
            {dict.contact.email} <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="eyebrow mb-2 block">
          {dict.contact.subject} <span className="normal-case tracking-normal text-muted">({dict.common.optional})</span>
        </label>
        <input id="contact-subject" name="subject" type="text" maxLength={160} className="field" />
      </div>

      <div>
        <label htmlFor="contact-message" className="eyebrow mb-2 block">
          {dict.contact.message} <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={7}
          className="field resize-y"
        />
      </div>

      <div className="flex flex-wrap items-center gap-5">
        <SubmitButton pendingLabel={dict.contact.sending}>{dict.contact.send}</SubmitButton>
        <p className="font-ui text-[0.7rem] text-muted">{dict.contact.spamNote}</p>
      </div>

      {message ? (
        <p
          role="status"
          aria-live="polite"
          className={`flex items-start gap-2 font-ui text-[0.82rem] leading-relaxed ${
            state.status === "success" ? "text-olive" : "text-burgundy"
          }`}
        >
          {state.status === "success" ? <Check className="mt-0.5 h-4 w-4 shrink-0" /> : null}
          {message}
        </p>
      ) : null}
    </form>
  );
}
