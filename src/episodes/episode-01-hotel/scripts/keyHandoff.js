// EV-02: Attendant menyerahkan kartu 307 kepada Ari, dari tangan ke tangan.
const AT = 49.6, EXTRA = 18; // setelah "Denahnya sudah saya siapkan."
const cut = (at, from, look, fov) => ({ at, shot: { from, look, fov } });
const walk = (at, actor, x, z, gait = 'jalan') => ({ at, actor, walk: [x, z, gait] });
// Meja resepsionis lebih tinggi daripada bahu tokoh, jadi Attendant memutar ke ujung meja.
const MEET = [-3.86, 1.12, -6.34];

export function directKeyHandoff(e) {
  const later = e.steps.map((s) => (s.at >= AT ? { ...s, at: s.at + EXTRA } : s));
  return { ...e, duration: e.duration + EXTRA, steps: [...later,
    cut(28.9, [2.5, 2.25, -5.6], [1.35, 1.6, -7.25], 30), // bel bersih di antara debu
    cut(40.2, [-1.45, 2.7, -6.25], [-1.45, 1.45, -7.02], 32), // register: nama mereka sudah tertulis
    cut(48, [-2.7, 2.6, -6.2], [-2.7, 1.45, -6.98], 32), // brosur: tiga lantai
    cut(AT, [-7.4, 3.4, -3.4], [-2.6, 1.2, -7.6], 42), // Attendant keluar dari balik meja
    walk(AT, 'attendant', -4.1, -9.4), walk(AT + 0.6, 'ari', -3.6, -5.3), walk(AT + 1.2, 'lina', -2, -4.8),
    walk(AT + 3.6, 'attendant', -4.1, -6.8), { at: AT + 4, actor: 'attendant', card: true },
    walk(AT + 5.4, 'ari', -3.6, -5.88),
    { at: AT + 8.8, actor: 'ari', look: MEET }, { at: AT + 8.8, actor: 'attendant', look: MEET },
    cut(AT + 8.8, [-1.2, 2.8, -4.7], [-3.86, 1.1, -6.35], 36), // dari atas meja: sisi tangan yang memberi
    { at: AT + 9.2, actor: 'attendant', press: [...MEET, 3.4] },
    { at: AT + 9.8, actor: 'ari', press: [...MEET, 2.8] },
    cut(AT + 10.6, [-5.5, 2.05, -5.45], [-3.86, 1.12, -6.34], 36), // insert: perpindahan kartu
    { at: AT + 12.2, actor: 'attendant', card: false }, { at: AT + 12.2, actor: 'ari', card: true, sfx: ['door-handle', 0.2] },
    cut(AT + 13.6, [-6.8, 2.8, -3.4], [-3, 1.3, -6.8], 40),
    walk(AT + 13.8, 'attendant', -4.1, -9.4), walk(AT + 16.8, 'attendant', 0, -9.2),
  ] };
}

/** Kartu yang sudah diterima tetap di tangan Ari pada event berikutnya. */
export const keepCard = (e) => ({ ...e, steps: [{ at: 0, actor: 'ari', card: true }, ...e.steps] });
