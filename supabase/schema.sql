-- FitAluno - schema para o Supabase
-- Execute este arquivo completo no SQL Editor do seu projeto Supabase (plano free).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------------

create table if not exists public.planos (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  descricao text,
  valor numeric(10,2) not null,
  periodicidade text not null default 'mensal',
  criado_em timestamptz not null default now()
);

create table if not exists public.alunos (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null default 'Aluno',
  telefone text,
  avatar_url text,
  criado_em timestamptz not null default now()
);

create table if not exists public.treinos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text,
  nivel text not null default 'iniciante',
  duracao_min integer,
  criado_em timestamptz not null default now()
);

create table if not exists public.treino_exercicios (
  id uuid primary key default gen_random_uuid(),
  treino_id uuid not null references public.treinos(id) on delete cascade,
  nome text not null,
  series integer default 3,
  repeticoes text default '10-12',
  carga_sugerida text,
  video_url text,
  ordem integer default 0
);

create table if not exists public.aluno_treinos (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null references public.alunos(id) on delete cascade,
  treino_id uuid not null references public.treinos(id) on delete cascade,
  atribuido_em timestamptz not null default now(),
  unique (aluno_id, treino_id)
);

create table if not exists public.treino_conclusoes (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null references public.alunos(id) on delete cascade,
  treino_id uuid not null references public.treinos(id) on delete cascade,
  concluido_em timestamptz not null default now(),
  unique (aluno_id, treino_id)
);

create table if not exists public.assinaturas (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null references public.alunos(id) on delete cascade,
  plano_id uuid not null references public.planos(id),
  status text not null default 'ativa',
  valor numeric(10,2) not null,
  proxima_cobranca date,
  criado_em timestamptz not null default now()
);

create table if not exists public.pagamentos (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null references public.alunos(id) on delete cascade,
  descricao text not null,
  valor numeric(10,2) not null,
  status text not null default 'pago',
  metodo text,
  data date not null default current_date
);

-- Papel do usuário: aluno (padrão) ou instrutor (gestor dos treinos).
alter table public.alunos add column if not exists funcao text not null default 'aluno';
alter table public.alunos drop constraint if exists alunos_funcao_check;
alter table public.alunos add constraint alunos_funcao_check check (funcao in ('aluno', 'instrutor'));

create index if not exists idx_aluno_treinos_aluno on public.aluno_treinos(aluno_id);
create index if not exists idx_exercicios_treino on public.treino_exercicios(treino_id);
create index if not exists idx_pagamentos_aluno on public.pagamentos(aluno_id);
create index if not exists idx_assinaturas_aluno on public.assinaturas(aluno_id);

-- ---------------------------------------------------------------------------
-- Row Level Security: cada aluno vê somente os próprios dados
-- ---------------------------------------------------------------------------

alter table public.alunos enable row level security;
alter table public.planos enable row level security;
alter table public.treinos enable row level security;
alter table public.treino_exercicios enable row level security;
alter table public.aluno_treinos enable row level security;
alter table public.treino_conclusoes enable row level security;
alter table public.assinaturas enable row level security;
alter table public.pagamentos enable row level security;

-- security definer evita recursão nas policies da própria tabela alunos.
create or replace function public.is_instrutor()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.alunos
    where id = auth.uid() and funcao = 'instrutor'
  );
$$;

drop policy if exists "aluno le proprio perfil" on public.alunos;
create policy "aluno le proprio perfil" on public.alunos
  for select using (auth.uid() = id or public.is_instrutor());

drop policy if exists "aluno edita proprio perfil" on public.alunos;
create policy "aluno edita proprio perfil" on public.alunos
  for update using (auth.uid() = id);

drop policy if exists "planos legiveis" on public.planos;
create policy "planos legiveis" on public.planos
  for select using (auth.role() = 'authenticated');

drop policy if exists "treinos legiveis" on public.treinos;
create policy "treinos legiveis" on public.treinos
  for select using (auth.role() = 'authenticated');

