-- تشغيل هذا الملف داخل SQL Editor في مشروع Supabase

create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  subscription_tier text default 'free' check (subscription_tier in ('free', 'starter', 'pro', 'agency')),
  credits integer default 10 not null,
  stripe_customer_id text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.ad_campaigns (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  product_name text not null,
  offer text,
  platform text not null,
  angle text not null,
  variants jsonb not null,
  video_script jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- تفعيل حماية الصفوف (Row Level Security)
alter table public.profiles enable row level security;
alter table public.ad_campaigns enable row level security;

create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can view own campaigns" on public.ad_campaigns
  for select using (auth.uid() = user_id);

create policy "Users can insert own campaigns" on public.ad_campaigns
  for insert with check (auth.uid() = user_id);
