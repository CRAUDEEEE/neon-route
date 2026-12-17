# After editing jogo.html (the built game): new versioned copy + versao.json (+ smart-update chunk list). Usage: python3 release/tools/publish_game.py <game version e.g. 6.5>
import json, hashlib, os, glob, time, sys, subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
sys.path.insert(0, 'release/tools'); import cdc
V = time.strftime('%Y%m%d%H%M', time.gmtime())
# keep the 3 newest old builds: a launcher that read a cached versao.json still finds its file (no 404 during a deploy)
old = sorted(glob.glob('jogo-*.html'))[:-3]
for f in old: os.remove(f); os.path.exists(f[:-5] + '.cdc.json') and os.remove(f[:-5] + '.cdc.json')
b = open('jogo.html', 'rb').read(); open('jogo-%s.html' % V, 'wb').write(b)
json.dump({'size': len(b), 'sha256': hashlib.sha256(b).hexdigest(), 'c': cdc.chunks(b)}, open('jogo-%s.cdc.json' % V, 'w'), separators=(',', ':'))
o = json.load(open('versao.json'))
o.update(v=V, file='jogo-%s.html' % V, size=len(b), sha256=hashlib.sha256(b).hexdigest(), game=sys.argv[1], cdc='jogo-%s.cdc.json' % V)
open('versao.json', 'w').write(json.dumps(o, separators=(',', ':')) + '\n'); print(o)
