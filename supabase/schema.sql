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

-- Os treinos são disponibilizados a todos os alunos automaticamente: não há mais
-- tabela de vínculos manuais (aluno_treinos).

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

create index if not exists idx_exercicios_treino on public.treino_exercicios(treino_id);
create index if not exists idx_pagamentos_aluno on public.pagamentos(aluno_id);
create index if not exists idx_assinaturas_aluno on public.assinaturas(aluno_id);

-- ---------------------------------------------------------------------------
-- Migração (segura para reexecutar): remove o papel de instrutor e os vínculos
-- manuais de treinos. Todos os treinos passam a valer para todos os alunos.
-- ---------------------------------------------------------------------------

drop policy if exists "aluno le proprio perfil" on public.alunos;
drop policy if exists "instrutor cria treino" on public.treinos;
drop policy if exists "instrutor edita treino" on public.treinos;
drop policy if exists "instrutor exclui treino" on public.treinos;
drop policy if exists "instrutor cria exercicio" on public.treino_exercicios;
drop policy if exists "instrutor edita exercicio" on public.treino_exercicios;
drop policy if exists "instrutor exclui exercicio" on public.treino_exercicios;

do $$
begin
  if to_regclass('public.aluno_treinos') is not null then
    drop table public.aluno_treinos cascade;
  end if;
end $$;

alter table public.alunos drop column if exists funcao;
drop function if exists public.is_instrutor();

-- ---------------------------------------------------------------------------
-- Row Level Security: cada aluno vê somente os próprios dados
-- ---------------------------------------------------------------------------

alter table public.alunos enable row level security;
alter table public.planos enable row level security;
alter table public.treinos enable row level security;
alter table public.treino_exercicios enable row level security;
alter table public.treino_conclusoes enable row level security;
alter table public.assinaturas enable row level security;
alter table public.pagamentos enable row level security;

drop policy if exists "aluno le proprio perfil" on public.alunos;
create policy "aluno le proprio perfil" on public.alunos
  for select using (auth.uid() = id);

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

