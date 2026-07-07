do $$
begin
  if not exists (select 1 from pg_type where typname = 'ai_model_provider') then
    create type public.ai_model_provider as enum (
      'anthropic',
      'google',
      'openrouter',
      'openai-compatible'
    );
  end if;
end $$;

create table if not exists public.ai_model_configs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  model_id text not null unique,
  display_name text not null,
  description text not null default '',
  provider public.ai_model_provider not null,
  base_url text,
  api_key text,
  supports_tools boolean not null default true,
  supports_thinking boolean not null default false,
  supports_vision boolean not null default true,
  enabled boolean not null default true,
  sort_order integer not null default 100
);

alter table public.ai_model_configs enable row level security;

drop policy if exists "Local users can read model configs" on public.ai_model_configs;
create policy "Local users can read model configs"
on public.ai_model_configs
for select
to anon, authenticated
using (true);

drop policy if exists "Local users can manage model configs" on public.ai_model_configs;
create policy "Local users can manage model configs"
on public.ai_model_configs
for all
to anon, authenticated
using (true)
with check (true);

insert into auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data
)
values (
  '00000000-0000-4000-8000-000000000001',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'local@cadai.dev',
  '',
  now(),
  now(),
  now(),
  '{"provider":"local","providers":["local"]}'::jsonb,
  '{"full_name":"Local User"}'::jsonb
)
on conflict (id) do nothing;

insert into public.profiles (user_id, full_name)
values ('00000000-0000-4000-8000-000000000001', 'Local User')
on conflict do nothing;

drop policy if exists "Local anon can manage local conversations" on public.conversations;
create policy "Local anon can manage local conversations"
on public.conversations
for all
to anon, authenticated
using (user_id = '00000000-0000-4000-8000-000000000001'::uuid)
with check (user_id = '00000000-0000-4000-8000-000000000001'::uuid);

drop policy if exists "Local anon can manage local messages" on public.messages;
create policy "Local anon can manage local messages"
on public.messages
for all
to anon, authenticated
using (
  exists (
    select 1
    from public.conversations
    where conversations.id = messages.conversation_id
      and conversations.user_id = '00000000-0000-4000-8000-000000000001'::uuid
  )
)
with check (
  exists (
    select 1
    from public.conversations
    where conversations.id = messages.conversation_id
      and conversations.user_id = '00000000-0000-4000-8000-000000000001'::uuid
  )
);

drop policy if exists "Local anon can manage local images" on public.images;
create policy "Local anon can manage local images"
on public.images
for all
to anon, authenticated
using (user_id = '00000000-0000-4000-8000-000000000001'::uuid)
with check (user_id = '00000000-0000-4000-8000-000000000001'::uuid);

drop policy if exists "Local anon can manage local meshes" on public.meshes;
create policy "Local anon can manage local meshes"
on public.meshes
for all
to anon, authenticated
using (user_id = '00000000-0000-4000-8000-000000000001'::uuid)
with check (user_id = '00000000-0000-4000-8000-000000000001'::uuid);

drop policy if exists "Local anon can manage local previews" on public.previews;
create policy "Local anon can manage local previews"
on public.previews
for all
to anon, authenticated
using (user_id = '00000000-0000-4000-8000-000000000001'::uuid)
with check (user_id = '00000000-0000-4000-8000-000000000001'::uuid);

drop policy if exists "Local anon can manage local profile" on public.profiles;
create policy "Local anon can manage local profile"
on public.profiles
for all
to anon, authenticated
using (user_id = '00000000-0000-4000-8000-000000000001'::uuid)
with check (user_id = '00000000-0000-4000-8000-000000000001'::uuid);

drop policy if exists "Local anon can manage local images storage" on storage.objects;
create policy "Local anon can manage local images storage"
on storage.objects
for all
to anon, authenticated
using (
  bucket_id = 'images'
  and (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001'
)
with check (
  bucket_id = 'images'
  and (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001'
);

drop policy if exists "Local anon can manage local meshes storage" on storage.objects;
create policy "Local anon can manage local meshes storage"
on storage.objects
for all
to anon, authenticated
using (
  bucket_id = 'meshes'
  and (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001'
)
with check (
  bucket_id = 'meshes'
  and (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001'
);

drop policy if exists "Local anon can manage local previews storage" on storage.objects;
create policy "Local anon can manage local previews storage"
on storage.objects
for all
to anon, authenticated
using (
  bucket_id = 'previews'
  and (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001'
)
with check (
  bucket_id = 'previews'
  and (storage.foldername(name))[1] = '00000000-0000-4000-8000-000000000001'
);
