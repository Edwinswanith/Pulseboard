import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { UserProfile } from "@/services/types";
import { ProfileEditFormValues, profileEditSchema } from "./schema";

export function useProfileForm(user?: UserProfile) {
  return useForm<ProfileEditFormValues>({
    resolver: zodResolver(profileEditSchema),
    defaultValues: {
      name: user?.name ?? "",
      dateOfBirth: user?.dateOfBirth ?? "",
      gender: user?.gender ?? "",
      height: user?.height ?? "",
      weight: user?.weight ?? ""
    }
  });
}
