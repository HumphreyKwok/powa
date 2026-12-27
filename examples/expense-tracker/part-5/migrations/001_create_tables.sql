create table categories (
  id int generated always as identity primary key,
  name text not null unique
);

create table expenses (
  id int generated always as identity primary key,
  spent_on date not null,
  amount_cents int not null check (amount_cents > 0),
  note text,
  category_id int not null references categories (id)
);

create index expenses_spent_on_idx on expenses (spent_on);

insert into categories (name) values ('coffee'), ('transport'), ('food');
