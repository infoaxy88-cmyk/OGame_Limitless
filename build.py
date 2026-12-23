#!/usr/bin/env python3
"""Unisce src/ in un unico file HTML autonomo: docs/index.html (apribile da browser o GitHub Pages)."""
import os
root = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(root, 'src', f), encoding='utf-8').read()
page = rd('page.html')
for key, f in [('CSS', 'game.css'), ('ENGINE', 'engine.js'), ('SPRITES', 'sprites.js'), ('GAME', 'game.js')]:
    page = page.replace('/*@@%s@@*/' % key, rd(f).replace('</script>', '<\\/script>'))
# dalla pagina "artifact" (senza html/head/body) a un documento HTML completo
SWREG = "<script>if('serviceWorker' in navigator && /^https?:/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));</script>\n"
cut = page.index('<canvas id="stars"')
head, body = page[:cut], page[cut:]
head = '\n'.join(l for l in head.split('\n') if 'name="claude:' not in l)
doc = ('<!doctype html>\n<html lang="it">\n<head>\n<meta charset="utf-8">\n'
       '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
       '<meta name="description" content="Gioco di strategia spaziale single player in pixel-art: economia, ricerca, flotte, colonie illimitate e avamposti pirata.">\n'
       '<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#1f3a8a">\n'
       '<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n'
       '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="Frontiera">\n'
       '<style>body{padding-top:max(8px,env(safe-area-inset-top,0px));padding-bottom:max(28px,env(safe-area-inset-bottom,0px))}</style>\n'
       '<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="icon-192.png">\n'
       + head + '</head>\n<body>\n' + body + SWREG + '</body>\n</html>\n')
out = os.path.join(root, 'docs', 'index.html')
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, 'w', encoding='utf-8').write(doc)
print('docs/index.html', len(doc) // 1024, 'KB')

# service worker: la versione della cache cambia a ogni build, così gli aggiornamenti arrivano subito
import hashlib
ver = hashlib.sha1(doc.encode('utf-8')).hexdigest()[:10]
open(os.path.join(root, 'docs', 'sw.js'), 'w').write("""const CACHE = 'frontiera-%s';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then(m => m || caches.match('index.html'))));
});
""" % ver)
print('sw.js', ver)
