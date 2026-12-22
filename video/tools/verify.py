"""The render is deterministic to the byte, so two renders may only differ where Chrome dropped or repeated a tile.
tools/verify.py DIR_A DIR_B from to [DIR_C]   -> frames that differ. With DIR_C (a third render of just those frames) the majority wins and is copied into DIR_A."""
import sys, os, shutil, hashlib, concurrent.futures as cf
A, B, a, b = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); C = sys.argv[5] if len(sys.argv) > 5 else None
h = lambda d, f: (lambda p: hashlib.md5(open(p, 'rb').read()).hexdigest() if os.path.exists(p) else None)(f'{d}/{f:05d}.jpg')
with cf.ThreadPoolExecutor(8) as ex: R = list(ex.map(lambda f: (f, h(A, f), h(B, f)), range(a, b + 1)))
D = [r for r in R if r[1] != r[2]]; print(len(R), 'frames,', len(D), 'differ:', *[r[0] for r in D])
if C:
    for f, x, y in D:
        z = h(C, f)
        if z == x: print(f, 'A ok')
        elif z == y and z: shutil.copy(f'{B}/{f:05d}.jpg', f'{A}/{f:05d}.jpg'); print(f, 'A was bad, taken from B')
        else: print(f, 'no majority: render again')