-- Catálogo de treinos: leitura para alunos autenticados, escrita apenas pelo
-- administrador do banco (fora do app). Qualquer treino cadastrado aparece para
-- todos os alunos, sem atribuição manual.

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
  -- Treino A - Força
  ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'Supino reto', 4, '8-10', '40 kg', 'https://www.youtube.com/results?search_query=supino+reto+execu%C3%A7%C3%A3o+correta', 1),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', 'Agachamento livre', 4, '10-12', '60 kg', 'https://www.youtube.com/results?search_query=agachamento+livre+execu%C3%A7%C3%A3o+correta', 2),
  ('c0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000001', 'Remada sentada', 3, '12', '50 kg', 'https://www.youtube.com/results?search_query=remada+sentada+execu%C3%A7%C3%A3o+correta', 3),
  ('c0000000-0000-4000-8000-000000000016', 'b0000000-0000-4000-8000-000000000001', 'Desenvolvimento com halteres', 3, '10-12', '14 kg', 'https://www.youtube.com/results?search_query=desenvolvimento+com+halteres+ombro+execu%C3%A7%C3%A3o', 4),
  ('c0000000-0000-4000-8000-000000000017', 'b0000000-0000-4000-8000-000000000001', 'Leg press 45°', 4, '10-12', '120 kg', 'https://www.youtube.com/results?search_query=leg+press+45+graus+execu%C3%A7%C3%A3o', 5),
  ('c0000000-0000-4000-8000-000000000018', 'b0000000-0000-4000-8000-000000000001', 'Puxada na frente', 3, '10-12', '45 kg', 'https://www.youtube.com/results?search_query=puxada+na+frente+pulley+execu%C3%A7%C3%A3o', 6),
  ('c0000000-0000-4000-8000-000000000019', 'b0000000-0000-4000-8000-000000000001', 'Rosca direta com barra', 3, '10-12', '20 kg', 'https://www.youtube.com/results?search_query=rosca+direta+com+barra+execu%C3%A7%C3%A3o', 7),
  -- Treino B - Cardio e Core
  ('c0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000002', 'Esteira ergométrica', 1, '20 min', null, 'https://www.youtube.com/results?search_query=esteira+ergom%C3%A9trica+treino+cardio', 1),
  ('c0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000002', 'Prancha isométrica', 3, '45 seg', null, 'https://www.youtube.com/results?search_query=prancha+isom%C3%A9trica+abdominal+execu%C3%A7%C3%A3o', 2),
  ('c0000000-0000-4000-8000-000000000006', 'b0000000-0000-4000-8000-000000000002', 'Abdominal crunch', 3, '20', null, 'https://www.youtube.com/results?search_query=abdominal+crunch+execu%C3%A7%C3%A3o+correta', 3),
  ('c0000000-0000-4000-8000-000000000020', 'b0000000-0000-4000-8000-000000000002', 'Polichinelos', 3, '30 seg', null, 'https://www.youtube.com/results?search_query=polichinelos+exerc%C3%ADcio+cardio+execu%C3%A7%C3%A3o', 4),
  ('c0000000-0000-4000-8000-000000000021', 'b0000000-0000-4000-8000-000000000002', 'Mountain climber', 3, '30 seg', null, 'https://www.youtube.com/results?search_query=mountain+climber+exerc%C3%ADcio+execu%C3%A7%C3%A3o', 5),
  ('c0000000-0000-4000-8000-000000000022', 'b0000000-0000-4000-8000-000000000002', 'Abdominal bicicleta', 3, '20 cada lado', null, 'https://www.youtube.com/results?search_query=abdominal+bicicleta+execu%C3%A7%C3%A3o+correta', 6),
  ('c0000000-0000-4000-8000-000000000023', 'b0000000-0000-4000-8000-000000000002', 'Elevação de pernas', 3, '12-15', null, 'https://www.youtube.com/results?search_query=eleva%C3%A7%C3%A3o+de+pernas+abdominal+execu%C3%A7%C3%A3o', 7),
  -- Treino C - Full Body
  ('c0000000-0000-4000-8000-000000000007', 'b0000000-0000-4000-8000-000000000003', 'Levantamento terra', 3, '6-8', '80 kg', 'https://www.youtube.com/results?search_query=levantamento+terra+execu%C3%A7%C3%A3o+correta', 1),
  ('c0000000-0000-4000-8000-000000000008', 'b0000000-0000-4000-8000-000000000003', 'Flexão de braço', 3, '15', null, 'https://www.youtube.com/results?search_query=flex%C3%A3o+de+bra%C3%A7o+execu%C3%A7%C3%A3o+correta', 2),
  ('c0000000-0000-4000-8000-000000000009', 'b0000000-0000-4000-8000-000000000003', 'Bike ergométrica', 1, '15 min', null, 'https://www.youtube.com/results?search_query=bike+ergom%C3%A9trica+treino+cardio', 3),
  ('c0000000-0000-4000-8000-000000000024', 'b0000000-0000-4000-8000-000000000003', 'Afundo com halteres', 3, '10 cada perna', '10 kg', 'https://www.youtube.com/results?search_query=afundo+com+halteres+execu%C3%A7%C3%A3o', 4),
  ('c0000000-0000-4000-8000-000000000025', 'b0000000-0000-4000-8000-000000000003', 'Remada curvada', 3, '10-12', '30 kg', 'https://www.youtube.com/results?search_query=remada+curvada+com+barra+execu%C3%A7%C3%A3o', 5),
  ('c0000000-0000-4000-8000-000000000026', 'b0000000-0000-4000-8000-000000000003', 'Desenvolvimento militar', 3, '10-12', '20 kg', 'https://www.youtube.com/results?search_query=desenvolvimento+militar+barra+execu%C3%A7%C3%A3o', 6),
  ('c0000000-0000-4000-8000-000000000027', 'b0000000-0000-4000-8000-000000000003', 'Prancha abdominal', 3, '40 seg', null, 'https://www.youtube.com/results?search_query=prancha+abdominal+execu%C3%A7%C3%A3o+correta', 7)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Novo usuário: cria perfil e assinatura (os treinos já são automáticos)
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.alunos (id, nome)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nome', split_part(coalesce(new.email, 'aluno'), '@', 1))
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
  end
from auth.users u
where a.id = u.id;

insert into public.treinos (id, titulo, descricao, nivel, duracao_min) values
  ('b0000000-0000-4000-8000-000000000004', 'Treino D - Hipertrofia', 'Séries mais longas e carga progressiva para ganho de massa.', 'avançado', 60),
  ('b0000000-0000-4000-8000-000000000005', 'Treino E - Mobilidade e Core', 'Mobilidade articular, estabilidade e resistência abdominal.', 'iniciante', 30)
on conflict (id) do nothing;

