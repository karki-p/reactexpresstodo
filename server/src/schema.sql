-- Minimal schema for users and todos
create table if not exists users (
  id serial primary key,
  email text unique not null,
  password_hash text not null
);

create table if not exists todos (
  id serial primary key,
  text text not null,
  completed boolean not null default false,
  user_id integer not null references users(id) on delete cascade
);


