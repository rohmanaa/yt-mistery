// Bunyi langkah: dipicu kontak kaki dari Locomotion, warna suara mengikuti lantai tiap adegan.
// lowpass = warna gesekan, body = nada dasar tumbukan (Hz), room = porsi pantulan ruang.
export const SURFACES = {
  exterior: { lowpass: 1500, body: 92, room: 0 },     // batu basah
  lobby: { lowpass: 950, body: 105, room: 0.12 },     // ubin
  lift: { lowpass: 950, body: 105, room: 0.1 },
  corridor: { lowpass: 420, body: 88, room: 0.14 },   // karpet
  secret404: { lowpass: 420, body: 88, room: 0.14 },
  room307: { lowpass: 620, body: 98, room: 0.04 },    // kayu
  ending: { lowpass: 620, body: 98, room: 0.1 },
  basement: { lowpass: 1100, body: 78, room: 0.24 },  // beton
  rooftop: { lowpass: 1300, body: 84, room: 0 },      // beton basah
};
export const WALKERS = { ari: { gain: 1, pitch: 1 }, lina: { gain: 0.8, pitch: 1.12 }, attendant: { gain: 1.05, pitch: 0.92 } };

/** Ambil kontak kaki frame ini. Tumpukan (mis. sesudah seek) dibuang; dua telapak yang nyaris bersamaan = satu bunyi. */
export function takeContacts(actors, now, last) {
  const out = [];
  for (const [name, a] of Object.entries(actors)) {
    const q = a.loco.contacts?.splice(0) ?? [];
    if (!q.length || q.length > 2 || !a.ch.object.visible || now - (last[name] ?? -1) < 0.13) continue;
    last[name] = now;
    out.push({ name, at: a.ch.object.position, ...q[q.length - 1] });
  }
  return out;
}