insert into public.treino_exercicios (id, treino_id, nome, series, repeticoes, carga_sugerida, video_url, ordem) values
  ('c0000000-0000-4000-8000-000000000010', 'b0000000-0000-4000-8000-000000000004', 'Supino inclinado halteres', 5, '8-10', '28 kg', 'https://www.youtube.com/results?search_query=supino+inclinado+com+halteres+execu%C3%A7%C3%A3o', 1),
  ('c0000000-0000-4000-8000-000000000011', 'b0000000-0000-4000-8000-000000000004', 'Agachamento hack', 4, '10-12', '120 kg', 'https://www.youtube.com/results?search_query=agachamento+hack+execu%C3%A7%C3%A3o', 2),
  ('c0000000-0000-4000-8000-000000000012', 'b0000000-0000-4000-8000-000000000004', 'Barra fixa pegada neutra', 4, '8-10', null, 'https://www.youtube.com/results?search_query=barra+fixa+pegada+neutra+execu%C3%A7%C3%A3o', 3),
  ('c0000000-0000-4000-8000-000000000028', 'b0000000-0000-4000-8000-000000000004', 'Rosca alternada com halteres', 4, '10-12', '14 kg', 'https://www.youtube.com/results?search_query=rosca+alternada+com+halteres+execu%C3%A7%C3%A3o', 4),
  ('c0000000-0000-4000-8000-000000000029', 'b0000000-0000-4000-8000-000000000004', 'Tríceps testa com barra', 4, '10-12', '20 kg', 'https://www.youtube.com/results?search_query=tr%C3%ADceps+testa+com+barra+execu%C3%A7%C3%A3o', 5),
  ('c0000000-0000-4000-8000-000000000030', 'b0000000-0000-4000-8000-000000000004', 'Elevação lateral', 4, '12-15', '10 kg', 'https://www.youtube.com/results?search_query=eleva%C3%A7%C3%A3o+lateral+ombro+execu%C3%A7%C3%A3o', 6),
  ('c0000000-0000-4000-8000-000000000031', 'b0000000-0000-4000-8000-000000000004', 'Cadeira extensora', 4, '12-15', '50 kg', 'https://www.youtube.com/results?search_query=cadeira+extensora+execu%C3%A7%C3%A3o', 7),
  ('c0000000-0000-4000-8000-000000000013', 'b0000000-0000-4000-8000-000000000005', 'Cat-cow', 2, '12', null, 'https://www.youtube.com/results?search_query=cat+cow+exerc%C3%ADcio+execu%C3%A7%C3%A3o', 1),
  ('c0000000-0000-4000-8000-000000000014', 'b0000000-0000-4000-8000-000000000005', 'Dead bug', 3, '10 cada lado', null, 'https://www.youtube.com/results?search_query=dead+bug+exerc%C3%ADcio+execu%C3%A7%C3%A3o', 2),
  ('c0000000-0000-4000-8000-000000000015', 'b0000000-0000-4000-8000-000000000005', 'Prancha lateral', 3, '30 seg', null, 'https://www.youtube.com/results?search_query=prancha+lateral+execu%C3%A7%C3%A3o', 3),
  ('c0000000-0000-4000-8000-000000000032', 'b0000000-0000-4000-8000-000000000005', 'Mobilidade de quadril 90/90', 2, '10 cada lado', null, 'https://www.youtube.com/results?search_query=mobilidade+de+quadril+90+90+execu%C3%A7%C3%A3o', 4),
  ('c0000000-0000-4000-8000-000000000033', 'b0000000-0000-4000-8000-000000000005', 'Alongamento de isquiotibiais', 2, '30 seg', null, 'https://www.youtube.com/results?search_query=alongamento+de+isquiotibiais+execu%C3%A7%C3%A3o', 5),
  ('c0000000-0000-4000-8000-000000000034', 'b0000000-0000-4000-8000-000000000005', 'Bird dog', 3, '10 cada lado', null, 'https://www.youtube.com/results?search_query=bird+dog+exerc%C3%ADcio+execu%C3%A7%C3%A3o', 6),
  ('c0000000-0000-4000-8000-000000000035', 'b0000000-0000-4000-8000-000000000005', 'Ponte de glúteo', 3, '15', null, 'https://www.youtube.com/results?search_query=ponte+de+gl%C3%BAteo+execu%C3%A7%C3%A3o', 7)
on conflict (id) do nothing;

