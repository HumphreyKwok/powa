alter table expenses alter column user_id set not null;

create index expenses_user_id_idx on expenses (user_id, spent_on);
