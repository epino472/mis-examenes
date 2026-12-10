"""Sube el histórico (web/data.json + data/informes.json) a Supabase, una sola vez.
Pide correo y contraseña por terminal (no se guardan). Los datos nunca pasan por GitHub."""
import json, getpass, urllib.request, urllib.error, re, pathlib, sys, ssl, os

# Python.org en macOS a veces no trae certificados: usa los del sistema.
CTX = ssl.create_default_context(cafile='/etc/ssl/cert.pem') if os.path.exists('/etc/ssl/cert.pem') else ssl.create_default_context()

ROOT = pathlib.Path(__file__).resolve().parent.parent
cfg = open(ROOT / 'web/config.js').read()
URL = re.search(r"SUPABASE_URL:\s*'([^']+)'", cfg).group(1)
KEY = re.search(r"SUPABASE_KEY:\s*'([^']+)'", cfg).group(1)

def call(path, body=None, token=None, method=None, prefer=None):
    h = {'apikey': KEY, 'Content-Type': 'application/json'}
    if token: h['Authorization'] = 'Bearer ' + token
    if prefer: h['Prefer'] = prefer
    req = urllib.request.Request(URL + path, json.dumps(body).encode() if body is not None else None, h, method=method)
    try:
        with urllib.request.urlopen(req, context=CTX) as r:
            t = r.read().decode()
            return json.loads(t) if t else None
    except urllib.error.HTTPError as e:
        sys.exit(f'Error {e.code}: {e.read().decode()[:300]}')

email = input('Correo: ').strip()
pw = getpass.getpass('Contraseña (no se ve al escribir): ')
tok = call('/auth/v1/token?grant_type=password', {'email': email, 'password': pw})['access_token']
pac = call('/rest/v1/miembros?select=paciente_id&limit=1', token=tok)
if not pac: sys.exit('Esta cuenta no está vinculada (falta vincular.sql).')
pid = pac[0]['paciente_id']
ya = call('/rest/v1/resultados?select=id&limit=1', token=tok)
if ya: sys.exit('Ya hay resultados cargados; no se importa de nuevo para no duplicar.')

data = json.load(open(ROOT / 'data/data.json'))
rows = []
for i in data['indicadores']:
    for fecha, v in i['points']:
        lo, hi = i['lo'], i['hi']
        flag = 'alto' if hi is not None and v > hi else 'bajo' if lo is not None and v < lo else None
        ref = f'{lo} - {hi}' if lo is not None and hi is not None else (f'hasta {hi}' if hi is not None else (f'desde {lo}' if lo is not None else None))
        rows.append(dict(paciente_id=pid, fecha=fecha, seccion=i['group'], examen=i['name'], valor=v,
                         unidad=i['unit'] or None, ref_min=lo, ref_max=hi, ref_texto=ref, flag=flag))
for k in range(0, len(rows), 200):
    call('/rest/v1/resultados', rows[k:k+200], tok, 'POST', 'return=minimal')
inf = json.load(open(ROOT / 'data/informes.json'))
call('/rest/v1/informes', [dict(paciente_id=pid, fecha=r['fecha'], tipo=r['tipo'], titulo=r['tipo'],
                                 resumen=r['conclusion'], nivel=r['nivel']) for r in inf], tok, 'POST', 'return=minimal')
print(f'Listo: {len(rows)} valores y {len(inf)} informes subidos.')
