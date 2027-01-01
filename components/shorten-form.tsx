"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { shortenUrl } from "@/app/actions";
import { CopyButton } from "@/components/copy-button";
import { ShareButton } from "@/components/share-button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

type ShortLink = { url: string; expiresInDays: number | null };

export function ShortenForm() {
  const id = useId();
  const [shortLink, setShortLink] = useState<ShortLink>();
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const originalUrl = String(new FormData(event.currentTarget).get("originalUrl"));
    setShortLink(undefined);
    setError(undefined);

    startTransition(async () => {
      try {
        const result = await shortenUrl({ originalUrl });
        if (result.success) {
          setShortLink({
            url: `${window.location.origin}/${result.shortCode}`,
            expiresInDays: result.expiresInDays,
          });
        } else {
          setError(result.error);
        }
      } catch {
        setError("Something went wrong. Please try again.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-3 text-left">
      <form onSubmit={handleSubmit}>
        <Field data-invalid={error ? true : undefined}>
          <FieldLabel className="sr-only" htmlFor={`${id}-url`}>
            Long URL
          </FieldLabel>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              aria-invalid={error ? true : undefined}
              className="h-9"
              id={`${id}-url`}
              maxLength={2048}
              name="originalUrl"
              placeholder="https://example.com/a-very-long-link"
              required
              type="url"
            />
            <Button disabled={isPending} size="lg" type="submit">
              {isPending && <Spinner data-icon="inline-start" />}
              Shorten link
            </Button>
          </div>
          <FieldError>{error}</FieldError>
        </Field>
      </form>
      {shortLink && (
        <Alert>
          <AlertTitle>
            <a
              className="block truncate font-mono"
              href={shortLink.url}
              rel="noreferrer"
              target="_blank"
            >
              {shortLink.url}
            </a>
          </AlertTitle>
          <AlertDescription>
            {shortLink.expiresInDays
              ? `This link expires in ${shortLink.expiresInDays} days.`
              : "Saved to your dashboard."}
          </AlertDescription>
          <div className="col-start-1 mt-2 flex gap-2">
            <CopyButton url={shortLink.url} />
            <ShareButton url={shortLink.url} />
          </div>
        </Alert>
      )}
    </div>
  );
}
