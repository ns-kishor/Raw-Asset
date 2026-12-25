"use client";

import { useActionState, useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { requestAccountDeletionAction, type AuthActionState } from "@/app/actions/auth";

export function DangerZoneForm() {
  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(
    requestAccountDeletionAction,
    {},
  );
  const [confirm, setConfirm] = useState("");
  const toast = useToast();

  useEffect(() => {
    if (state.error) toast.push({ title: "Request not submitted", description: state.error, variant: "error" });
  }, [state.error, toast]);

  return (
    <form action={formAction} className="space-y-3">
      <div className="flex items-start gap-2.5 rounded-xl border border-[#f0cdc9] bg-[#fdf4f3] p-3.5 text-xs leading-relaxed text-[#8a2f23]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Requesting deletion schedules your account for removal. Purchased files remain downloadable
          until the request is processed. This cannot be undone by you.
        </span>
      </div>
      <Field
        htmlFor="delete-confirm"
        label="Type DELETE to confirm"
        error={state.error}
      >
        <Input
          id="delete-confirm"
          name="confirm"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          placeholder="DELETE"
          autoComplete="off"
        />
      </Field>
      <Button type="submit" variant="danger" loading={pending} disabled={confirm !== "DELETE"}>
        Request account deletion
      </Button>
    </form>
  );
}
