alter table expenses add column paid_with text;

update expenses set paid_with = 'unknown';

alter table expenses
  alter column paid_with set not null,
  alter column paid_with set default 'unknown',
  add check (paid_with in ('cash', 'card', 'unknown'));
