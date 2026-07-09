import { z } from "zod";

export const profileEditSchema = z.object({
  name: z.string().min(1, "Name is required"),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  height: z.string().min(1, "Height is required"),
  weight: z.string().min(1, "Weight is required")
});

export type ProfileEditFormValues = z.infer<typeof profileEditSchema>;