drop policy if exists "exercicios legiveis" on public.treino_exercicios;
create policy "exercicios legiveis" on public.treino_exercicios
  for select using (auth.role() = 'authenticated');

-- Somente instrutores podem escrever treinos e exercícios.
drop policy if exists "instrutor cria treino" on public.treinos;
create policy "instrutor cria treino" on public.treinos
  for insert with check (public.is_instrutor());
drop policy if exists "instrutor edita treino" on public.treinos;
create policy "instrutor edita treino" on public.treinos
  for update using (public.is_instrutor());
drop policy if exists "instrutor exclui treino" on public.treinos;
create policy "instrutor exclui treino" on public.treinos
  for delete using (public.is_instrutor());

drop policy if exists "instrutor cria exercicio" on public.treino_exercicios;
create policy "instrutor cria exercicio" on public.treino_exercicios
  for insert with check (public.is_instrutor());
drop policy if exists "instrutor edita exercicio" on public.treino_exercicios;
create policy "instrutor edita exercicio" on public.treino_exercicios
  for update using (public.is_instrutor());
drop policy if exists "instrutor exclui exercicio" on public.treino_exercicios;
create policy "instrutor exclui exercicio" on public.treino_exercicios
  for delete using (public.is_instrutor());

drop policy if exists "aluno le seus treinos" on public.aluno_treinos;
create policy "aluno le seus treinos" on public.aluno_treinos
  for select using (auth.uid() = aluno_id or public.is_instrutor());

drop policy if exists "instrutor atribui treino" on public.aluno_treinos;
create policy "instrutor atribui treino" on public.aluno_treinos
  for insert with check (public.is_instrutor());
drop policy if exists "instrutor remove atribuicao" on public.aluno_treinos;
create policy "instrutor remove atribuicao" on public.aluno_treinos
  for delete using (public.is_instrutor());

drop policy if exists "aluno le suas conclusoes" on public.treino_conclusoes;
create policy "aluno le suas conclusoes" on public.treino_conclusoes
  for select using (auth.uid() = aluno_id);

drop policy if exists "aluno conclui treino" on public.treino_conclusoes;
create policy "aluno conclui treino" on public.treino_conclusoes
  for insert with check (auth.uid() = aluno_id);

drop policy if exists "aluno desfaz conclusao" on public.treino_conclusoes;
create policy "aluno desfaz conclusao" on public.treino_conclusoes
  for delete using (auth.uid() = aluno_id);

drop policy if exists "aluno le sua assinatura" on public.assinaturas;
create policy "aluno le sua assinatura" on public.assinaturas
  for select using (auth.uid() = aluno_id);

drop policy if exists "aluno le seus pagamentos" on public.pagamentos;
create policy "aluno le seus pagamentos" on public.pagamentos
  for select using (auth.uid() = aluno_id);

-- ---------------------------------------------------------------------------
-- Dados iniciais
-- ---------------------------------------------------------------------------

insert into public.planos (id, nome, descricao, valor, periodicidade) values
  ('a0000000-0000-4000-8000-000000000001', 'Plano Mensal', 'Acesso ilimitado a treinos e avaliações', 99.90, 'mensal'),
  ('a0000000-0000-4000-8000-000000000002', 'Plano Anual', '12 meses com desconto e prioridade na agenda', 999.00, 'anual')
on conflict (id) do nothing;

insert into public.treinos (id, titulo, descricao, nivel, duracao_min) values
  ('b0000000-0000-4000-8000-000000000001', 'Treino A - Força', 'Peito, pernas e costas com foco em força.', 'iniciante', 50),
  ('b0000000-0000-4000-8000-000000000002', 'Treino B - Cardio e Core', 'Condicionamento e musculatura abdominal.', 'intermediário', 35),
  ('b0000000-0000-4000-8000-000000000003', 'Treino C - Full Body', 'Circuito completo para o corpo todo.', 'intermediário', 45)
on conflict (id) do nothing;

