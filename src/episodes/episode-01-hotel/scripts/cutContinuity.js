// Perbaikan terakhir pada potongan: lompatan waktu harus jatuh pada pergantian sudut kamera,
// dan Ari tidak boleh berubah arah saat ia sedang tidak terlihat (sisipan sudut pandangnya).
const cam = (from, look, fov) => ({ from, look, fov });

// sudut baru untuk tiap `skip` yang tadinya terjadi di tengah shot yang sama (urut waktu per event).
// Posisi tetap, searah perjalanan, agar arah layar tidak terbalik.
const JUMP_CUTS = {
  'EV-02': [[3, cam([3.4, 2.5, 4.4], [-0.3, 1.4, 8.4], 50)]],
  'EV-03': [[2.5, cam([-1.4, 2.8, 6.2], [1.5, 1.3, -2], 46)]],
  'EV-06': [[60.3, { follow: 'ari', offset: [1.2, 1.1, -3], fov: 46 }]], // dari dalam lift: tujuan mereka
  'EV-07': [[89.2, cam([-1.3, 2.7, -13.6], [0, 1.4, -4], 46)], [93.2, cam([-1.5, 2.6, 9.6], [0.3, 1.4, -4], 40)]],
};

function holdAtDoor(e) {
  const peek = e.steps.find((s) => s.world === 'peek').at;
  const back = e.steps.find((s) => s.at > peek && s.visible?.[0] === 'ari' && s.visible[1]).at;
  return { ...e, steps: [...e.steps.filter((s) => !(s.face?.[0] === 'ari' && s.at >= peek && s.at <= back + 1.6)),
    // masih di celah saat gambar kembali, baru bangun dan mundur di depan penonton
    { at: back + 0.8, actor: 'ari', crouch: [0, 0] }, { at: back + 1.4, actor: 'ari', walk: [-0.2, -17.6, 'jalan pelan'] },
  ] };
}

export function cutContinuity(event) {
  const e = event.id === 'EV-07' ? holdAtDoor(event) : event;
  const cuts = (JUMP_CUTS[e.id] ?? []).map(([near, shot]) => {
    const skip = e.steps.find((s) => s.skip && Math.abs(s.at - near) < 0.2);
    if (!skip) throw new Error(`${e.id}: skip di sekitar detik ${near} sudah tidak ada`);
    return { at: skip.at, shot };
  });
  return cuts.length ? { ...e, steps: [...e.steps, ...cuts] } : e;
}
