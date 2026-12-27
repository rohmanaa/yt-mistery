import sys, wave, numpy as np, matplotlib
matplotlib.use('Agg'); import matplotlib.pyplot as plt
from scipy.signal import butter, sosfilt
D = sys.argv[1]; fig, ax = plt.subplots(2, 2, figsize=(12, 6), sharex=True)
for col, (name, title) in enumerate([('before', 'Sebelum'), ('after', 'Sesudah')]):
    w = wave.open(f'{D}/knock-{name}.wav'); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).mean(1) / 32768; r = w.getframerate()
    ax[0, col].plot(np.arange(len(x)) / r, x, lw=0.6); ax[0, col].set_title(title); ax[0, col].set_ylim(-0.55, 0.55)
    ax[1, col].specgram(x + 1e-9, Fs=r, NFFT=2048, noverlap=1536, vmin=-110, vmax=-30); ax[1, col].set_ylim(0, 1500); ax[1, col].set_xlim(0, 3)
    hp = sosfilt(butter(4, 250, 'highpass', fs=r, output='sos'), x)
    y = hp[:int(2.4 * r)]; body = sosfilt(butter(4, [250, 1500], 'bandpass', fs=r, output='sos'), x)[int(0.02 * r):int(2.4 * r)]
    print(f'{name}: di atas 250 Hz (speaker kecil) RMS {10*np.log10(np.mean(y**2)):.1f} dBFS · 250-1500 Hz tanpa 20 ms pertama {10*np.log10(np.mean(body**2)):.1f} dBFS')
ax[0, 0].set_ylabel('amplitudo'); ax[1, 0].set_ylabel('Hz'); ax[1, 0].set_xlabel('detik'); ax[1, 1].set_xlabel('detik')
plt.tight_layout(); plt.savefig(f'{D}/knock-compare.png', dpi=110)
