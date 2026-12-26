// Indikator visual indra keenam. `actions`/`expression` memakai sistem yang sudah ada.
// `todo` = belum punya animasi; belum diimplementasikan.
export const animation = {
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
