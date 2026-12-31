#!/usr/bin/env python3
"""
Изрязва шрифта Material Symbols Rounded само до иконките, които книгата ползва.

Пълният шрифт е ~5 MB; изрязаният е ~50 KB. Иконките се търсят в src/ (низове и
атрибути icon="…"/name="…"), плюс вътрешния набор на Quasar. Пуска се с
    npm run icons
след добавяне на нова иконка. Нужно е: pip install fonttools brotli
Оста за оптичен размер (opsz) остава, за да се рисуват иконките точно както преди;
останалите оси (FILL, GRAD, wght) се фиксират на стойностите по подразбиране.
"""
import glob, json, os, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = glob.glob(os.path.join(ROOT, 'node_modules/@quasar/extras/material-symbols-rounded/web-font/*.woff2'))
OUT = os.path.join(ROOT, 'src/css/fonts/material-symbols-rounded.subset.woff2')
LIST = os.path.join(ROOT, 'src/css/fonts/icons.json')
if not SRC:
    sys.exit('Няма го шрифтът в node_modules/@quasar/extras - пусни npm install')

font = TTFont(SRC[0])
cmap = font.getBestCmap()
rev = {v: chr(k) for k, v in cmap.items()}

# 1) всички иконки (лигатури) в шрифта: име -> глиф
ligs = {}
for lookup in font['GSUB'].table.LookupList.Lookup:
    for st in lookup.SubTable:
        st = getattr(st, 'ExtSubTable', st)
        for first, items in getattr(st, 'ligatures', {}).items():
            for lg in items:
                try:
                    ligs[''.join(rev[g] for g in [first] + list(lg.Component))] = lg.LigGlyph
                except KeyError:
                    pass

# 2) кои се ползват
tok = re.compile(r"""['"`]([a-z0-9_]+)['"`]|(?:icon|name)="([a-z0-9_]+)"|>\s*([a-z0-9_]+)\s*</q-icon>""")
used = set()
for path in glob.glob(os.path.join(ROOT, 'src/**/*.*'), recursive=True):
    if not path.endswith(('.js', '.vue')):
        continue
    for m in tok.finditer(open(path, encoding='utf-8').read()):
        w = next(g for g in m.groups() if g)
        if w in ligs:
            used.add(w)
qset = open(os.path.join(ROOT, 'node_modules/quasar/icon-set/material-symbols-rounded.js'), encoding='utf-8').read()
used |= {w for w in re.findall(r"'(?:sym_r_)?([a-z0-9_]+)'", qset) if w in ligs}

# 3) изрязване: само лигатурите на ползваните иконки + буквите, от които се изписват
chars = 'abcdefghijklmnopqrstuvwxyz0123456789_'
glyphs = {ligs[w] for w in used} | {cmap[ord(c)] for c in chars if ord(c) in cmap}
opts = subset.Options()
opts.layout_features = ['liga', 'rlig', 'calt', 'ccmp']
opts.layout_closure = False  # иначе от буквите се връщат всички 4000 иконки
opts.notdef_outline = True
opts.name_IDs = ['*']
sub = subset.Subsetter(opts)
sub.populate(glyphs=sorted(glyphs), unicodes=[ord(c) for c in chars])
sub.subset(font)
font = instancer.instantiateVariableFont(font, {'FILL': 0, 'GRAD': 0, 'wght': 400})
font.flavor = 'woff2'
font.save(OUT)
json.dump(sorted(used), open(LIST, 'w'), indent=0)
print(f'{len(used)} иконки → {os.path.relpath(OUT, ROOT)} ({os.path.getsize(OUT) // 1024} KB)')
