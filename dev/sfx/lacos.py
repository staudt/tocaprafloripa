# Corta laços de motor de RPM constante a partir de uma arrancada.
# 1) suaviza F(t)  2) achata o tom (reamostra pela fase de explosão)
# 3) fecha o laço num número inteiro de ciclos, com busca por correlação
import sys, json, numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly, savgol_filter
wav, trk, outdir, centros = sys.argv[1], sys.argv[2], sys.argv[3], [float(c) for c in sys.argv[4].split(',')]
ruins = [(5.55, 6.05)]  # trechos com pancada: fora do ajuste
sr, x = wavfile.read(wav); x = x.astype(np.float64)/32768
T, F = np.load(trk).T
ok = np.ones_like(T, bool)
for a, b in ruins: ok &= ~((T > a) & (T < b))
Fs = np.interp(T, T[ok], savgol_filter(F[ok], 41, 2))
up = 4; xu = resample_poly(x, up, 1); sru = sr*up
tt = np.arange(len(x))/sr
Fx = np.interp(tt, T, Fs)
fase = np.cumsum(Fx)/sr  # ciclos de explosão desde o início
man = []
for tc in centros:
    Fc = float(np.interp(tc, T, Fs))
    P = round(sr/Fc)                      # amostras por explosão no laço
    ciclos = int(round(0.55*Fc/4))*4      # ~0,55 s, múltiplo do ciclo de 4 tempos
    C = 10*P                              # costura de 4 explosões
    n = ciclos*P + C + 8*P
    phi0 = np.interp(tc, tt, fase) - (ciclos*P + C)/2/P
    phis = phi0 + np.arange(n)/P
    tsrc = np.interp(phis, fase, tt)      # instante de origem de cada amostra
    y = np.interp(tsrc*sru, np.arange(len(xu)), xu)
    # tira o envelope lento (pé que alivia, buraco) pra o laço não pulsar
    w = int(sr*0.12); env = np.sqrt(np.convolve(y*y, np.ones(w)/w, 'same')) + 1e-6
    y = y / env * env.mean()
    # acha o comprimento que melhor casa o começo com o fim
    L0 = ciclos*P; best, bL = -2, L0
    for L in range(L0 - 3*P//4, L0 + 3*P//4):
        a, b = y[:C], y[L:L+C]
        r = np.dot(a, b)/np.sqrt(np.dot(a,a)*np.dot(b,b))
        if r > best: best, bL = r, L
    L = bL
    w = np.sin(np.linspace(0, np.pi/2, C))**2
    laco = y[:L].copy()
    laco[:C] = y[:C]*w + y[L:L+C]*(1-w)
    laco /= np.sqrt(np.mean(laco**2))*8   # rms ~ -18 dB
    rpm = Fc*30
    nome = f'motor-{int(round(rpm/100))*100}.wav'
    wavfile.write(f'{outdir}/{nome}', sr, (np.clip(laco, -1, 1)*32767).astype(np.int16))
    Freal = ciclos*sr/L
    man.append({'arquivo': nome, 'rpm': round(Freal*30)})
    print(f'{nome}: centro {tc}s F={Fc:.1f} ciclos={ciclos} L={L} ({L/sr:.3f}s) corr={best:.3f} F_laco={Freal:.2f} variacao na janela {np.interp(tc+0.3,T,Fs)-np.interp(tc-0.3,T,Fs):+.1f}Hz')
print(json.dumps(man))
