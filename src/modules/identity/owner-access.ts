export const OWNER_ROLE = "owner";

export function hasOwnerAccess(
  roleCodes: readonly string[],
  twoFactorEnabled: boolean,
): boolean {
  return twoFactorEnabled && roleCodes.includes(OWNER_ROLE);
}
