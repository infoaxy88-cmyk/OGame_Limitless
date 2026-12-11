#!/usr/bin/env python3
"""Unisce src/ in un unico file HTML autonomo: docs/index.html (apribile da browser o GitHub Pages)."""
import os
root = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(root, 'src', f), encoding='utf-8').read()
page = rd('page.html')
for key, f in [('CSS', 'game.css'), ('ENGINE', 'engine.js'), ('SPRITES', 'sprites.js'), ('GAME', 'game.js')]:
    page = page.replace('/*@@%s@@*/' % key, rd(f).replace('</script>', '<\\/script>'))
# dalla pagina "artifact" (senza html/head/body) a un documento HTML completo
cut = page.index('<canvas id="stars"')
head, body = page[:cut], page[cut:]
head = '\n'.join(l for l in head.split('\n') if 'name="claude:' not in l)
doc = ('<!doctype html>\n<html lang="it">\n<head>\n<meta charset="utf-8">\n'
       '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
       '<meta name="description" content="Gioco di strategia spaziale single player in pixel-art: economia, ricerca, flotte, colonie illimitate e avamposti pirata.">\n'
       + head + '</head>\n<body>\n' + body + '</body>\n</html>\n')
out = os.path.join(root, 'docs', 'index.html')
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, 'w', encoding='utf-8').write(doc)
print('docs/index.html', len(doc) // 1024, 'KB')
