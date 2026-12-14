# Laços de ruído (rodagem, cascalho, chuva, pneu), a marcha lenta e os sons curtos.
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, resample_poly
def le(id):
    sr, x = wavfile.read(f'wav44/{id}.wav'); return sr, x.astype(np.float64)/32768
def filtra(x, sr, hp=None, lp=None):
    if hp: x = sosfiltfilt(butter(4, hp, 'hp', fs=sr, output='sos'), x)
    if lp: x = sosfiltfilt(butter(4, lp, 'lp', fs=sr, output='sos'), x)
    return x
def grava(nome, x, sr, alvo_db=-18, sr_out=None, pico=False):
    if sr_out and sr_out != sr: x = resample_poly(x, sr_out, sr); sr = sr_out
    x = x / (np.max(np.abs(x)) if pico else np.sqrt(np.mean(x**2))) * 10**(alvo_db/20)
    wavfile.write(f'sfx/{nome}.wav', sr, (np.clip(x, -1, 1)*32767).astype(np.int16))
    print(f'{nome}: {len(x)/sr:.2f}s  pico {20*np.log10(np.max(np.abs(x))):.1f} dB')
def laco_ruido(x, sr, t0, dur, cf=0.4):
    # fade de potência igual: ruído não correlacionado não afunda na costura
    a, L, C = int(t0*sr), int(dur*sr), int(cf*sr)
    y = x[a:a+L+C].copy(); w = np.linspace(0, np.pi/2, C)
    out = y[:L].copy(); out[:C] = y[:C]*np.sin(w) + y[L:L+C]*np.cos(w)
    # tira o envelope lento pra não pulsar a cada volta
    n = int(sr*0.25); env = np.sqrt(np.convolve(np.r_[out[-n:], out, out[:n]]**2, np.ones(n)/n, 'same')[n:-n]) + 1e-9
    return out / env * env.mean()

sr, x = le(591079); grava('rodagem', laco_ruido(filtra(x, sr, hp=35), sr, 62, 6), sr, sr_out=22050)
sr, x = le(251662); grava('cascalho', laco_ruido(filtra(x, sr, hp=220), sr, 4, 6), sr, sr_out=22050)
sr, x = le(128707); grava('chuva', laco_ruido(filtra(x, sr, hp=120), sr, 20, 8), sr, sr_out=22050)
sr, x = le(71739);  grava('pneu', laco_ruido(filtra(x, sr, hp=600, lp=6000), sr, 4.5, 5, cf=0.6), sr, sr_out=22050)

# marcha lenta do Mini: fecha o laço num número inteiro de explosões (30 Hz)
sr, x = le(269771)
P = sr/29.6; C = int(6*P); best, bL = -2, 0
for L in range(int(1.6*sr), int(2.2*sr)):
    if L + C > len(x): break
    a, b = x[:C], x[L:L+C]; r = np.dot(a,b)/np.sqrt(np.dot(a,a)*np.dot(b,b))
    if r > best: best, bL = r, L
w = np.sin(np.linspace(0, np.pi/2, C))**2
y = x[:bL].copy(); y[:C] = x[:C]*w + x[bL:bL+C]*(1-w)
print('lenta corr', round(best, 3)); grava('lenta', y, sr)

# sons curtos: normaliza pelo pico, com rabo suave
def curto(id, nome, t0, t1, fade=0.08, db=-3, **f):
    sr, x = le(id); y = filtra(x, sr, **f)[int(t0*sr):int(t1*sr)]
    n = int(fade*sr); y[-n:] *= np.linspace(1, 0, n)**2; y[:64] *= np.linspace(0, 1, 64)
    grava(nome, y, sr, db, pico=True)
curto(434878, 'buzina', 0.0, 0.75, fade=0.25)
curto(675466, 'batida', 0.0, 0.7, fade=0.3, hp=50)
