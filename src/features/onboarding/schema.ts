import { z } from "zod";

export const onboardingSchema = z.object({
  name: z.string().min(1, "Name is required"),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
  gender: z.string(),
  height: z.string().min(1, "Height is required"),
  weight: z.string().min(1, "Weight is required")
});

export type OnboardingFormValues = z.infer<typeof onboardingSchema>;
