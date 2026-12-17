# Content-defined chunks of a game build (same algorithm as the launcher's main.js cdc()):
# the launcher reuses every chunk it already has from older versions and downloads only what changed (HTTP Range).
import sys, hashlib, json
def gear():
    x = 0x9E3779B9; g = []
    for _ in range(256):
        x ^= (x << 13) & 0xFFFFFFFF; x ^= x >> 17; x ^= (x << 5) & 0xFFFFFFFF; g.append(x)
    return g
G = gear(); MIN, MAX, MASK = 16384, 262144, 0x7FFF
def chunks(b):
    out = []; s = 0; h = 0; n = len(b); i = 0
    while i < n:
        h = ((h << 1) + G[b[i]]) & 0xFFFFFFFF; i += 1
        L = i - s
        if (L >= MIN and (h & MASK) == 0) or L >= MAX or i == n:
            out.append([L, hashlib.sha256(b[s:i]).hexdigest()[:16]]); s = i; h = 0
    return out
if __name__ == '__main__':
    b = open(sys.argv[1], 'rb').read()
    json.dump({'size': len(b), 'sha256': hashlib.sha256(b).hexdigest(), 'c': chunks(b)}, open(sys.argv[2], 'w'), separators=(',', ':'))
