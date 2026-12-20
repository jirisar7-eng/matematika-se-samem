#!/usr/bin/env python3
# Vygeneruje src/komponenty/pocitaciAssety.ts z assets/pocitaci/*.webp
# (base64 data URI jako samUcitel.ts, aby assety prosly snapshot
# pushem bez binarnich souboru). Originaly zustavaji v assets/pocitaci.
import base64, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'pocitaci')
OUT = os.path.join(ROOT, 'src', 'komponenty', 'pocitaciAssety.ts')

lines = [
    '// Pocitaci assety ve stylu Sama (vygenerovane 20. 12. 2026,',
    '// originaly v assets/pocitaci/, regenerace scripts/pocitaci-assety.py).',
    '// Kazdy asset = jeden kus; pocet kusu vzdy ridi kod podle zadani.',
    'export const POCITACI_ASSETY: Record<string, { uri: string }> = {',
]
for name in sorted(os.listdir(SRC)):
    if not name.endswith('.webp'):
        continue
    key = name[:-5]
    data = base64.b64encode(open(os.path.join(SRC, name), 'rb').read()).decode()
    lines.append(f"  '{key}': {{ uri: 'data:image/webp;base64,{data}' }},")
lines.append('};')
open(OUT, 'w').write('\n'.join(lines) + '\n')
print(OUT, os.path.getsize(OUT))
