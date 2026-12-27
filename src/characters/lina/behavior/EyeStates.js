// Keadaan mata khusus Lina. NORMAL = warna iris asli dari desain; karakter tanpa profil ini tidak berubah.
export const eyes = {
  states: {
    sixthSense: 0x45cfe0,    // cyan pucat (cukup pekat agar tidak menyatu dengan putih mata)
    otherPresence: 0x8e0e1c, // merah gelap / marun
  },
  duration: 0.9,  // detik untuk transisi penuh
  intensity: 1,   // 0..1
  emissive: 0.25,  // hanya agar terbaca di tempat gelap; di bawah ambang bloom
};
