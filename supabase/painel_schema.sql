-- Painel Pessoal: tabela única de dados (uma linha por chave por usuário)
-- Rode este script inteiro no Supabase: SQL Editor > New query > colar > Run
-- Pode rodar de novo sem problema: não apaga nada.

create table if not exists painel_dados (
  user_id    uuid        not null references auth.users(id) on delete cascade default auth.uid(),
  chave      text        not null,               -- ex.: "financas", "obras", "fazenda"
  valor      jsonb,                               -- o conteúdo da chave
  atualizado timestamptz not null default now(),
  primary key (user_id, chave)
);

-- Segurança: cada usuário só lê e grava as próprias linhas
alter table painel_dados enable row level security;

drop policy if exists "dono_le"     on painel_dados;
drop policy if exists "dono_insere" on painel_dados;
drop policy if exists "dono_altera" on painel_dados;
drop policy if exists "dono_apaga"  on painel_dados;

create policy "dono_le"     on painel_dados for select to authenticated using (user_id = auth.uid());
create policy "dono_insere" on painel_dados for insert to authenticated with check (user_id = auth.uid());
create policy "dono_altera" on painel_dados for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "dono_apaga"  on painel_dados for delete to authenticated using (user_id = auth.uid());

-- Mantém "atualizado" sempre com a hora do servidor
create or replace function painel_dados_tocar() returns trigger language plpgsql as $$
begin new.atualizado := now(); return new; end $$;

drop trigger if exists painel_dados_tocar on painel_dados;
create trigger painel_dados_tocar before insert or update on painel_dados
  for each row execute function painel_dados_tocar();
