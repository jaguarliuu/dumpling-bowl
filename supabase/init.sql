-- 1. Create dumplings table with all columns
create table if not exists public.dumplings (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  ingredients text[] not null,
  cooking_method text not null check (cooking_method in ('boiled', 'fried', 'steamed')),
  content text not null,
  emotion_summary text,
  display_content text,
  delivery_type text not null check (delivery_type in ('public', 'private')),
  secret_code_hash text,
  theme text not null check (theme in ('clear', 'sour')),
  likes integer default 0,
  is_system boolean default false,
  image_url text,
  received_at timestamp with time zone,
  secret_code_hint text, -- Added for riddles/hints
  
  constraint content_length check (char_length(content) >= 10 and char_length(content) <= 500)
);

-- 2. Enable RLS
alter table public.dumplings enable row level security;

-- 3. Create storage bucket for dumpling images
insert into storage.buckets (id, name, public) 
values ('dumpling-images', 'dumpling-images', true)
on conflict (id) do nothing;

-- 4. Policies

-- Clear existing policies to avoid conflicts if re-running
drop policy if exists "Allow SELECT for all dumplings" on public.dumplings;
drop policy if exists "Anyone can create dumplings" on public.dumplings;
drop policy if exists "Anyone can update dumplings" on public.dumplings;
drop policy if exists "Anyone can upload dumpling images" on storage.objects;
drop policy if exists "Anyone can view dumpling images" on storage.objects;

-- Allow SELECT on all dumplings (MVP approach for simplicity)
-- Client filters by 'delivery_type' and 'secret_code_hash'
create policy "Allow SELECT for all dumplings"
  on public.dumplings for select
  using (true);

-- Allow creating new dumplings (anon)
create policy "Anyone can create dumplings"
  on public.dumplings for insert
  with check (true);

-- Allow updating (for likes and claiming private dumplings)
create policy "Anyone can update dumplings"
  on public.dumplings for update
  using (true);

-- Storage policies
create policy "Anyone can upload dumpling images"
  on storage.objects for insert
  with check ( bucket_id = 'dumpling-images' );

create policy "Anyone can view dumpling images"
  on storage.objects for select
  using ( bucket_id = 'dumpling-images' );
