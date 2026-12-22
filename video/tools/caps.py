"""Captions from the narration text and the word times of the voice: python tools/caps.py [out/film.srt]
-> src/films/main/caps.json  (per segment: cues with lines of [word, start]; seconds count from the segment's start) and the .srt (needs data/clock.json)."""
import json, re, sys
V = json.load(open('src/films/main/vo.json')); norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
def times(T, W):
    """text tokens -> (start, end): matched with the recognised words in order, the rest in between"""
    n, m = len(T), len(W); sim = lambda a, b: 2. if norm(a) == norm(b) else 1. if norm(a)[:3] == norm(b)[:3] and len(norm(a)) > 2 else -.6
    D = [[0.] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1): D[i][0] = -.3 * i
    for j in range(1, m + 1): D[0][j] = -.3 * j
    for i in range(1, n + 1):
        for j in range(1, m + 1): D[i][j] = max(D[i - 1][j - 1] + sim(T[i - 1], W[j - 1][0]), D[i - 1][j] - .3, D[i][j - 1] - .3)
    t = [None] * n; i, j = n, m
    while i and j:
        if abs(D[i][j] - D[i - 1][j - 1] - sim(T[i - 1], W[j - 1][0])) < 1e-9: t[i - 1] = [W[j - 1][1], W[j - 1][2]]; i -= 1; j -= 1
        elif abs(D[i][j] - D[i - 1][j] + .3) < 1e-9: i -= 1
        else: j -= 1
    for i in range(n):
        if t[i] is None:
            a = t[i - 1][1] if i else W[0][1]; k = next((q for q in range(i, n) if t[q]), None); b = t[k][0] if k is not None else W[-1][2]; g = (k if k is not None else n) - i; t[i] = [a, a + (b - a) / (g + 1)] if g == 1 and b > a else [a + (b - a) * 0 / g, a + (b - a) / g]
    return t
KEEP = {('Bima', 'Sakti'), ('Ranu', 'Kumbolo'), ('Langit', 'Semeru'), ('Malam', 'Langit'), ('Gunung', 'Semeru'), ('kode', 'QR'), ('Kelompok', '9'), ('juara', '1'), ('booth', '8'), ('booth', 'favorit'), ('50', 'halaman'), ('5', 'persen'), ('4', 'Desember'), ('Desember', '2026'), ('Taman', 'Wisata'), ('Wisata', 'Alam'), ('Alam', 'Ruteng'), ('skor', '2,87'), ('tahun', '2035'), ('dua', 'hari'), ('satu', 'malam'), ('catatan', 'tempel'), ('papan', 'voting'), ('satu', 'per'), ('per', 'satu'), ('semua', 'kajian'), ('kajian', 'itu'), ('sepertiga', 'penduduk'), ('penduduk', 'dunia'), ('zona', 'penataan'), ('penataan', 'cahaya'), ('kualitas', 'langit'), ('baru', 'pertama'), ('pertama', 'kali'), ('garis', 'lintangnya'), ('cahaya', 'buatan'), ('cahaya', 'alami'), ('foto', 'langit'), ('zona', 'inti'), ('zona', 'luar'), ('zona', 'penyangga'), ('senter', 'merah'), ('hujan', 'meteor'), ('musim', 'kemarau'), ('69', 'derajat'), ('5', 'cm”'), ('film', '5')}
LEAD = {'karena', 'dan', 'untuk', 'yang', 'tempat', 'lalu', 'ketika', 'supaya', 'kalau', 'dari', 'lewat', 'dengan', 'apakah', 'bagaimana', 'waktu', 'sampai', 'pada', 'atau', 'tapi', 'bukan', 'jadi', 'agar', 'di', 'ke'}
clean = lambda w: w.strip('.,?!:“”')
def pen(T, k):  # how bad a break before word k is
    a, b = T[k - 1], T[k]
    return (0 if a[-1] in ',:;' else 6 if clean(b).lower() in LEAD else 15) + (60 if (clean(a), clean(b)) in KEEP else 0) + (40 if clean(a).lower() in LEAD | {'lebih', 'kepada', 'paling', 'tidak', 'bisa', 'para', 'hampir', 'satu', 'dua', 'tiga'} else 0)
MAXC = 48
def cues(T, t):
    """one line at a time: the cheapest way to cut each sentence, with every piece long enough to read"""
    out = []; lo = 0
    def best(a, b):
        n = b - a; C = [0.] + [9e9] * n; P = [0] * (n + 1)
        for y in range(1, n + 1):
            for x in range(y):
                L = len(' '.join(T[a + x:a + y]))
                if L > MAXC and y - x > 1: continue
                d = (t[a + y][0] if a + y < len(T) else t[a + y - 1][1]) - t[a + x][0]
                c = C[x] + 14 + abs(L - 34) * .22 + (0 if d >= 1.25 else (1.25 - d) * 60) + (30 if y - x < 2 else 0) + (pen(T, a + y) if y < n else 0)
                if c < C[y]: C[y] = c; P[y] = x
        q = []; y = n
        while y: q.append((a + P[y], a + y)); y = P[y]
        return q[::-1]
    for j, w in enumerate(T):
        if w[-1] in '.?!': out += best(lo, j + 1); lo = j + 1
    if lo < len(T): out += best(lo, len(T))
    return out
lines = lambda T, a, b: [(a, b)]
O = {}
for i, s in V.items():
    T = s['text'].split(); t = times(T, s['words']); q = []
    for a, b in cues(T, t): q.append({'a': round(max(0, t[a][0] - .06), 3), 'b': round(t[b - 1][1], 3), 'l': [[[T[k], round(t[k][0], 3)] for k in range(x, y)] for x, y in lines(T, a, b)]})
    for x, y in zip(q, q[1:]): x['b'] = round(min(x['b'] + .30, y['a'] - .02), 3)
    q[-1]['b'] = round(q[-1]['b'] + .35, 3); O[i] = q
json.dump(O, open('src/films/main/caps.json', 'w'), ensure_ascii=False)
LIVE = json.load(open('script/live.json'))  # what is said at the booth: id -> cues with the same shape, seconds from the segment's start
if len(sys.argv) > 1:
    K = json.load(open('data/clock.json')); S = K['seg']; f = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t % 3600 // 60, t % 60, round(t % 1 * 1000) % 1000)
    C = sorted((S[i][0] + c['a'], S[i][0] + c['b'], '\n'.join(' '.join(w[0] for w in l) for l in c['l'])) for q in (O, LIVE) for i in q if i in S for c in q[i])
    open(sys.argv[1], 'w').write('\n'.join(f'{n}\n{f(a)} --> {f(b)}\n{x}\n' for n, (a, b, x) in enumerate(C, 1)))
L = [' '.join(w[0] for w in l) for q in O.values() for c in q for l in c['l']]; print(sum(map(len, O.values())), 'cues, longest line', max(map(len, L)), 'shortest', round(min(c['b'] - c['a'] for q in O.values() for c in q), 2))
if '-v' in sys.argv:
    for i, q in O.items():
        for c in q: print(i, c['a'], c['b'], ' / '.join(' '.join(w[0] for w in l) for l in c['l']))
