import { z } from "zod";

export const originalUrlSchema = z
    .string()
    .trim()
    .max(2048, "URL must be 2048 characters or fewer.")
    .pipe(
        z.url({
            protocol: /^https?$/,
            error: "Enter a full URL starting with http:// or https://.",
        }),
    );
