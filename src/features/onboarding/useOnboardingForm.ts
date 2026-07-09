import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { UserProfile } from "@/services/types";
import { OnboardingFormValues, onboardingSchema } from "./schema";

export function useOnboardingForm(user?: UserProfile) {
  return useForm<OnboardingFormValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      name: user?.name ?? "",
      dateOfBirth: user?.dateOfBirth ?? "1990-01-01",
      gender: user?.gender ?? "",
      height: user?.height ?? "",
      weight: user?.weight ?? ""
    }
  });
}
