# rastreia a frequência de explosão F(t) por soma harmônica, com continuidade
import sys, numpy as np
from scipy.io import wavfile
from scipy.signal import stft
p, t0, t1, flo, fhi = sys.argv[1], *map(float, sys.argv[2:6])
sr, x = wavfile.read(p); x = x.astype(np.float64)/32768
hop = int(sr*0.01); n = 8192
f, t, Z = stft(x, sr, nperseg=n, noverlap=n-hop, nfft=n*4, boundary=None)
A = np.abs(Z)
cand = np.arange(flo, fhi, 0.25)
res = []
for j, tt in enumerate(t):
    if tt < t0 or tt > t1: continue
    col = np.log(A[:, j] + 1e-9)
    # pontua F pelos harmônicos k*F/2 (meia ordem e ordens inteiras)
    sc = np.zeros_like(cand)
    for k, w in [(1, .4), (2, 1.0), (3, .5), (4, .8), (6, .5), (8, .4)]:
        sc += w * np.interp(cand * k / 2, f, col)
    sc = (sc - sc.mean()) / (sc.std() + 1e-9)
    res.append((tt, sc))
T = np.array([r[0] for r in res]); M = np.array([r[1] for r in res])
# programação dinâmica: passo máximo de 1.5 Hz a cada 10 ms
mx = int(1.5/0.25); nf, nc = M.shape
acc = M[0].copy(); back = np.zeros((nf, nc), int)
for i in range(1, nf):
    best = np.full(nc, -1e9); arg = np.zeros(nc, int)
    for d in range(-mx, mx+1):
        sh = np.roll(acc, d) - 0.02*abs(d)
        if d > 0: sh[:d] = -1e9
        if d < 0: sh[d:] = -1e9
        m = sh > best; best[m] = sh[m]; arg[m] = (np.arange(nc) - d)[m]
    acc = best + M[i]; back[i] = arg
k = int(np.argmax(acc)); path = [k]
for i in range(nf-1, 0, -1): k = back[i, k]; path.append(k)
path = path[::-1]
res = np.array([(T[i], cand[path[i]]) for i in range(nf)])
np.save(sys.argv[6], res)
for tt, F in res[::25]: print(f'{tt:6.2f}s  {F:6.1f} Hz  {F*30:5.0f} rpm')