insert into public.treino_exercicios (id, treino_id, nome, series, repeticoes, carga_sugerida, video_url, ordem) values
  ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'Supino reto', 4, '8-10', '40 kg', 'https://www.youtube.com/results?search_query=supino+reto+execu%C3%A7%C3%A3o', 1),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', 'Agachamento livre', 4, '10-12', '60 kg', 'https://www.youtube.com/results?search_query=agachamento+livre+execu%C3%A7%C3%A3o', 2),
  ('c0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000001', 'Remada sentada', 3, '12', '50 kg', null, 3),
  ('c0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000002', 'Esteira ergométrica', 1, '20 min', null, null, 1),
  ('c0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000002', 'Prancha isométrica', 3, '45 seg', null, null, 2),
  ('c0000000-0000-4000-8000-000000000006', 'b0000000-0000-4000-8000-000000000002', 'Abdominal crunch', 3, '20', null, null, 3),
  ('c0000000-0000-4000-8000-000000000007', 'b0000000-0000-4000-8000-000000000003', 'Levantamento terra', 3, '6-8', '80 kg', null, 1),
  ('c0000000-0000-4000-8000-000000000008', 'b0000000-0000-4000-8000-000000000003', 'Flexão de braço', 3, '15', null, null, 2),
  ('c0000000-0000-4000-8000-000000000009', 'b0000000-0000-4000-8000-000000000003', 'Bike ergométrica', 1, '15 min', null, null, 3)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Novo usuário: cria perfil, assinatura e atribui os treinos
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.alunos (id, nome, funcao)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nome', split_part(coalesce(new.email, 'aluno'), '@', 1)),
    case when coalesce(new.raw_user_meta_data->>'funcao', '') = 'instrutor' then 'instrutor' else 'aluno' end
  )
  on conflict (id) do nothing;

  insert into public.assinaturas (aluno_id, plano_id, status, valor, proxima_cobranca)
  select new.id, p.id, 'ativa', p.valor, (current_date + interval '30 days')::date
  from public.planos p
  where p.nome = 'Plano Mensal'
  limit 1;

  insert into public.pagamentos (aluno_id, descricao, valor, status, metodo, data)
  select new.id, 'Mensalidade - Plano Mensal', p.valor, 'pago', 'PIX', current_date
  from public.planos p
  where p.nome = 'Plano Mensal'
  limit 1;

  insert into public.aluno_treinos (aluno_id, treino_id)
  select new.id, t.id from public.treinos t
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Dados de demonstração mais realistas (seguro para reexecutar)
-- ---------------------------------------------------------------------------

update public.alunos a
set
  nome = case u.email
    when 'julinhosp83@gmail.com' then 'Júlio Abreu'
    when 'samuel.abreux@gmail.com' then 'Samuel Abreu'
    when 'aluno.teste@fitaluno.com' then 'Aluno Teste'
    else initcap(replace(split_part(coalesce(u.email, 'aluno'), '@', 1), '.', ' '))
  end,
  telefone = case u.email
    when 'julinhosp83@gmail.com' then '(11) 99999-1001'
    when 'samuel.abreux@gmail.com' then '(11) 99999-1002'
    when 'aluno.teste@fitaluno.com' then '(11) 99999-1003'
    else '(11) 98888-0000'
  end,
  funcao = case
    when u.email in ('julinhosp83@gmail.com', 'samuel.abreux@gmail.com') then 'instrutor'
    else 'aluno'
  end
from auth.users u
where a.id = u.id;

insert into public.treinos (id, titulo, descricao, nivel, duracao_min) values
  ('b0000000-0000-4000-8000-000000000004', 'Treino D - Hipertrofia', 'Séries mais longas e carga progressiva para ganho de massa.', 'avançado', 60),
  ('b0000000-0000-4000-8000-000000000005', 'Treino E - Mobilidade e Core', 'Mobilidade articular, estabilidade e resistência abdominal.', 'iniciante', 30)
on conflict (id) do nothing;

