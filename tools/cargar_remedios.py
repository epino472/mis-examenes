"""Carga los remedios desde data/remedios.txt (una línea por remedio: nombre | dosis | notas).
Pide correo y contraseña por terminal. El archivo está en data/, que no se sube a GitHub."""
import json, getpass, urllib.request, urllib.error, re, pathlib, sys, ssl, os

ROOT = pathlib.Path(__file__).resolve().parent.parent
cfg = open(ROOT / 'web/config.js').read()
URL = re.search(r"SUPABASE_URL:\s*'([^']+)'", cfg).group(1)
KEY = re.search(r"SUPABASE_KEY:\s*'([^']+)'", cfg).group(1)
CTX = ssl.create_default_context(cafile='/etc/ssl/cert.pem') if os.path.exists('/etc/ssl/cert.pem') else ssl.create_default_context()

def call(path, body=None, token=None, prefer=None):
    h = {'apikey': KEY, 'Content-Type': 'application/json'}
    if token: h['Authorization'] = 'Bearer ' + token
    if prefer: h['Prefer'] = prefer
    req = urllib.request.Request(URL + path, json.dumps(body).encode() if body is not None else None, h)
    try:
        with urllib.request.urlopen(req, context=CTX) as r:
            t = r.read().decode(); return json.loads(t) if t else None
    except urllib.error.HTTPError as e:
        sys.exit(f'Error {e.code}: {e.read().decode()[:300]}')

filas = []
for ln in open(ROOT / 'data/remedios.txt', encoding='utf-8'):
    ln = ln.strip()
    if not ln or ln.startswith('#'): continue
    p = [x.strip() or None for x in ln.split('|')] + [None, None]
    filas.append({'nombre': p[0], 'dosis': p[1], 'notas': p[2]})
if not filas: sys.exit('data/remedios.txt está vacío.')

email = input('Correo: ').strip()
tok = call('/auth/v1/token?grant_type=password', {'email': email, 'password': getpass.getpass('Contraseña (no se ve): ')})['access_token']
pid = (call('/rest/v1/miembros?select=paciente_id&limit=1', token=tok) or [{}])[0].get('paciente_id')
if not pid: sys.exit('Cuenta sin vincular.')
ya = {r['nombre'].lower() for r in call('/rest/v1/medicamentos?select=nombre', token=tok)}
nuevas = [dict(f, paciente_id=pid) for f in filas if f['nombre'].lower() not in ya]
if nuevas: call('/rest/v1/medicamentos', nuevas, tok, 'return=minimal')
print(f'Listo: {len(nuevas)} remedios cargados, {len(filas) - len(nuevas)} ya estaban.')
