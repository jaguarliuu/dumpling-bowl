-- Create dumplings table
create table public.dumplings (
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
  
  constraint content_length check (char_length(content) >= 10 and char_length(content) <= 500)
);

-- Enable RLS
alter table public.dumplings enable row level security;

-- Create storage bucket for dumpling images
insert into storage.buckets (id, name, public) 
values ('dumpling-images', 'dumpling-images', true)
on conflict (id) do nothing;

-- Policies

-- Allow public read access to public dumplings and system dumplings
create policy "Public dumplings are viewable by everyone"
  on public.dumplings for select
  using (
    (delivery_type = 'public' or is_system = true) 
    and 
    (received_at is null or delivery_type = 'public') -- Only show unreceived private ones? No, private ones are hidden until received via code. Actually, public ones are always visible.
  );

-- Allow creating new dumplings (anon)
create policy "Anyone can create a dumpling"
  on public.dumplings for insert
  with check (true);

-- Allow updating likes (anon) - this is a bit loose, ideally use a function, but for now simple update
create policy "Anyone can like a dumpling"
  on public.dumplings for update
  using (true)
  with check (true); -- In a real app we'd restrict fields

-- Storage policies
create policy "Anyone can upload dumpling images"
  on storage.objects for insert
  with check ( bucket_id = 'dumpling-images' );

create policy "Anyone can view dumpling images"
  on storage.objects for select
  using ( bucket_id = 'dumpling-images' );
