export const ageGroups = ["0–5 años", "6–8 años", "9–12 años", "13–17 años"] as const;
export type AgeGroup = typeof ageGroups[number];

export type FamilyProfile = {
  id: string;
  alias: string;
  age_group: AgeGroup;
};

export function canUseFamilyPortal(user: {
  email_confirmed_at?: string;
  is_anonymous?: boolean;
  app_metadata: Record<string, unknown>;
}) {
  const role = user.app_metadata.kids_role;
  return Boolean(user.email_confirmed_at && !user.is_anonymous && (role === undefined || role === "family"));
}

export function canUseProfessionalPortal(user: Parameters<typeof canUseFamilyPortal>[0]) {
  return Boolean(user.email_confirmed_at && !user.is_anonymous && user.app_metadata.kids_role === "professional");
}