insert into public.treino_exercicios (id, treino_id, nome, series, repeticoes, carga_sugerida, video_url, ordem) values
  ('c0000000-0000-4000-8000-000000000010', 'b0000000-0000-4000-8000-000000000004', 'Supino inclinado halteres', 5, '8-10', '28 kg', null, 1),
  ('c0000000-0000-4000-8000-000000000011', 'b0000000-0000-4000-8000-000000000004', 'Agachamento hack', 4, '10-12', '120 kg', null, 2),
  ('c0000000-0000-4000-8000-000000000012', 'b0000000-0000-4000-8000-000000000004', 'Barra fixa pegada neutra', 4, '8-10', null, null, 3),
  ('c0000000-0000-4000-8000-000000000013', 'b0000000-0000-4000-8000-000000000005', 'Cat-cow', 2, '12', null, null, 1),
  ('c0000000-0000-4000-8000-000000000014', 'b0000000-0000-4000-8000-000000000005', 'Dead bug', 3, '10 cada lado', null, null, 2),
  ('c0000000-0000-4000-8000-000000000015', 'b0000000-0000-4000-8000-000000000005', 'Prancha lateral', 3, '30 seg', null, null, 3)
on conflict (id) do nothing;

insert into public.aluno_treinos (aluno_id, treino_id)
select a.id, t.id
from public.alunos a
cross join public.treinos t
where t.id in ('b0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000005')
on conflict do nothing;

insert into public.treino_conclusoes (aluno_id, treino_id, concluido_em)
select a.id, t.id, now() - interval '2 days'
from public.alunos a
join auth.users u on u.id = a.id
cross join public.treinos t
where u.email = 'aluno.teste@fitaluno.com'
  and t.id in ('b0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000005')
on conflict do nothing;

insert into public.pagamentos (id, aluno_id, descricao, valor, status, metodo, data)
select 'd0000000-0000-4000-8000-000000000001', u.id, 'Mensalidade - Plano Mensal', 99.90, 'pago', 'PIX', (current_date - interval '1 month')::date
from auth.users u where u.email = 'aluno.teste@fitaluno.com'
on conflict (id) do nothing;

insert into public.pagamentos (id, aluno_id, descricao, valor, status, metodo, data)
select 'd0000000-0000-4000-8000-000000000002', u.id, 'Mensalidade - Plano Mensal', 99.90, 'pago', 'PIX', (current_date - interval '2 months')::date
from auth.users u where u.email = 'aluno.teste@fitaluno.com'
on conflict (id) do nothing;

insert into public.pagamentos (id, aluno_id, descricao, valor, status, metodo, data)
select 'd0000000-0000-4000-8000-000000000003', u.id, 'Mensalidade - Plano Mensal', 99.90, 'pago', 'PIX', (current_date - interval '3 months')::date
from auth.users u where u.email = 'aluno.teste@fitaluno.com'
on conflict (id) do nothing;

insert into public.pagamentos (id, aluno_id, descricao, valor, status, metodo, data)
select 'd0000000-0000-4000-8000-000000000004', u.id, 'Mensalidade - Plano Mensal', 99.90, 'pago', 'PIX', (current_date - interval '1 month')::date
from auth.users u where u.email = 'julinhosp83@gmail.com'
on conflict (id) do nothing;

insert into public.pagamentos (id, aluno_id, descricao, valor, status, metodo, data)
select 'd0000000-0000-4000-8000-000000000005', u.id, 'Mensalidade - Plano Mensal', 99.90, 'pago', 'PIX', (current_date - interval '2 months')::date
from auth.users u where u.email = 'julinhosp83@gmail.com'
on conflict (id) do nothing;

insert into public.pagamentos (id, aluno_id, descricao, valor, status, metodo, data)
select 'd0000000-0000-4000-8000-000000000006', u.id, 'Mensalidade - Plano Mensal', 99.90, 'pago', 'PIX', (current_date - interval '3 months')::date
from auth.users u where u.email = 'julinhosp83@gmail.com'
on conflict (id) do nothing;

update public.assinaturas
set proxima_cobranca = (current_date + interval '17 days')::date
where aluno_id in (
  select id from auth.users
  where email in ('aluno.teste@fitaluno.com', 'julinhosp83@gmail.com')
);
