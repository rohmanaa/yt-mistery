// Stage 10: beat tambahan per kejadian. Timeline lama tidak diubah; beat disambung setelah durasinya.
// [pembicara, dialog, aksi, ekspresi] · dialog kosong = beat akting/investigasi tanpa suara.
const A = 'ari', L = 'lina';
export const expansion = {
  'EV-01': [
    [L, '', 'melihat sekitar', 'penasaran'], [A, 'Alamatnya cocok dengan foto di arsip.'], [L, 'Arsip itu bilang hotel ini tutup dua puluh tahun lalu.', null, 'khawatir'],
    [A, 'Kalau tutup, siapa yang menyalakan lampunya?', 'berpikir'], [L, 'Jendela lantai tiga… tadi ada bayangan.', 'menunjuk', 'curiga'], [A, 'Mungkin tirai. Kita cek dari dalam.', null, 'serius'] ],
  'EV-02': [
    [A, '', 'melihat sekitar', 'penasaran'], [A, 'Debunya tebal, tapi belnya bersih.', 'berpikir'], [L, 'Seperti baru saja dipakai.', null, 'curiga'],
    [A, 'Permisi. Kami mau tanya soal hotel ini.'], [L, 'Dia tersenyum, tapi tidak berkedip.', null, 'khawatir'], [A, 'Ada denah di meja. Kita pinjam sebentar.', 'ambil benda'],
    [A, 'Kamar 307… kamar 307… kenapa nomornya berulang?', 'berpikir', 'bingung'], [L, 'Kertasnya salah cetak?'], [A, 'Pasti salah cetak. Ayo buktikan ke atas.', null, 'yakin'], [L, '', 'melihat sekitar', 'curiga'] ],
  'EV-03': [ [L, 'Kamu tidak menekan tombol apa pun, kan?', null, 'khawatir'], [A, 'Belum. Lampunya menunjuk lantai tiga sendiri.', 'berpikir'], [L, 'Seakan kita sudah ditunggu.'], [A, '', 'melihat sekitar', 'serius'] ],
  'EV-04': [
    [L, 'Tunggu.', 'berhenti', 'curiga'], [A, 'Ada apa?'], [L, 'Udaranya berubah. Seperti ada yang menahan napas.', null, 'khawatir'],
    [A, 'Aku senteri ujungnya.', 'angkat senter', 'serius'], [A, 'Cuma lorong. Tapi panjangnya tidak cocok dengan denah.', 'berpikir', 'bingung'], [L, '', 'melihat sekitar', 'khawatir'], [A, 'Kamar 307 ada di sini. Tetap di belakangku.'] ],
  'EV-05': [
    [L, 'Jangan sentuh dulu pintu yang baru itu.', null, 'khawatir'], [A, 'Engselnya berkarat. Ini bukan pintu baru.', 'berpikir', 'bingung'], [L, 'Tapi satu menit lalu tidak ada.'],
    [A, 'Kalau begitu ukur dulu. Dari jendela ke dinding, empat langkah.', 'melihat sekitar', 'serius'], [L, '', 'melihat sekitar', 'curiga'], [L, 'Di dalam buku itu ada tulisan?'],
    [A, 'Daftar tamu. Nama yang sama menginap setiap malam.', 'berpikir'], [L, 'Nama siapa?'], [A, 'Tintanya luntur. Tanggal terakhirnya… besok.', null, 'kaget'],
    [L, '', 'gemetar ringan', 'takut'], [A, 'Hei. Lihat aku. Kita masih bisa pulang.', null, 'serius'], [L, 'Aku tahu. Tapi ada yang belum selesai di sini.', 'pulih', 'khawatir'],
    [A, 'Denahnya punya garis turun dari 307 ke ruang bawah.', 'berpikir'], [A, 'Listriknya mungkin menjelaskan semuanya.', null, 'yakin'], [L, 'Mungkin. Aku ikut.'] ],
  'EV-06': [ [A, 'Kabelnya mengarah ke lantai empat.', 'melihat sekitar', 'penasaran'], [L, 'Hotel ini cuma punya tiga lantai.', null, 'curiga'], [A, 'Di panel ada empat sakelar.', 'berpikir', 'bingung'], [L, '', 'melihat sekitar', 'khawatir'], [A, 'Yang keempat berlabel 404.', null, 'serius'], [L, 'Dan dia satu-satunya yang menyala.'] ],
  'EV-07': [
    [L, 'Aku… merasa ada yang berdiri di balik situ.', 'pulih', 'khawatir'], [A, 'Kamu lihat sesuatu?'], [L, 'Tidak. Cuma tahu dia di sana.', 'gemetar ringan'],
    [A, 'Mundur sedikit. Aku periksa celah bawahnya.', 'angkat senter', 'serius'], [A, 'Tidak ada bayangan. Tidak ada cahaya.', 'berpikir', 'bingung'], [L, 'Dingin ini sampai ke tempatku.', null, 'takut'],
    [A, '', 'melihat sekitar', 'penasaran'], [A, 'Lubang kuncinya tersumbat dari dalam.'], [L, 'Ari, jangan diintip.', 'menunjuk', 'takut'],
    [A, 'Oke. Aku tidak akan buka.', null, 'serius'], [L, '', 'berpikir', 'khawatir'], [L, 'Ketukannya tiga kali. Kita bertiga di lobi: kamu, aku, dia.', null, 'curiga'],
    [A, 'Atau dia cuma ingin kita tahu dia bisa mengetuk.'], [L, 'Ada cahaya putih di ujung sana.', 'menunjuk', 'penasaran'] ],
  'EV-08': [ [L, 'Rasanya tidak seperti yang di 404.', null, 'penasaran'], [A, 'Lebih aman?'], [L, 'Lebih… sepi.', 'berpikir'], [A, '', 'angkat senter', 'serius'], [A, 'Tidak ada gagang. Tapi pintunya sudah renggang.'], [L, 'Kita jalan bersama.', null, 'serius'] ],
  'EV-09': [ [A, '', 'melihat sekitar', 'bingung'], [A, 'Kita tadi turun ke basement. Kenapa keluarnya di atap?'], [L, 'Lihat lampu kamar di bawah. Menyala satu per satu.', 'menunjuk', 'khawatir'], [A, 'Tiga kosong tujuh… lalu tiga kosong tujuh lagi.', 'berpikir'], [L, 'Lalu satu yang merah.', null, 'takut'], [A, 'Kita belum tahu apa artinya.', null, 'serius'], [L, 'Tapi dia tahu kita akan kembali mencari tahu.', null, 'curiga'], [A, '', 'melihat sekitar', 'serius'] ],
};

