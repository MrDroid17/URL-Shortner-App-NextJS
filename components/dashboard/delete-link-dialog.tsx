"use client";

import { Trash2 } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteLink } from "@/app/dashboard/actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";

export function DeleteLinkDialog({
  id,
  shortCode,
  returnToDashboard,
}: {
  id: number;
  shortCode: string;
  returnToDashboard?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    setError(undefined);
  }

  function handleDelete() {
    setError(undefined);
    startTransition(async () => {
      try {
        const result = await deleteLink({ id, returnToDashboard });
        if (result.success) setOpen(false);
        else setError(result.error);
      } catch (error) {
        // The action's redirect arrives as a thrown error, which Next.js has to see.
        // Close first, because Next.js keeps the page being left alive.
        setOpen(false);
        unstable_rethrow(error);
        setOpen(true);
        setError("Something went wrong. Please try again.");
      }
    });
  }

  return (
    <AlertDialog onOpenChange={handleOpenChange} open={open}>
      <AlertDialogTrigger
        render={
          <Button aria-label={`Delete link ${shortCode}`} size="icon-lg" variant="ghost" />
        }
      >
        <Trash2 aria-hidden="true" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete /{shortCode}?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes the link and its click history. It can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <FieldError>{error}</FieldError>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={isPending} onClick={handleDelete} variant="destructive">
            {isPending && <Spinner data-icon="inline-start" />}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
