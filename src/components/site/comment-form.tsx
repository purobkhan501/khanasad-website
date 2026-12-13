"use client";

import { useActionState, useEffect, useRef } from "react";
import type { Locale } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n";
import { submitComment, type FormState } from "@/actions/public";
import { Honeypot } from "@/components/site/honeypot";
import { SubmitButton } from "@/components/ui/submit-button";

const initial: FormState = { status: "idle" };

export function CommentForm({
  locale,
  articleId,
}: {
  locale: Locale;
  articleId: string;
}) {
  const dict = getDictionary(locale);
  const [state, formAction] = useActionState(submitComment, initial);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="relative mt-8 space-y-5 border-t border-line pt-8">
      <input type="hidden" name="articleId" value={articleId} />
      <Honeypot />
      <p className="eyebrow">{dict.article.commentFormTitle}</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="comment-name" className="mb-2 block font-ui text-[0.72rem] text-ink-soft">
            {dict.article.name} <span aria-hidden="true">*</span>
          </label>
          <input id="comment-name" name="name" type="text" required minLength={2} maxLength={80} autoComplete="name" className="field" />
        </div>
        <div>
          <label htmlFor="comment-email" className="mb-2 block font-ui text-[0.72rem] text-ink-soft">
            {dict.article.email} <span aria-hidden="true">*</span>
          </label>
          <input id="comment-email" name="email" type="email" required autoComplete="email" className="field" />
          <p className="mt-1.5 font-ui text-[0.65rem] text-muted">{dict.article.emailNote}</p>
        </div>
      </div>
      <div>
        <label htmlFor="comment-body" className="mb-2 block font-ui text-[0.72rem] text-ink-soft">
          {dict.article.comment} <span aria-hidden="true">*</span>
        </label>
        <textarea id="comment-body" name="body" required minLength={3} maxLength={3000} rows={4} className="field resize-y" />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton pendingLabel={dict.common.loading}>{dict.article.submitComment}</SubmitButton>
        <p className="font-ui text-[0.68rem] text-muted">{dict.article.commentNote}</p>
      </div>
      {state.status !== "idle" ? (
        <p
          role="status"
          aria-live="polite"
          className={`font-ui text-[0.8rem] ${state.status === "success" ? "text-olive" : "text-burgundy"}`}
        >
          {state.status === "success" ? dict.article.commentSuccess : dict.article.commentError}
        </p>
      ) : null}
    </form>
  );
}