const lengthOf = (text) => (text ? Math.round((2.8 + text.length * 0.075) * 2) / 2 : 4.5);
export function expand(event) {
  let at = event.duration;
  const steps = [...event.steps];
  (expansion[event.id] ?? []).forEach(([who, text, action, mood], i) => {
    const other = who === A ? L : A;
    // selang-seling: close-up pembicara, over-the-shoulder, medium, reaksi pendengar
    const shot = !text || i % 4 === 0 ? { front: who, distance: 2.6 } : i % 4 === 2 ? { front: who, distance: 3.6 } : { front: who, distance: 2 };
    // ruang pintu putih: hanya shot adegan, tokoh tetap siluet dan pintu jadi fokus
    const wide = event.id === 'EV-08';
    steps.push({ at: at + 1.4, shot: wide ? (i % 2 ? 'medium' : 'static') : shot });
    if (text) steps.push({ at, face: [other, who] }, { at: at + 0.3, say: [who, text] });
    if (action) steps.push({ at: at + 0.2, actor: who, set: action });
    if (mood) steps.push({ at: at + 0.4, mood: [who, mood] });
    const len = lengthOf(text);
    if (!wide && text && i % 3 === 1) steps.push({ at: at + len - 1.6, shot: { front: other, distance: 2.2 } });
    // insert benda petunjuk saat dialognya menyebutnya
    if (text?.includes('berlabel 404')) steps.push({ at: at + 1.8, shot: 'closeup' });
    at += len;
  });
  return { ...event, duration: at, steps };
}
