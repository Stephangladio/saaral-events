alter table albums add column if not exists expires_at timestamptz;

-- p_days null or 0 clears the expiry; otherwise expires_at = now() + interval 'X days'
create or replace function set_album_expiry(p_id text, p_days int) returns void
language sql as $$
  update albums
  set expires_at = case when p_days is null or p_days <= 0 then null
                        else now() + (p_days || ' days')::interval end
  where id::text = p_id
$$;
revoke execute on function set_album_expiry(text, int) from public, anon, authenticated;
grant execute on function set_album_expiry(text, int) to service_role;
