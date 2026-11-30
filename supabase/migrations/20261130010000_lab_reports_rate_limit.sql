-- Global himoya: daqiqasiga 20 tadan ortiq hisobot qabul qilinmaydi (spam/flood).
create or replace function public.lab_reports_rate_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.lab_reports where created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Juda ko''p so''rov: bir daqiqadan keyin qayta urinib ko''ring' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke execute on function public.lab_reports_rate_limit() from public, anon, authenticated;

create trigger lab_reports_rate_limit
  before insert on public.lab_reports
  for each row execute function public.lab_reports_rate_limit();
