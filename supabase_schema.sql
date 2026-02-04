-- Create a table for public profiles
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  updated_at timestamp with time zone,
  username text unique,
  full_name text,
  avatar_url text,
  website text,

  constraint username_length check (char_length(username) >= 3)
);

-- Set up Row Level Security (RLS)
-- See https://supabase.com/docs/guides/auth/row-level-security for more details.
alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);

create policy "Users can insert their own profile." on profiles
  for insert with check ((select auth.uid()) = id);

create policy "Users can update own profile." on profiles
  for update using ((select auth.uid()) = id);

-- This triggers a function every time a user is created
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url, username)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url', new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ... (existing triggers)

-- SERVERS
create table servers (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  image_url text, -- simplified
  invite_code text unique not null,
  profile_id uuid references profiles(id) on delete cascade not null, -- owner
  created_at timestamp with time zone default now()
);

alter table servers enable row level security;
create policy "Servers are viewable by everyone" on servers for select using (true);
create policy "Servers can be created by auth users" on servers for insert with check (auth.uid() = profile_id);
create policy "Servers can be updated by owner" on servers for update using (auth.uid() = profile_id);

-- MEMBERS
create type member_role as enum ('ADMIN', 'MODERATOR', 'GUEST');

create table members (
  id uuid default gen_random_uuid() primary key,
  role member_role default 'GUEST',
  profile_id uuid references profiles(id) on delete cascade not null,
  server_id uuid references servers(id) on delete cascade not null,
  created_at timestamp with time zone default now()
);

create index idx_members_profile_id on members(profile_id);
create index idx_members_server_id on members(server_id);

alter table members enable row level security;
create policy "Members are viewable by items in server" on members for select using (true); 
-- logic for members invite needs more complex RLS or functions, simplified for now:
create policy "Members can join" on members for insert with check (auth.uid() = profile_id);

-- CHANNELS
create type channel_type as enum ('TEXT', 'AUDIO', 'VIDEO');

create table channels (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  type channel_type default 'TEXT',
  profile_id uuid references profiles(id) on delete cascade not null, -- creator
  server_id uuid references servers(id) on delete cascade not null,
  created_at timestamp with time zone default now()
);

alter table channels enable row level security;
create policy "Channels are viewable by members" on channels for select using (true); -- Simplified

-- ... (Existing Channels setup)

-- MESSAGES
create table messages (
  id uuid default gen_random_uuid() primary key,
  content text not null,
  file_url text,
  member_id uuid references members(id) on delete cascade not null,
  channel_id uuid references channels(id) on delete cascade not null,
  deleted boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table messages enable row level security;

create policy "Messages are viewable by everyone in server" on messages for select using (true);

create policy "Members can insert messages" on messages for insert with check (
  exists (
     select 1 from members 
     where members.id = member_id
     and members.profile_id = auth.uid()
  )
);


-- ... (Existing Messages setup)

-- CONVERSATIONS (1:1)
create table conversations (
  id uuid default gen_random_uuid() primary key,
  member_one_id uuid references members(id) on delete cascade not null,
  member_two_id uuid references members(id) on delete cascade not null,
  created_at timestamp with time zone default now(),

  unique(member_one_id, member_two_id)
);

alter table conversations enable row level security;

create policy "Conversations are viewable by participants" on conversations
  for select using (
    auth.uid() in (
      select profile_id from members where id = member_one_id
      union
      select profile_id from members where id = member_two_id
    )
  );

create policy "Conversations can be created by participants" on conversations
  for insert with check (true); -- Simplified, usually check if both are in same server or friends

-- DIRECT MESSAGES
create table direct_messages (
  id uuid default gen_random_uuid() primary key,
  content text not null,
  file_url text,
  member_id uuid references members(id) on delete cascade not null,
  conversation_id uuid references conversations(id) on delete cascade not null,
  deleted boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table direct_messages enable row level security;

create policy "DMs are viewable by conversation participants" on direct_messages
  for select using (
    exists (
      select 1 from conversations c
      join members m1 on c.member_one_id = m1.id
      join members m2 on c.member_two_id = m2.id
      where c.id = conversation_id
      and (m1.profile_id = auth.uid() or m2.profile_id = auth.uid())
    )
  );

create policy "DMs can be inserted by participants" on direct_messages
  for insert with check (
    exists (
      select 1 from conversations c
      join members m1 on c.member_one_id = m1.id
      join members m2 on c.member_two_id = m2.id
      where c.id = conversation_id
      and (m1.profile_id = auth.uid() or m2.profile_id = auth.uid())
    )
  );


-- DIRECT MESSAGES (Existing...)

-- FRIEND SYSTEM
create table friends (
  id uuid default gen_random_uuid() primary key,
  profile_id_1 uuid references profiles(id) on delete cascade not null,
  profile_id_2 uuid references profiles(id) on delete cascade not null,
  status text check (status in ('PENDING', 'ACCEPTED', 'BLOCKED')) not null default 'PENDING',
  created_at timestamp with time zone default now(),
  
  unique(profile_id_1, profile_id_2)
);

alter table friends enable row level security;

-- Users can view their own friendships
create policy "Friends viewable by participants" on friends
  for select using (
    auth.uid() = profile_id_1 or auth.uid() = profile_id_2
  );

-- Users can insert friend requests (avoid duplicates handled by unique constraint, but RLS should allow)
create policy "Friends insertable by participants" on friends
  for insert with check (
    auth.uid() = profile_id_1
  );

-- Users can update status (Accept/Block)
create policy "Friends updatable by participants" on friends
  for update using (
    auth.uid() = profile_id_1 or auth.uid() = profile_id_2
  );

-- Enable Realtime
alter publication supabase_realtime add table friends;




