export type LinkFields = {
    originalUrl: string;
    title: string;
    shortCode: string;
};

export type ShortenResult =
    | {
          success: true;
          shortCode: string;
          /** Null when the link was saved to an account and never expires. */
          expiresInDays: number | null;
      }
    | { success: false; error: string };

export type LinkActionResult =
    | { success: true }
    | {
          success: false;
          error?: string;
          fieldErrors?: Partial<Record<keyof LinkFields, string>>;
      };
