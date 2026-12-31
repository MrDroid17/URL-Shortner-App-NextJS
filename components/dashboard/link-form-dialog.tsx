"use client";

import { Pencil, Plus } from "lucide-react";
import { useId, useState, useTransition, type FormEvent } from "react";
import { createLink, updateLink } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { LinkActionResult, LinkFields } from "@/lib/link-types";

type EditableLink = {
  id: number;
  originalUrl: string;
  title: string | null;
  shortCode: string;
};

type Failure = Extract<LinkActionResult, { success: false }>;

function LinkForm({ link, onSuccess }: { link?: EditableLink; onSuccess: () => void }) {
  const id = useId();
  const [failure, setFailure] = useState<Failure>();
  const [isPending, startTransition] = useTransition();
  const errors = failure?.fieldErrors;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values: LinkFields = {
      originalUrl: String(formData.get("originalUrl")),
      title: String(formData.get("title")),
      shortCode: String(formData.get("shortCode")),
    };
    setFailure(undefined);

    startTransition(async () => {
      try {
        const result = link
          ? await updateLink({ id: link.id, ...values })
          : await createLink(values);

        if (result.success) onSuccess();
        else setFailure(result);
      } catch {
        setFailure({ success: false, error: "Something went wrong. Please try again." });
      }
    });
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <FieldGroup>
        <Field data-invalid={errors?.originalUrl ? true : undefined}>
          <FieldLabel htmlFor={`${id}-url`}>Destination URL</FieldLabel>
          <Input
            aria-invalid={errors?.originalUrl ? true : undefined}
            defaultValue={link?.originalUrl}
            id={`${id}-url`}
            maxLength={2048}
            name="originalUrl"
            placeholder="https://example.com/a-very-long-link"
            required
            type="url"
          />
          <FieldError>{errors?.originalUrl}</FieldError>
        </Field>
        <Field data-invalid={errors?.title ? true : undefined}>
          <FieldLabel htmlFor={`${id}-title`}>Title (optional)</FieldLabel>
          <Input
            aria-invalid={errors?.title ? true : undefined}
            defaultValue={link?.title ?? ""}
            id={`${id}-title`}
            maxLength={255}
            name="title"
          />
          <FieldError>{errors?.title}</FieldError>
        </Field>
        <Field data-invalid={errors?.shortCode ? true : undefined}>
          <FieldLabel htmlFor={`${id}-code`}>
            {link ? "Short code" : "Custom short code (optional)"}
          </FieldLabel>
          <Input
            aria-invalid={errors?.shortCode ? true : undefined}
            autoCapitalize="none"
            autoComplete="off"
            defaultValue={link?.shortCode}
            id={`${id}-code`}
            maxLength={32}
            name="shortCode"
            required={Boolean(link)}
            spellCheck={false}
          />
          <FieldDescription>
            {link
              ? "Changing this breaks links you've already shared."
              : "Leave blank to generate one."}
          </FieldDescription>
          <FieldError>{errors?.shortCode}</FieldError>
        </Field>
        <FieldError>{failure?.error}</FieldError>
      </FieldGroup>
      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
        <Button disabled={isPending} type="submit">
          {isPending && <Spinner data-icon="inline-start" />}
          {link ? "Save changes" : "Create link"}
        </Button>
      </DialogFooter>
    </form>
  );
}

/** Creates a link, or edits `link` when one is given. */
export function LinkFormDialog({ link }: { link?: EditableLink }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      {link ? (
        <DialogTrigger
          render={
            <Button
              aria-label={`Edit link ${link.shortCode}`}
              size="icon-lg"
              variant="ghost"
            />
          }
        >
          <Pencil aria-hidden="true" />
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button size="lg" />}>
          <Plus aria-hidden="true" data-icon="inline-start" />
          New link
        </DialogTrigger>
      )}
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{link ? "Edit link" : "Create a link"}</DialogTitle>
          <DialogDescription>
            {link
              ? "Update where this link goes and how it's labelled."
              : "Paste a long URL to turn it into a short link."}
          </DialogDescription>
        </DialogHeader>
        <LinkForm link={link} onSuccess={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
