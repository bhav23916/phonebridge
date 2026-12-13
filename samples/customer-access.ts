export type CustomerAccessGrant = {
  source?: string | null;
  expires_at?: string | null;
};

export function isTrialFeatureEnabled(value: string | undefined): boolean {
  return value === "true";
}

export function hasCurrentCustomerGrant(
  grants: readonly CustomerAccessGrant[],
  trialsEnabled: boolean,
  now = Date.now(),
): boolean {
  return grants.some((grant) => {
    if (!trialsEnabled && grant.source === "trial") return false;
    return !grant.expires_at || Date.parse(grant.expires_at) > now;
  });
}

export function hasCurrentCustomerNonTrialGrant(grants: readonly CustomerAccessGrant[], now = Date.now()): boolean {
  return grants.some((grant) => grant.source !== "trial" && (!grant.expires_at || Date.parse(grant.expires_at) > now));
}

export function hasApprovedCustomerAccess(
  accountStatus: string,
  grants: readonly CustomerAccessGrant[],
  trialsEnabled: boolean,
  now = Date.now(),
): boolean {
  return accountStatus === "active" && hasCurrentCustomerGrant(grants, trialsEnabled, now);
}
