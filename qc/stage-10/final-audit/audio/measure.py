import sys, wave, numpy as np
def load(f):
    w = wave.open(f); d = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2) / 32768; return d.mean(1), w.getframerate()
for f in sys.argv[1:]:
    x, r = load(f); env = np.abs(x)
    onsets, last = [], -r
    for i in np.flatnonzero(env > 0.04):
        if i - last > 0.5 * r: onsets.append(i / r); last = i
    spec = np.abs(np.fft.rfft(x))**2; fr = np.fft.rfftfreq(len(x), 1 / r); tot = spec.sum()
    band = lambda a, b: 100 * spec[(fr >= a) & (fr < b)].sum() / tot
    k = x[int(onsets[0] * r): int((onsets[0] + 0.8) * r)]
    e = np.sqrt(np.convolve(k**2, np.ones(441) / 441, 'same')); pk = e.argmax(); below = np.flatnonzero(e[pk:] < e[pk] * 10**(-30 / 20))
    print(f"{f.split('/')[-1]}: puncak {20*np.log10(env.max()):.1f} dBFS | onset {', '.join(f'{o:.2f}' for o in onsets)} | ekor -30 dB {below[0]/r:.2f} dtk | energi <120 Hz {band(0,120):.0f}% · 120-500 {band(120,500):.0f}% · 500-2k {band(500,2000):.0f}% · >2k {band(2000,22050):.1f}%")
