create table if not exists moments (id uuid primary key default gen_random_uuid(), image_url text not null, caption text, created_at timestamptz default now());
create table if not exists gallery (id uuid primary key default gen_random_uuid(), image_url text not null, category text not null, created_at timestamptz default now());
create table if not exists testimonials (id uuid primary key default gen_random_uuid(), event_type text not null, names text not null, quote text not null, event_date text, image_url text not null, created_at timestamptz default now());
alter table moments enable row level security; alter table gallery enable row level security; alter table testimonials enable row level security;
create policy "public read moments" on moments for select using (true);
create policy "public read gallery" on gallery for select using (true);
create policy "public read testimonials" on testimonials for select using (true);