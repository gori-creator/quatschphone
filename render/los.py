import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bau, figuren
try: import szenen
except ImportError: pass
out, q, i, n = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); pat = sys.argv[5:]
import fnmatch, traceback
L = [k for k in bau.SPR if not pat or any(fnmatch.fnmatch(k, p) for p in pat)]
for k in L[i::n]:
    if os.path.exists(f'{out}/{k}.png') and not pat: continue
    try: bau.render(k, out, q, max(1, 4//n))
    except Exception as e: print('FEHLER', k, repr(e), traceback.format_exc().splitlines()[-3:], flush=True)
print('LISTE', len(L), flush=True)
