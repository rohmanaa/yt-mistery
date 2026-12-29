// Meja sunting: diterapkan paling akhir pada timeline, seperti memotong in-point/out-point footage.
// Semua langkah sesudah potongan (dialog, kamera, audio) ikut bergeser bersama-sama.

/** Langkah yang menetapkan keadaan; tetap berlaku walau waktunya dibuang. */
const isState = (s) => s.place || s.prop || s.visible || s.music || (s.world && !/^room307(Open|Close)$/.test(s.world));

export function trim(event, from, to) {
  const length = to - from;
  if (event.steps.some((s) => s.say && s.at >= from && s.at < to)) throw new Error(`${event.id}: potongan membuang dialog`);
  const steps = event.steps.flatMap((s) => {
    if (s.at < from) return [s];
    if (s.at >= to - 1e-6) return [{ ...s, at: Math.max(from, s.at - length) }];
    return isState(s) ? [{ ...s, at: from }] : [];
  });
  return { ...event, duration: event.duration - length, steps: steps.sort((a, b) => a.at - b.at) };
}

/** Majukan satu cut agar kamera sudah siap sebelum aksinya perlu dilihat. */
export function cutEarlier(event, at, seconds) {
  const target = event.steps.find((s) => s.shot && Math.abs(s.at - at) < 0.05);
  if (!target) throw new Error(`${event.id}: tidak ada cut di ${at}`);
  return { ...event, steps: event.steps.map((s) => (s === target ? { ...s, at: s.at - seconds } : s)).sort((a, b) => a.at - b.at) };
}

const EDITS = {
  // keluar 307 cukup sekali (di EV-05, dilihat dari dalam kamar): buang pengulangannya di awal EV-06,
  // lalu pindah ke sudut lift sebelum keduanya memenuhi lensa
  'EV-06': (e) => cutEarlier(trim(e, 0, 5.4), 4.2, 1.2),
};

export const finalCut = (event) => EDITS[event.id]?.(event) ?? event;
