-- Plantilla. Reemplaza los dos correos por los reales y ejecútalo UNA vez en el SQL Editor
-- de Supabase. No guardes aquí los correos reales si el repositorio es público.
insert into miembros (paciente_id, usuario_id)
select m.id, u.id
from auth.users m, auth.users u
where m.email = 'CORREO_MAMA'
  and u.email in ('CORREO_MAMA', 'CORREO_TUYO');
