// EV-04, detik awal: kamera berjalan mundur di depan Ari dan Lina, plafon di belakang mereka ikut terbingkai.
// Tidak ada tatapan, dialog, suara, atau perubahan durasi.
export function directCrawler(event) {
  const shot = { from: [0.9, 1.5, -10.4], to: [0.9, 1.5, -16.6], look: [-0.4, 3.1, -3], lookTo: [-0.4, 3.1, -8], fov: 40 };
  const steps = event.steps.map((s) => (s.at === 0 && s.shot === 'establishing' ? { at: 0, shot } : s));
  return { ...event, steps: [...steps, { at: 0, world: 'crawlerShow' }, { at: 7, world: 'crawlerHide' }].sort((a, b) => a.at - b.at) };
}
