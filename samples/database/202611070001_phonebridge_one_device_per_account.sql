-- Enforce one paired Android phone per PhoneBridge account/workspace.
-- Refuse to apply automatically if existing data already has duplicates;
-- the owner should explicitly unpair the extra phones before retrying.
do $$
begin
  if exists (
    select 1
    from public.phonebridge_devices
    group by workspace_id
    having count(*) > 1
  ) or exists (
    select 1
    from public.phonebridge_devices
    group by paired_by
    having count(*) > 1
  ) then
    raise exception 'PhoneBridge one-device migration stopped: multiple paired phones already exist for an account or workspace. Use Forget device to remove extras, then rerun this migration.';
  end if;
end;
$$;

create unique index if not exists phonebridge_devices_one_per_workspace_uidx
  on public.phonebridge_devices (workspace_id);

create unique index if not exists phonebridge_devices_one_per_pairer_uidx
  on public.phonebridge_devices (paired_by);
