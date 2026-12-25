"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { updateProfileAction, type AuthActionState } from "@/app/actions/auth";

export function ProfileForm({
  name,
  company,
  jobTitle,
  bio,
  website,
  marketingOptIn,
}: {
  name: string;
  company: string | null;
  jobTitle: string | null;
  bio: string | null;
  website: string | null;
  marketingOptIn: boolean;
}) {
  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(
    updateProfileAction,
    {},
  );
  const toast = useToast();

  useEffect(() => {
    if (state.success) toast.push({ title: "Profile updated", description: state.success });
    if (state.error) toast.push({ title: "Could not update profile", description: state.error, variant: "error" });
  }, [state.success, state.error, toast]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Full name" htmlFor="settings-name" error={state.error}>
          <Input id="settings-name" name="name" defaultValue={name} required minLength={2} maxLength={80} />
        </Field>
        <Field label="Company" htmlFor="settings-company" hint="optional">
          <Input id="settings-company" name="company" defaultValue={company ?? ""} maxLength={80} />
        </Field>
        <Field label="Job title" htmlFor="settings-role" hint="optional">
          <Input id="settings-role" name="jobTitle" defaultValue={jobTitle ?? ""} maxLength={80} />
        </Field>
        <Field label="Website" htmlFor="settings-website" hint="optional">
          <Input id="settings-website" name="website" type="url" defaultValue={website ?? ""} placeholder="https://" maxLength={120} />
        </Field>
      </div>
      <Field label="Bio" htmlFor="settings-bio" hint="optional">
        <Textarea id="settings-bio" name="bio" defaultValue={bio ?? ""} maxLength={400} placeholder="A short note about your work." />
      </Field>
      <label className="flex items-start gap-2.5 text-[13px] leading-relaxed text-ink/65">
        <Checkbox name="marketingOptIn" defaultChecked={marketingOptIn} />
        <span>
          Email me about product updates and new releases. Transactional emails (orders, receipts,
          security) are always sent.
        </span>
      </label>
      <Button type="submit" loading={pending}>
        Save changes
      </Button>
    </form>
  );
}
