// Gaya gerak, daftar aksi, dan ekspresi Lina.
export const style = { intensity: 0.9, armL: 0.3, armR: 0.9, rest: { LeftUpperArm: [-0.2, 0, 0.05], LeftForearm: [-0.95, 0, 0] }, seed: 23 };
export const actions = ['idle', 'jalan', 'lari', 'berhenti', 'kiri', 'kanan', 'melihat sekitar', 'mencatat', 'menunjuk', 'angkat senter', 'buka pintu', 'tutup pintu', 'ambil benda', 'kaget', 'takut', 'gemetar ringan', 'gemetar sedang', 'gemetar kuat', 'berpikir', 'menoleh ke Ari', 'pulih'];
export const expressions = ['netral', 'senang', 'khawatir', 'kaget', 'curiga', 'berpikir', 'lega', 'tegas'];

// Indikator visual indra keenam. `actions`/`expression` memakai sistem yang sudah ada.
// `todo` = belum punya animasi; belum diimplementasikan.
export const acting = {
  behaviors: {
    suddenStop: { actions: ['berhenti'], expression: 'waspada' },
    turnToPresence: { actions: ['melihat sekitar'], expression: 'waspada' },
    stareAtCorner: { actions: ['idle'], expression: 'waspada', todo: 'arah pandang ke sudut kosong diatur per adegan' },
    closeEyes: { actions: [], expression: null, todo: 'mata terpejam untuk konsentrasi' },
    holdHead: { actions: [], expression: null, todo: 'memegang kepala saat kewalahan' },
    stepBack: { actions: [], expression: 'khawatir', todo: 'melangkah mundur dengan hati-hati' },
    warnAri: { actions: ['menoleh ke Ari'], expression: 'khawatir' },
  },
  effects: {
    allowed: ['partikel lingkungan halus', 'distorsi atmosfer ringan', 'perubahan cahaya singkat', 'penekanan kamera halus', 'isyarat audio terkendali'],
    forbidden: ['mata menyala berlebihan', 'sinar energi', 'simbol melayang', 'efek ala superhero'],
  },
};
