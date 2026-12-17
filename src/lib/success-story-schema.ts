import { z } from "zod";

export const successStorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  fatherName: z.string().trim().max(120).nullable().optional(),
  address: z.string().trim().max(500).nullable().optional(),
  illness: z.string().trim().min(2).max(240),
  treatmentStatus: z.enum(["TREATED", "TREATMENT_ONGOING", "OTHER"]),
  summary: z.string().trim().max(1500).default(""),
  imageUrl: z.string().trim().max(2000).nullable().optional(),
  detailPdfUrl: z.string().trim().max(2000).nullable().optional(),
  consentConfirmed: z.boolean(),
  publishStatus: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
}).superRefine((story, context) => {
  if (story.publishStatus === "PUBLISHED" && !story.consentConfirmed) {
    context.addIssue({ code: "custom", path: ["consentConfirmed"], message: "Confirm written permission for publishing this story and its public attachments." });
  }
});
