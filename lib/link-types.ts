export type LinkFields = {
    originalUrl: string;
    title: string;
    shortCode: string;
};

export type LinkActionResult =
    | { success: true }
    | {
          success: false;
          error?: string;
          fieldErrors?: Partial<Record<keyof LinkFields, string>>;
      };
