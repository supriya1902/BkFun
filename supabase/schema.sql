create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  full_name text,
  avatar_url text,
  points integer not null default 0,
  streak_count integer not null default 0,
  longest_streak integer not null default 0,
  last_completed_date date,
  onboarded boolean not null default false,
  is_admin boolean not null default false,
  interests text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists challenges (
  id bigint generated always as identity primary key,
  slug text unique not null,
  category text not null check (category in ('Social','Solo','Self-growth','Creative','Physical','Kindness','Learning','Digital detox')),
  title text not null,
  description text not null,
  why_it_matters text not null,
  proof_hint text not null default 'Upload an image and write a short caption.',
  difficulty integer not null check (difficulty between 1 and 3),
  points integer not null check (points > 0),
  estimated_minutes integer not null default 10,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists user_challenges (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  challenge_id bigint not null references challenges(id) on delete cascade,
  status text not null check (status in ('started','completed','expired')) default 'started',
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  unique(user_id, challenge_id, started_at)
);

create table if not exists daily_challenges (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  challenge_id bigint not null references challenges(id) on delete cascade,
  challenge_date date not null default current_date,
  created_at timestamptz not null default now(),
  unique(user_id, challenge_id, challenge_date)
);

create table if not exists posts (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  challenge_id bigint not null references challenges(id) on delete restrict,
  caption text,
  image_url text not null,
  visibility text not null check (visibility in ('public','private')) default 'public',
  created_at timestamptz not null default now()
);

create table if not exists likes (
  user_id uuid not null references profiles(id) on delete cascade,
  post_id bigint not null references posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table if not exists comments (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  post_id bigint not null references posts(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 300),
  created_at timestamptz not null default now()
);

create table if not exists follows (
  follower_id uuid not null references profiles(id) on delete cascade,
  following_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table if not exists reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null references profiles(id) on delete cascade,
  post_id bigint references posts(id) on delete cascade,
  reported_user_id uuid references profiles(id) on delete cascade,
  reason text not null,
  status text not null default 'open' check (status in ('open','reviewing','closed')),
  created_at timestamptz not null default now()
);

create table if not exists notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  body text not null,
  href text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists achievements (
  id bigint generated always as identity primary key,
  slug text unique not null,
  title text not null,
  description text not null,
  points_required integer default 0
);

create table if not exists user_achievements (
  user_id uuid not null references profiles(id) on delete cascade,
  achievement_id bigint not null references achievements(id) on delete cascade,
  earned_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(split_part(new.email, '@', 1), 'user_' || substr(new.id::text, 1, 8))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table profiles enable row level security;
alter table challenges enable row level security;
alter table user_challenges enable row level security;
alter table daily_challenges enable row level security;
alter table posts enable row level security;
alter table likes enable row level security;
alter table comments enable row level security;
alter table follows enable row level security;
alter table reports enable row level security;
alter table notifications enable row level security;
alter table achievements enable row level security;
alter table user_achievements enable row level security;

create policy "profiles readable" on profiles for select using (true);
create policy "profiles update own" on profiles for update using (auth.uid() = id);

create policy "challenges readable" on challenges for select using (true);

create policy "user_challenges readable own" on user_challenges for select using (auth.uid() = user_id);
create policy "user_challenges insert own" on user_challenges for insert with check (auth.uid() = user_id);
create policy "user_challenges update own" on user_challenges for update using (auth.uid() = user_id);

create policy "daily readable own" on daily_challenges for select using (auth.uid() = user_id);
create policy "daily insert own" on daily_challenges for insert with check (auth.uid() = user_id);

create policy "posts readable" on posts for select using (visibility = 'public' or auth.uid() = user_id);
create policy "posts insert own" on posts for insert with check (auth.uid() = user_id);
create policy "posts update own" on posts for update using (auth.uid() = user_id);
create policy "posts delete own" on posts for delete using (auth.uid() = user_id);

create policy "likes readable" on likes for select using (true);
create policy "likes insert own" on likes for insert with check (auth.uid() = user_id);
create policy "likes delete own" on likes for delete using (auth.uid() = user_id);

create policy "comments readable public" on comments for select using (true);
create policy "comments insert own" on comments for insert with check (auth.uid() = user_id);
create policy "comments delete own" on comments for delete using (auth.uid() = user_id);

create policy "follows readable" on follows for select using (true);
create policy "follows insert own" on follows for insert with check (auth.uid() = follower_id);
create policy "follows delete own" on follows for delete using (auth.uid() = follower_id);

create policy "reports insert own" on reports for insert with check (auth.uid() = reporter_id);
create policy "reports admin read" on reports for select using (
  exists (select 1 from profiles where id = auth.uid() and is_admin = true)
);

create policy "notifications own" on notifications for select using (auth.uid() = user_id);
create policy "notifications update own" on notifications for update using (auth.uid() = user_id);

create policy "achievements readable" on achievements for select using (true);
create policy "user achievements readable" on user_achievements for select using (true);

insert into achievements (slug, title, description, points_required)
values
('first-proof','First Proof','Uploaded your first proof.',0),
('explorer','Explorer','Reached 80 points.',80),
('fear-breaker','Fear Breaker','Reached 180 points.',180),
('main-character','Main Character','Reached 300 points.',300),
('ten-challenges','10 Challenges','Completed 10 challenges.',0)
on conflict (slug) do nothing;

insert into challenges (slug, category, title, description, why_it_matters, proof_hint, difficulty, points, estimated_minutes)
values
('say-hi-first','Social','Say Hi First','Start a short conversation with someone first.','It builds confidence through a small, respectful social action.','A selfie, location photo, or short written proof is enough.',1,10,5),
('compliment-someone','Social','Compliment Someone','Give someone a genuine compliment.','It trains kindness and social courage without pressure.','Write what you complimented or upload a safe photo.',1,10,5),
('ask-for-help','Social','Ask for Help','Ask someone for small help or advice.','It makes confidence practical and human.','Share a short caption about what you asked.',2,20,10),
('introduce-yourself','Social','Introduce Yourself','Introduce yourself to someone new in a respectful way.','It helps reduce fear of new situations.','Upload a simple proof photo or caption.',3,30,10),
('solo-walk','Solo','Go for a Solo Walk','Take a 15 minute walk without distractions.','Solo time builds independence and presence.','Upload one photo from your walk.',1,10,15),
('new-place','Solo','Visit a New Place Nearby','Explore somewhere nearby you have not visited before.','Novelty makes normal days feel alive.','Upload a photo from the place.',2,20,20),
('no-phone-sit','Digital detox','Sit Without Phone','Sit quietly for 10 minutes without your phone.','It gives your mind a reset from scrolling.','Write what you noticed.',1,10,10),
('mini-adventure','Solo','Mini Adventure','Take a safe spontaneous short trip in your city.','It turns ordinary days into stories.','Upload a photo from the adventure.',3,30,30),
('read-10-pages','Learning','Read 10 Pages','Read at least 10 pages of a useful book.','Small learning compounds over time.','Upload a photo of the book or notes.',1,10,20),
('journal-today','Self-growth','Journal Today','Write 5 honest lines about your day.','Reflection turns experience into growth.','Upload a safe photo of your journal cover or write a caption.',1,10,10),
('wake-earlier','Self-growth','Wake Up Earlier','Wake up 30 minutes earlier than usual.','It creates time and self-trust.','Upload a morning proof photo.',2,20,30),
('hard-thing-first','Self-growth','Do the Hard Thing First','Finish your hardest task before fun activities.','It builds discipline without overcomplication.','Write what task you finished.',3,30,30),
('draw-something','Creative','Draw Something','Create one quick sketch or doodle.','Creativity keeps the app playful and expressive.','Upload a photo of your creation.',1,10,10),
('photo-walk','Creative','Photo Walk','Take 5 thoughtful photos outdoors.','It trains observation and presence.','Upload your favorite photo.',2,20,20),
('thank-someone','Kindness','Thank Someone','Send a genuine thank-you message to someone.','Gratitude improves relationships.','Write who you thanked, without private details.',1,10,5),
('help-small','Kindness','Help With One Small Thing','Help someone with a small task today.','It makes growth less self-centered and more human.','Write what you helped with.',2,20,10),
('stretch-15','Physical','Stretch 15 Minutes','Do a safe 15 minute stretch routine.','Movement supports energy and mood.','Upload a simple proof photo.',1,10,15),
('choose-stairs','Physical','Choose Stairs','Use stairs instead of elevator where safe.','It adds easy movement to normal life.','Upload a caption or safe photo.',1,10,5)
on conflict (slug) do nothing;
