// Stage 10: beat tambahan per kejadian. Timeline lama tidak diubah; beat disambung setelah durasinya.
// [pembicara, dialog, aksi, ekspresi] · dialog kosong = beat akting/investigasi tanpa suara.
import { guestBookPage } from './guestBook.js';
import { windowShot } from './silhouette.js';
const A = 'ari', L = 'lina', P = 'attendant';
export const expansion = {
  'EV-01': [
    [L, '', 'melihat sekitar', 'penasaran'], [A, 'Alamatnya cocok dengan foto di arsip.'], [L, 'Arsip itu bilang hotel ini tutup dua puluh tahun lalu.', null, 'khawatir'],
    [A, 'Kalau tutup, siapa yang menyalakan lampunya?', 'berpikir'], [L, 'Jendela lantai tiga… tadi ada bayangan.', 'menunjuk', 'curiga'], [A, 'Mungkin tirai. Kita cek dari dalam.', 'idle', 'serius'] ],
  'EV-02': [
    [A, '', 'melihat sekitar', 'penasaran'], [A, 'Debunya tebal, tapi belnya bersih.', 'berpikir'],
    [P, 'Selamat malam, Mas Ari. Mbak Lina.'], [L, 'Kita belum menyebut nama.', null, 'takut'], [A, 'Anda kenal kami?', null, 'kaget'],
    [P, 'Denahnya sudah saya siapkan.'], [A, 'Kamar 307… kenapa nomornya berulang?', 'ambil benda', 'bingung'], [L, '', 'melihat sekitar', 'curiga'] ],
  'EV-03': [ [L, 'Kamu tidak menekan tombol apa pun, kan?', null, 'khawatir'], [A, 'Belum. Lampunya menunjuk lantai tiga sendiri.', 'berpikir'], [L, 'Seakan kita sudah ditunggu.'], [A, '', 'melihat sekitar', 'serius'] ],
  'EV-04': [
    [L, 'Tunggu.', 'berhenti', 'curiga'], [A, 'Ada apa?'], [L, 'Udaranya berubah. Seperti ada yang menahan napas.', null, 'khawatir'],
    [A, 'Aku senteri ujungnya.', 'angkat senter', 'serius'], [A, 'Cuma lorong. Tapi panjangnya tidak cocok dengan denah.', 'berpikir', 'bingung'], [L, '', 'melihat sekitar', 'khawatir'], [A, 'Kamar 307 ada di sini. Tetap di belakangku.'] ],
  'EV-05': [
    [L, 'Jangan sentuh dulu pintu yang baru itu.', null, 'khawatir'], [A, 'Engselnya berkarat. Ini bukan pintu baru.', 'berpikir', 'bingung'], [L, 'Tapi satu menit lalu tidak ada.'],
    [A, 'Di denah tidak ada pintu di dinding ini.', 'melihat sekitar', 'serius', 7.5], [L, '', 'melihat sekitar', 'curiga'], [L, 'Di dalam buku itu ada tulisan?'],
    [A, 'Daftar tamu. Nama yang sama menginap setiap malam.', 'berpikir'], [L, 'Nama siapa?'], [A, 'Nama kita. Ari dan Lina. Tanggalnya… besok.', null, 'kaget'],
    [L, '', 'gemetar ringan', 'takut'], [A, 'Hei. Lihat aku. Kita masih bisa pulang.', null, 'serius'], [L, 'Aku tahu. Tapi ada yang belum selesai di sini.', 'pulih', 'khawatir'],
    [A, 'Denahnya punya garis turun dari 307 ke ruang bawah.', 'berpikir'], [A, 'Listriknya mungkin menjelaskan semuanya.', null, 'yakin'], [L, 'Mungkin. Aku ikut.'] ],
  'EV-06': [ [A, 'Kabelnya mengarah ke lantai empat.', 'melihat sekitar', 'penasaran'], [L, 'Hotel ini cuma punya tiga lantai.', null, 'curiga'], [A, 'Di panel ada empat sakelar.', 'berpikir', 'bingung'], [L, '', 'melihat sekitar', 'khawatir'], [A, 'Yang keempat berlabel 404.', null, 'serius'], [L, 'Dan dia satu-satunya yang menyala.'] ],
  'EV-07': [
    [L, 'Aku… merasa ada yang berdiri di balik situ.', 'pulih', 'khawatir'],
    [A, 'Mundur sedikit. Aku periksa celah bawahnya.', 'angkat senter', 'serius'], [L, 'Ari, jangan diintip.', 'menunjuk', 'takut'],
    [L, '', 'berpikir', 'khawatir'] ], // 'Ada cahaya putih' diucapkan di bridges.js, setelah pintunya terbuka
  'EV-08': [ [L, 'Rasanya tidak seperti yang di 404.', null, 'penasaran'], [A, 'Lebih aman?'], [L, 'Lebih… sepi.', 'berpikir'], [A, '', 'angkat senter', 'serius'], [A, 'Tidak ada gagang. Tapi pintunya sudah renggang.'], [L, 'Kita jalan bersama.', null, 'serius'] ],
  'EV-09': [ [A, '', 'melihat sekitar', 'bingung'], [A, 'Kita tadi turun ke basement. Kenapa keluarnya di atap?'],
    [L, 'Ari… hotel ini belum selesai dengan kita.', null, 'takut'], [A, '', 'melihat sekitar', 'serius'] ],
};

const lengthOf = (text) => (text ? Math.round((2.8 + text.length * 0.075) * 2) / 2 : 4.5);
export function expand(event) {
  let at = event.duration;
  const steps = [...event.steps];
  (expansion[event.id] ?? []).forEach(([who, text, action, mood, hold], i) => {
    const other = who === A ? L : A;
    // selang-seling: close-up pembicara, over-the-shoulder, medium, reaksi pendengar
    const shot = !text || i % 4 === 0 ? { front: who, distance: 2.6 } : i % 4 === 2 ? { front: who, distance: 3.6 } : { front: who, distance: 2 };
    // ruang pintu putih: hanya shot adegan, tokoh tetap siluet dan pintu jadi fokus
    const wide = event.id === 'EV-08';
    steps.push({ at: at + 1.4, shot: wide ? (i % 2 ? 'medium' : 'static') : shot });
    if (text) steps.push({ at, face: [other, who] }, { at: at + 0.3, say: [who, text] });
    if (action) steps.push({ at: at + 0.2, actor: who, set: action });
    if (mood) steps.push({ at: at + 0.4, mood: [who, mood] });
    const len = hold ?? lengthOf(text); // hold: beri waktu untuk shot bukti sesudah dialog
    if (!wide && text && i % 3 === 1) steps.push({ at: at + len - 1.6, shot: { front: other, distance: 2.2 } });
    // insert benda petunjuk saat dialognya menyebutnya
    if (text?.startsWith('Jendela lantai tiga')) steps.push({ at: at + 1.8, shot: windowShot });
    if (text?.startsWith('Nama kita')) steps.push({ at: at + 1, page: guestBookPage, for: len - 1.2 });
    if (text?.includes('berlabel 404')) steps.push({ at: at + 1.8, shot: 'closeup' });
    at += len;
  });
  return { ...event, duration: at, steps };
}
