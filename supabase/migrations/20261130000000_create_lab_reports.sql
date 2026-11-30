create table public.lab_reports (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  student text not null check (char_length(btrim(student)) between 2 and 80),
  group_name text not null check (char_length(btrim(group_name)) between 1 and 40),
  cipher text not null check (cipher in ('salsa20', 'chacha20')),
  experiment text not null check (experiment in ('nonce_reuse', 'crib_drag', 'bit_flip', 'diffusion', 'birthday')),
  recovered_pct smallint check (recovered_pct between 0 and 100),
  conclusion text not null check (char_length(btrim(conclusion)) between 10 and 2000)
);

create index lab_reports_created_at_idx on public.lab_reports (created_at desc);

alter table public.lab_reports enable row level security;

grant select, insert on public.lab_reports to anon, authenticated;

create policy "lab_reports_read" on public.lab_reports
  for select to anon, authenticated using (true);

create policy "lab_reports_insert" on public.lab_reports
  for insert to anon, authenticated
  with check (created_at > now() - interval '1 minute' and created_at <= now() + interval '1 minute');
