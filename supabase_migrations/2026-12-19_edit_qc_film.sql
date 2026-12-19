-- Simpan satu entri QC tanpa menimpa edit film lain atau persetujuan baru.
create or replace function dramaapp.playly_qc_simpan(
  p_video_id text, p_lama jsonb, p_baru jsonb
) returns boolean
language plpgsql
set search_path = ''
as $$
declare
  dokumen jsonb;
begin
  insert into dramaapp.app_data (key, value) values ('playly:qc', '{}'::jsonb)
  on conflict (key) do nothing;

  select value into dokumen from dramaapp.app_data where key = 'playly:qc' for update;
  if (dokumen -> p_video_id) is distinct from p_lama then
    return false;
  end if;

  update dramaapp.app_data
  set value = jsonb_set(dokumen, array[p_video_id], p_baru)
  where key = 'playly:qc';
  return true;
end;
$$;

revoke execute on function dramaapp.playly_qc_simpan(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function dramaapp.playly_qc_simpan(text, jsonb, jsonb) to service_role;