-- Garante vídeo de demonstração em todos os exercícios já cadastrados. Os inserts
-- acima usam "on conflict do nothing", então este update cobre bancos existentes.
update public.treino_exercicios as e
set video_url = v.video_url
from (values
  ('c0000000-0000-4000-8000-000000000001'::uuid, 'https://www.youtube.com/results?search_query=supino+reto+execu%C3%A7%C3%A3o+correta'),
  ('c0000000-0000-4000-8000-000000000002'::uuid, 'https://www.youtube.com/results?search_query=agachamento+livre+execu%C3%A7%C3%A3o+correta'),
  ('c0000000-0000-4000-8000-000000000003'::uuid, 'https://www.youtube.com/results?search_query=remada+sentada+execu%C3%A7%C3%A3o+correta'),
  ('c0000000-0000-4000-8000-000000000004'::uuid, 'https://www.youtube.com/results?search_query=esteira+ergom%C3%A9trica+treino+cardio'),
  ('c0000000-0000-4000-8000-000000000005'::uuid, 'https://www.youtube.com/results?search_query=prancha+isom%C3%A9trica+abdominal+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000006'::uuid, 'https://www.youtube.com/results?search_query=abdominal+crunch+execu%C3%A7%C3%A3o+correta'),
  ('c0000000-0000-4000-8000-000000000007'::uuid, 'https://www.youtube.com/results?search_query=levantamento+terra+execu%C3%A7%C3%A3o+correta'),
  ('c0000000-0000-4000-8000-000000000008'::uuid, 'https://www.youtube.com/results?search_query=flex%C3%A3o+de+bra%C3%A7o+execu%C3%A7%C3%A3o+correta'),
  ('c0000000-0000-4000-8000-000000000009'::uuid, 'https://www.youtube.com/results?search_query=bike+ergom%C3%A9trica+treino+cardio'),
  ('c0000000-0000-4000-8000-000000000010'::uuid, 'https://www.youtube.com/results?search_query=supino+inclinado+com+halteres+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000011'::uuid, 'https://www.youtube.com/results?search_query=agachamento+hack+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000012'::uuid, 'https://www.youtube.com/results?search_query=barra+fixa+pegada+neutra+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000013'::uuid, 'https://www.youtube.com/results?search_query=cat+cow+exerc%C3%ADcio+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000014'::uuid, 'https://www.youtube.com/results?search_query=dead+bug+exerc%C3%ADcio+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000015'::uuid, 'https://www.youtube.com/results?search_query=prancha+lateral+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000016'::uuid, 'https://www.youtube.com/results?search_query=desenvolvimento+com+halteres+ombro+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000017'::uuid, 'https://www.youtube.com/results?search_query=leg+press+45+graus+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000018'::uuid, 'https://www.youtube.com/results?search_query=puxada+na+frente+pulley+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000019'::uuid, 'https://www.youtube.com/results?search_query=rosca+direta+com+barra+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000020'::uuid, 'https://www.youtube.com/results?search_query=polichinelos+exerc%C3%ADcio+cardio+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000021'::uuid, 'https://www.youtube.com/results?search_query=mountain+climber+exerc%C3%ADcio+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000022'::uuid, 'https://www.youtube.com/results?search_query=abdominal+bicicleta+execu%C3%A7%C3%A3o+correta'),
  ('c0000000-0000-4000-8000-000000000023'::uuid, 'https://www.youtube.com/results?search_query=eleva%C3%A7%C3%A3o+de+pernas+abdominal+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000024'::uuid, 'https://www.youtube.com/results?search_query=afundo+com+halteres+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000025'::uuid, 'https://www.youtube.com/results?search_query=remada+curvada+com+barra+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000026'::uuid, 'https://www.youtube.com/results?search_query=desenvolvimento+militar+barra+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000027'::uuid, 'https://www.youtube.com/results?search_query=prancha+abdominal+execu%C3%A7%C3%A3o+correta'),
  ('c0000000-0000-4000-8000-000000000028'::uuid, 'https://www.youtube.com/results?search_query=rosca+alternada+com+halteres+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000029'::uuid, 'https://www.youtube.com/results?search_query=tr%C3%ADceps+testa+com+barra+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000030'::uuid, 'https://www.youtube.com/results?search_query=eleva%C3%A7%C3%A3o+lateral+ombro+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000031'::uuid, 'https://www.youtube.com/results?search_query=cadeira+extensora+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000032'::uuid, 'https://www.youtube.com/results?search_query=mobilidade+de+quadril+90+90+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000033'::uuid, 'https://www.youtube.com/results?search_query=alongamento+de+isquiotibiais+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000034'::uuid, 'https://www.youtube.com/results?search_query=bird+dog+exerc%C3%ADcio+execu%C3%A7%C3%A3o'),
  ('c0000000-0000-4000-8000-000000000035'::uuid, 'https://www.youtube.com/results?search_query=ponte+de+gl%C3%BAteo+execu%C3%A7%C3%A3o')
) as v(id, video_url)
where e.id = v.id
  and e.video_url is distinct from v.video_url;

-- Rede de segurança: qualquer exercício extra cadastrado sem link também ganha
-- uma busca de demonstração. Assim nenhum treino fica sem vídeo.
update public.treino_exercicios
set video_url = 'https://www.youtube.com/results?search_query=' || replace(trim(nome), ' ', '+')
where video_url is null;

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

-- Histórico com exemplos de PIX, cartão de crédito e cartão de débito.
update public.pagamentos
set metodo = 'Cartão de crédito Visa •••• 4242'
where id = 'd0000000-0000-4000-8000-000000000002';

update public.pagamentos
set metodo = 'Cartão de débito Mastercard •••• 1881'
where id = 'd0000000-0000-4000-8000-000000000005';
