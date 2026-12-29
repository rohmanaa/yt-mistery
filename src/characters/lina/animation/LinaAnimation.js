// Gaya gerak, daftar aksi, dan ekspresi Lina.
export const style = { body: { calm: { spine: 0.09, chest: 0.06, neckIn: 0.05, shoulderUp: 0.06, shoulderForward: 0.11, armsOut: -0.05, elbow: -0.1, head: -0.06 }, scan: 0.55,
  react: { spine: 0.24, chest: 0.1, neck: 0.1, head: -0.1, search: 0.2, shoulderUp: 0.09, shoulderForward: 0.1, armForward: 0.12, armsOut: -0.14, elbow: 0.95, crouch: 0.34, weight: -0.2 },
  lag: { head: 0.2, shoulder: 0.3, torso: 0.36, arm: 0.46, leg: 0.56 }, instinct: 0.25, attack: 7, release: 1.1 }, acting: { face: 0.08, duration: 0.35, lag: { head: 0.2, shoulder: 0.34, arm: 0.5 }, attack: 7, release: 1.8, neck: 0.7, hold: 0.7, shoulder: 1.5, guard: 0.09 }, intensity: 0.9, armL: 0.3, armR: 0.9, rest: { LeftUpperArm: [-0.2, 0, 0.05], LeftForearm: [-0.95, 0, 0] }, seed: 23, posture: { spine: 0.08, shoulder: 0.09, arms: -0.04, stride: 1.05, glance: 0.22, guard: 1.15 }, runArm: { forward: -0.5, elbow: -1.3, out: 0.1, twist: 0.3 } };
export const actions = ['idle', 'jalan', 'lari', 'berhenti', 'kiri', 'kanan', 'melihat sekitar', 'mencatat', 'menunjuk', 'angkat senter', 'buka pintu', 'tutup pintu', 'ambil benda', 'kaget', 'takut', 'gemetar ringan', 'gemetar sedang', 'gemetar kuat', 'berpikir', 'menoleh ke Ari', 'pulih'];
export const expressions = ['netral', 'senang', 'khawatir', 'kaget', 'curiga', 'berpikir', 'lega', 'tegas'];

// Indikator visual indra keenam. `actions`/`expression` memakai sistem yang sudah ada.
// `todo` = belum punya animasi; belum diimplementasikan.
export const acting = {
  behaviors: {
    suddenStop: { actions: ['berhenti'], expression: 'waspada' },
    turnToPresence: { actions: ['melihat sekitar'], expression: 'waspada' },
    stareAtCorner: { actions: ['idle'], expression: 'waspada' },
    closeEyes: { actions: [], expression: 'konsentrasi' },
    holdHead: { actions: [], expression: 'takut' },
    stepBack: { actions: [], expression: 'khawatir' },
    warnAri: { actions: ['menoleh ke Ari'], expression: 'khawatir' },
  },
  effects: {
    allowed: ['partikel lingkungan halus', 'distorsi atmosfer ringan', 'perubahan cahaya singkat', 'penekanan kamera halus', 'isyarat audio terkendali'],
    forbidden: ['mata menyala berlebihan', 'sinar energi', 'simbol melayang', 'efek ala superhero'],
  },
};
