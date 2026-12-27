// Gaya gerak, daftar aksi, dan ekspresi Ari.
export const style = { acting: { face: 0.04, duration: 0.22, lag: { head: 0.08, shoulder: 0.16, arm: 0.24 }, attack: 10, release: 6, neck: 0.75, period: 2.6, hold: 0.15, shoulder: 0.5, chest: 0.09, swing: 1.2 }, intensity: 1, armL: 1, armR: 0.45, rest: { RightUpperArm: [-0.12, 0, -0.05], RightForearm: [-0.35, 0, 0] }, seed: 11, posture: { spine: -0.04, shoulder: 0, arms: 0.06, stride: 1.04, glance: 0, guard: 0.7 } };
export const actions = ['idle', 'jalan', 'lari', 'berhenti', 'kiri', 'kanan', 'melihat sekitar', 'angkat senter', 'buka pintu', 'tutup pintu', 'ambil benda', 'kaget', 'takut', 'gemetar ringan', 'gemetar sedang', 'gemetar kuat', 'berpikir', 'pulih'];
export const expressions = ['netral', 'penasaran', 'kaget', 'takut', 'bingung', 'berpikir', 'yakin', 'panik', 'serius'];

// Arahan akting. Nama aksi dan ekspresi merujuk ke sistem yang sudah ada (../shared/); tidak mengubah animasi.
export const acting = {
  behaviors: {
    investigate: { actions: ['melihat sekitar', 'angkat senter'], expression: 'penasaran' },
    deduce: { actions: ['berpikir'], expression: 'berpikir' },
    act: { actions: ['buka pintu', 'ambil benda'], expression: 'yakin' },
  },
};
