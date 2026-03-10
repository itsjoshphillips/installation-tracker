-- Profiles table (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text not null default '',
  role text not null default 'field_partner' check (role in ('admin', 'field_partner')),
  organization text,
  country text check (country in ('Kenya', 'Tanzania', 'Uganda', 'Rwanda', 'Ethiopia', 'Other')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Projects table (installations)
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  product_type text not null,
  lat double precision not null,
  lng double precision not null,
  country text not null check (country in ('Kenya', 'Tanzania', 'Uganda', 'Rwanda', 'Ethiopia', 'Other')),
  region text,
  community_name text not null,
  installed_by uuid not null references public.profiles(id),
  installed_date date not null,
  status text not null default 'active' check (status in ('active', 'inactive', 'decommissioned')),
  photos text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Verifications table (6mo, 12mo, 3yr check-ins)
create table public.verifications (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  milestone text not null check (milestone in ('6mo', '12mo', '3yr')),
  status text not null default 'pending' check (status in ('pending', 'submitted', 'approved', 'flagged')),
  submitted_by uuid references public.profiles(id),
  submitted_at timestamptz,
  photos text[] not null default '{}',
  notes text,
  condition_rating integer check (condition_rating between 1 and 5),
  due_date date not null,
  reminder_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Each project can only have one verification per milestone
  unique(project_id, milestone)
);

-- Indexes for common queries
create index idx_projects_country on public.projects(country);
create index idx_projects_status on public.projects(status);
create index idx_projects_installed_by on public.projects(installed_by);
create index idx_verifications_project_id on public.verifications(project_id);
create index idx_verifications_milestone on public.verifications(milestone);
create index idx_verifications_status on public.verifications(status);
create index idx_verifications_due_date on public.verifications(due_date);

-- Auto-update updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger on_projects_updated
  before update on public.projects
  for each row execute procedure public.handle_updated_at();

create trigger on_verifications_updated
  before update on public.verifications
  for each row execute procedure public.handle_updated_at();

create trigger on_profiles_updated
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

-- Auto-create profile on user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Auto-create verification milestones when a project is created
create or replace function public.handle_new_project()
returns trigger as $$
begin
  insert into public.verifications (project_id, milestone, due_date) values
    (new.id, '6mo', new.installed_date + interval '6 months'),
    (new.id, '12mo', new.installed_date + interval '12 months'),
    (new.id, '3yr', new.installed_date + interval '3 years');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_project_created
  after insert on public.projects
  for each row execute procedure public.handle_new_project();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.verifications enable row level security;

-- Profiles: users can read all profiles, update only their own
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- Projects: admins can do everything, field partners can view all and create
create policy "Projects are viewable by authenticated users"
  on public.projects for select
  to authenticated
  using (true);

create policy "Admins can insert projects"
  on public.projects for insert
  to authenticated
  with check (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
    or auth.uid() = installed_by
  );

create policy "Admins can update projects"
  on public.projects for update
  to authenticated
  using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can delete projects"
  on public.projects for delete
  to authenticated
  using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Verifications: admins full access, field partners can submit verifications
create policy "Verifications are viewable by authenticated users"
  on public.verifications for select
  to authenticated
  using (true);

create policy "Authenticated users can submit verifications"
  on public.verifications for update
  to authenticated
  using (
    -- Admins can update any verification
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
    -- Field partners can only submit (update pending -> submitted)
    or (status = 'pending' and submitted_by is null)
  );

-- Storage buckets
insert into storage.buckets (id, name, public)
values ('project-photos', 'project-photos', true)
on conflict do nothing;

insert into storage.buckets (id, name, public)
values ('verification-photos', 'verification-photos', true)
on conflict do nothing;

-- Storage policies
create policy "Authenticated users can upload project photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'project-photos');

create policy "Anyone can view project photos"
  on storage.objects for select
  to public
  using (bucket_id = 'project-photos');

create policy "Authenticated users can upload verification photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'verification-photos');

create policy "Anyone can view verification photos"
  on storage.objects for select
  to public
  using (bucket_id = 'verification-photos');
