create table users (
  id int generated always as identity primary key,
  email text not null,
  password_hash text not null
);

create unique index users_email_idx on users (lower(email));

create table sessions (
  token_hash text primary key,
  user_id int not null references users (id) on delete cascade,
  expires_at timestamptz not null
);

alter table expenses add column user_id int references users (id);
