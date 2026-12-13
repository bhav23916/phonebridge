# Database design

PhoneBridge uses **PostgreSQL through Supabase**. Every change to the schema is a numbered SQL migration file, so the database can be rebuilt in order from scratch.

## Main tables

| Area | Tables | What they hold |
|------|--------|----------------|
| Accounts | `user_profiles`, `accounts`, `terms_acceptances` | Who the parent is, account status, which terms version they accepted |
| Workspaces | `workspaces`, `workspace_members` | A parent's space and who can access it |
| Devices | `devices`, `device_push_tokens` | Paired phones (one device per account) and how to wake them |
| Sessions | `dashboard_sessions` | One active dashboard session per account, so a shared login can't be used in two places at once |
| Access | `access_grants` | What access an account has and until when |
| Media keys | `media_key_vaults`, `media_key_envelopes` | Locked (encrypted) media keys, never the readable key |
| Trials | `trial_cohorts`, `trial_usage`, `trial_waitlist` | The beta trial program and its limits |

Admin and billing tables also exist but aren't described here.

## Decisions

- **Devices belong to a workspace, not directly to a user.** Access is checked through workspace membership.
- **Single active session.** Logging in somewhere new replaces the old session.
- **Access as time-limited grants.** A grant has a source (payment, trial, complimentary) and an expiry, so checking access is one simple rule. See [`samples/customer-access.ts`](../samples/customer-access.ts).
