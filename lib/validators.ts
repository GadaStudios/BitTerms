import z from "zod";

export const searchFilterSchema = z.object({
  term: z.string().min(1).max(50),
});

export type SearchFilterProps = z.infer<typeof searchFilterSchema>;

/** Payload accepted by /api/search (fire-and-forget analytics). */
export const searchEventSchema = z.object({
  term: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .transform((value) => value.toLowerCase()),
  slug: z
    .string()
    .trim()
    .max(96)
    .optional()
    .transform((value) => value ?? ""),
});

export type SearchEvent = z.infer<typeof searchEventSchema>;

export type SuggestValidationMessages = {
  name_min?: string;
  name_max?: string;
  author_max?: string;
  definition_max?: string;
  technical_min?: string;
  technical_max?: string;
};

export const getSuggestFormSchema = (dictionary?: SuggestValidationMessages) =>
  z.object({
    author: z
      .string()
      .max(50, dictionary?.author_max)
      .optional()
      .or(z.literal("")),
    name: z
      .string()
      .min(3, dictionary?.name_min)
      .max(100, dictionary?.name_max),
    definition: z
      .string()
      .max(300, dictionary?.definition_max)
      .optional()
      .or(z.literal("")),
    technicalDefinition: z
      .string()
      .min(2, dictionary?.technical_min)
      .max(1000, dictionary?.technical_max),
    illustration: z.instanceof(File).optional(),
    /** Honeypot field: humans never see or fill this. */
    website: z.string().optional(),
  });

export const suggestFormSchema = getSuggestFormSchema();

export type SuggestFormValues = z.infer<
  ReturnType<typeof getSuggestFormSchema>
>;

/**
 * Server-side equivalent of the form schema. Kept separate from the client
 * schema because `File` does not exist in every server runtime and because the
 * API must never trust the browser.
 */
export const suggestSubmissionSchema = z.object({
  name: z.string().trim().min(3).max(100),
  definition: z.string().trim().max(300).optional(),
  technicalDefinition: z.string().trim().min(2).max(1000),
  author: z.string().trim().max(50).optional(),
  language: z.enum(["en", "es", "fr"]),
  website: z.string().optional(),
});

export type SuggestSubmission = z.infer<typeof suggestSubmissionSchema>;

export const SUGGEST_ERROR_CODES = [
  "invalid_input",
  "file_too_large",
  "invalid_file_type",
  "upload_failed",
  "duplicate",
  "rate_limited",
  "submit_failed",
] as const;

export type SuggestErrorCode = (typeof SUGGEST_ERROR_CODES)[number];
