"""Convierte la base verificada (CSV) + informes a web/data.json. Solo local: los datos de salud NO se suben a ningún repo."""
import csv, json, re, collections
SRC = '/Users/epino472/Documents/Claude/examenes-mama/base/laboratorio.csv'
REPORTS = '/Users/epino472/Documents/Claude/examenes-app/data/informes.json'
OUT = '/Users/epino472/Documents/Claude/examenes-app/data/data.json'

GROUPS = {
    'Azúcar': ['GLUCOSA', 'HEMOGLOBINA GLICADA', 'PROMEDIO ESTIMADO GLUCOSA'],
    'Colesterol': ['COLESTEROL TOTAL', 'COLESTEROL LDL', 'COLESTEROL HDL', 'COLESTEROL NO HDL', 'COLESTEROL VLDL', 'TRIGLICERIDOS'],
    'Hígado': ['GOT/AST', 'GPT/ALT', 'GGT', 'FOSFATASAS ALCALINAS', 'BILIRRUBINA TOTAL', 'BILIRRUBINA DIRECTA', 'BILIRRUBINA INDIRECTA', 'ALBUMINA', 'PROTEINAS TOTALES', 'FIB-4'],
    'Riñón': ['CREATININA', 'IFG CKD-EPI', 'IFG MDRD-4', 'NITROGENO UREICO', 'UREMIA', 'ACIDO URICO'],
    'Sangre': ['HEMOGLOBINA', 'HEMATOCRITO', 'RECUENTO DE ERITROCITOS', 'VCM', 'HCM', 'CHCM', 'RDW', 'RECUENTO DE LEUCOCITOS', 'RECUENTO DE PLAQUETAS', 'FERRITINA'],
    'Inflamación': ['PROTEINA C REACTIVA', 'VHS'],
    'Tiroides': ['TSH', 'T4 LIBRE'],
    'Vitaminas y minerales': ['25 OH VITAMINA D', 'VITAMINA B12', 'CALCIO', 'FOSFORO', 'MAGNESIO', 'ELECTROLITO SODIO', 'ELECTROLITO POTASIO', 'ELECTROLITO CLORO'],
}
PRETTY = {
    'GOT/AST': 'GOT (AST)', 'GPT/ALT': 'GPT (ALT)', 'GGT': 'GGT', 'IFG CKD-EPI': 'Filtración renal (VFG)',
    'HEMOGLOBINA GLICADA': 'Hemoglobina glicada (HbA1c)', '25 OH VITAMINA D': 'Vitamina D', 'PROTEINA C REACTIVA': 'Proteína C reactiva (PCR)',
    'VHS': 'VHS', 'TSH': 'TSH', 'VCM': 'VCM', 'RDW': 'RDW', 'FERRITINA': 'Ferritina',
}
def pretty(n):
    return PRETTY.get(n) or n.capitalize()

def num(s):
    s = s.replace(',', '.').lstrip('<>').strip()
    try: return float(s)
    except ValueError: return None

def parse_ref(ref):
    r = re.sub(r'(?<=\d) (?=\d{3}\b)', '', ref.strip())
    r = re.sub(r'^Normal\s*', '', r, flags=re.I)
    m = re.match(r'^(-?\d[\d\.]*)\s*-\s*(-?\d[\d\.]*)', r)
    if m: return num(m.group(1)), num(m.group(2))
    m = re.match(r'^(?:Hasta|Menor a|<)\s*(\d[\d\.]*)', r, re.I)
    if m: return None, num(m.group(1))
    m = re.match(r'^(?:Desde|Mayor a|>)\s*(\d[\d\.]*)', r, re.I)
    if m: return num(m.group(1)), None
    return None, None

by = collections.OrderedDict()
for row in csv.DictReader(open(SRC)):
    v = num(row['valor'])
    if v is None: continue
    key = row['examen'].upper()
    if key == 'COLESTEROL TOTAL': key = 'COLESTEROL TOTAL'
    d = by.setdefault(key, {'name': pretty(row['examen'] if row['examen'] not in GROUPS else row['examen']), 'key': key, 'unit': row['unidad'], 'lo': None, 'hi': None, 'points': {}})
    lo, hi = parse_ref(row['ref'])
    if lo is not None or hi is not None: d['lo'], d['hi'] = lo, hi
    d['points'].setdefault(row['fecha'], v)

def group_of(key):
    for g, names in GROUPS.items():
        if key in names: return g
    return 'Otros'
items = []
for key, d in by.items():
    d['group'] = group_of(key)
    d['points'] = sorted([[k, v] for k, v in d['points'].items()])
    d['name'] = pretty(key) if key in PRETTY else key.capitalize().replace('Ldl', 'LDL').replace('Hdl', 'HDL').replace('Vldl', 'VLDL')
    items.append(d)
reports = json.load(open(REPORTS))
json.dump({'paciente': '', 'indicadores': items, 'informes': reports}, open(OUT, 'w'), ensure_ascii=False)
print(len(items), 'indicadores,', len(reports), 'informes')
