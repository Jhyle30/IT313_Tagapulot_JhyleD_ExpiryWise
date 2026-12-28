create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.food_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null,
  quantity numeric(12,2) not null check (quantity > 0),
  unit text not null,
  purchase_date date not null,
  expiration_date date not null,
  storage_location text not null,
  image_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notification_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  enabled boolean not null default true,
  reminder_days integer not null default 3 check (reminder_days >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.food_items to authenticated;
grant select, insert, update, delete on public.notification_settings to authenticated;

create index if not exists food_items_user_id_idx on public.food_items(user_id);
create index if not exists food_items_expiration_date_idx on public.food_items(expiration_date);
create index if not exists food_items_category_idx on public.food_items(category);

alter table public.profiles enable row level security;
alter table public.food_items enable row level security;
alter table public.notification_settings enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "food_select_own"
  on public.food_items for select
  using (auth.uid() = user_id);

create policy "food_insert_own"
  on public.food_items for insert
  with check (auth.uid() = user_id);

create policy "food_update_own"
  on public.food_items for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "food_delete_own"
  on public.food_items for delete
  using (auth.uid() = user_id);

create policy "notification_select_own"
  on public.notification_settings for select
  using (auth.uid() = user_id);

create policy "notification_insert_own"
  on public.notification_settings for insert
  with check (auth.uid() = user_id);

create policy "notification_update_own"
  on public.notification_settings for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "notification_delete_own"
  on public.notification_settings for delete
  using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

insert into storage.buckets (id, name, public)
values ('food-images', 'food-images', false)
on conflict (id) do update set public = false;

create policy "food_images_upload_own"
  on storage.objects for insert
  with check (
    bucket_id = 'food-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "food_images_read_own"
  on storage.objects for select
  using (
    bucket_id = 'food-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "food_images_update_own"
  on storage.objects for update
  using (
    bucket_id = 'food-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "food_images_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'food-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
