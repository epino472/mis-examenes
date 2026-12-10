-- Esquema privado para la app de exámenes. Se pega en Supabase > SQL Editor.
-- Seguridad: Row Level Security; solo usuarios listados en "miembros" ven los datos.

create table miembros (
  paciente_id uuid not null,          -- id (auth.users) de la mamá
  usuario_id  uuid not null,          -- quien puede ver/editar (mamá y Esteban)
  primary key (paciente_id, usuario_id)
);

create or replace function es_miembro(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from miembros m
                 where m.paciente_id = p and m.usuario_id = auth.uid());
$$;

create table documentos (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null,
  ruta text not null,                 -- ruta en Storage (bucket privado "pdfs")
  nombre text,
  estado text not null default 'pendiente',   -- pendiente | confirmado
  extraido jsonb,                     -- lo que leyó la IA, a confirmar
  creado timestamptz default now()
);

create table resultados (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null,
  documento_id uuid references documentos(id) on delete set null,
  fecha date not null,
  seccion text,
  examen text not null,
  valor numeric,
  valor_texto text,
  unidad text,
  ref_min numeric,
  ref_max numeric,
  ref_texto text,
  flag text,                          -- alto | bajo | null
  creado timestamptz default now()
);
create index on resultados (paciente_id, examen, fecha);

create table informes (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null,
  documento_id uuid references documentos(id) on delete set null,
  fecha date not null,
  tipo text,
  titulo text not null,
  resumen text,
  nivel text default 'ok',            -- ok | atencion
  explicacion text,                   -- explicación completa en lenguaje simple (IA)
  creado timestamptz default now()
);

create table medicamentos (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null,
  nombre text not null,
  dosis text,
  notas text,
  activo boolean default true
);

create table interpretaciones (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null,
  documento_id uuid references documentos(id) on delete cascade,
  texto text not null,
  creado timestamptz default now()
);

-- RLS: todo cerrado salvo para miembros
do $$
declare t text;
begin
  foreach t in array array['documentos','resultados','informes','medicamentos','interpretaciones'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "miembros" on %I for all to authenticated
                    using (es_miembro(paciente_id)) with check (es_miembro(paciente_id))', t);
  end loop;
end $$;

alter table miembros enable row level security;
create policy "ver mis filas" on miembros for select to authenticated
  using (usuario_id = auth.uid());

-- Storage: bucket privado "pdfs" (crear en el panel), carpeta = id del paciente
-- create policy "pdfs miembros" on storage.objects for all to authenticated
--   using (bucket_id = 'pdfs' and es_miembro((storage.foldername(name))[1]::uuid))
--   with check (bucket_id = 'pdfs' and es_miembro((storage.foldername(name))[1]::uuid));

-- Permisos de la Data API: solo usuarios con login (nunca el rol anon)
grant usage on schema public to authenticated;
grant select, insert, update, delete on
  documentos, resultados, informes, medicamentos, interpretaciones to authenticated;
grant select on miembros to authenticated;
grant execute on function es_miembro(uuid) to authenticated;

-- Si la tabla informes ya existía antes de esta versión:
-- alter table informes add column if not exists explicacion text;
