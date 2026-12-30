import { coverage } from './coverage.js';
import { breakStatic } from './breakStatic.js';
import { LOBBY_LOOK } from '../environment/lobby.js';
import { directCrawler } from './ceilingCrawler.js';
import { guestBookScene } from './guestBookScene.js';
// Timeline Episode 01: data saja. Dijalankan oleh systems/StoryDirector.js di atas Timeline Controller.
// `at` = detik sejak awal kejadian. Posisi dalam koordinat dunia adegan.
import { guestBookPage } from './guestBook.js';
import { directEnding, windowShot } from './silhouette.js';
import { directLift } from './liftSequence.js';
import { directEntrance, directArrival } from './entrance.js';
import { directLeaveCorridor, directEnterRoom } from './doorEntry.js';
import { directLeaveRoom, directBasementTrip, directFloor4 } from './liftTrips.js';
import { directCorridorEntry } from './corridorEntry.js';
import { bridge } from './bridges.js';
import { expand } from './expansion.js';
import { directDoorGap } from './doorGap.js';
import { directRoom307 } from './room307Lina.js';
import { directHallway } from './hallwayWatcher.js';
import { directPropTrail } from './propTrail.js';
import { directWhiteStairs } from './whiteStairs.js';
import { directKeyHandoff, keepCard } from './keyHandoff.js';
import { withAudio } from '../audio/cues.js';
import { finalCut } from './finalCut.js';
import { cutContinuity } from './cutContinuity.js';
import { pacingV2 } from './pacingV2.js';
const say = (at, who, text) => ({ at, say: [who, text] });
const walk = (at, actor, x, z, gait = 'jalan') => ({ at, actor, walk: [x, z, gait] });
const act = (at, actor, set) => ({ at, actor, set });
const cut = (at, shot) => ({ at, shot });

const base = [
  { id: 'EV-00', sc: 'SC-01', scene: 'secret404', title: 'Cold open', duration: 10, sound: 'ketukan', steps: [
    cut(0, 'dolly'), { at: 0.4, visible: ['attendant', false] },
    cut(1.8, 'closeup'), { at: 2, world: 'knock', sound: 'knock' },
    say(5, 'lina', 'Ari… nama kita di buku itu. Tanggalnya besok.'), { at: 5.4, page: guestBookPage, for: 4.4 } ] },
  { id: 'EV-01', sc: 'SC-01', scene: 'exterior', title: 'Kedatangan', duration: 14, sound: 'hujan', steps: [
    cut(0, 'establishing'), walk(0.5, 'ari', -0.6, 21), walk(1, 'lina', 0.8, 21.6, 'jalan pelan'),
    { at: 3, world: 'silhouetteShow' }, cut(3, windowShot), cut(6, 'medium'), { at: 6, world: 'silhouetteHide' }, say(7, 'ari', 'Ini dia, Rivermist Hotel.'), say(10.5, 'lina', 'Lampunya menyala. Katanya sudah lama kosong.') ] },
  { id: 'EV-02', sc: 'SC-02', scene: 'lobby', title: 'Lobi', duration: 14, sound: 'hujan pelan', steps: [
    cut(0, 'establishing'), act(1, 'ari', 'melihat sekitar'), say(3, 'ari', 'Halo? Ada orang?'),
    cut(7, 'medium'), act(8, 'lina', 'menoleh ke Ari'), say(9, 'lina', 'Ari, petugas itu dari tadi memperhatikan kita.') ] },
  { id: 'EV-03', sc: 'SC-02', scene: 'lift', title: 'Ruang lift', duration: 10, sound: 'sunyi', steps: [
    cut(0, 'establishing'), act(1, 'ari', 'menunjuk'), say(2, 'ari', 'Liftnya berhenti di lantai satu.'), cut(5, 'closeup') ] },
  { id: 'EV-04', sc: 'SC-03', scene: 'corridor', title: 'Lorong berulang', duration: 16, sound: 'langkah', steps: [
    cut(0, 'establishing'), walk(0.5, 'ari', -0.5, -16), walk(1, 'lina', 0.6, -14.5, 'jalan pelan'),
    cut(7, 'medium'), say(10, 'ari', 'Lukisan itu sudah kita lewati.'), act(12, 'lina', 'melihat sekitar') ] },
  { id: 'EV-05', sc: 'SC-04', scene: 'room307', title: 'Kamar 307', duration: 40, sound: 'sunyi, indra keenam', trigger: 'kamar-307', steps: [
    { at: 0, visible: ['attendant', false] }, cut(0, 'establishing'), act(0.5, 'lina', 'melihat sekitar'),
    { at: 2, actor: 'ari', pick: true }, cut(4, 'wide'),
    say(10, 'ari', 'Buku nomor 307. Sama dengan kamar ini.'),
    { at: 13, actor: 'ari', look: [3.94, 2.2, -1.9] }, say(13.5, 'ari', 'Di denah ini kamar 307 digambar berkali-kali.'),
    cut(15.5, { follow: 'lina', offset: [-1.3, 0.8, -1.7], fov: 36 }), { at: 16.5, world: 'secondDoor' },
    { at: 17.5, sense: 'kamar-307', patch: { active: true } },
    cut(27, { from: [1.3, 3.5, 2.9], look: [-3.9, 1.3, -1.6], fov: 42 }),
    { at: 29, actor: 'ari', look: [-3.9, 1.6, -1.6] }, walk(29, 'ari', 0.6, 0.8, 'jalan pelan'), walk(31.6, 'ari', -2.3, 0.75, 'jalan pelan'),
    say(33, 'ari', 'Tadi di situ cuma dinding.'),
    say(36.5, 'ari', 'Di denah, setelah 307 yang terakhir… 404.') ] },
  { id: 'EV-06', sc: 'SC-04', scene: 'basement', title: 'Basement', duration: 12, sound: 'dengung pipa', steps: [
    cut(0, 'establishing'), act(1, 'ari', 'angkat senter'), say(3, 'ari', 'Panel listriknya masih hidup.'),
    cut(6, 'medium'), say(8, 'lina', 'Kita jangan lama-lama di bawah sini.') ] },
  { id: 'EV-07', sc: 'SC-04', scene: 'secret404', title: 'Pintu merah 404', duration: 48, sound: 'ketukan, indra keenam', trigger: 'pintu-404', steps: [
    cut(0, 'dolly'), walk(0.5, 'ari', -0.3, -17.4), walk(0.8, 'lina', 0.8, -13.2, 'jalan pelan'),
    cut(8, 'closeup'), say(9, 'ari', '404. Persis seperti di denah.'),
    cut(11.5, 'ots'), walk(11.5, 'lina', 0.9, -15.6, 'jalan pelan'),
    { at: 13, actor: 'ari', tryDoor: true }, say(18, 'ari', 'Terkunci. Gagangnya dingin sekali.'),
    { at: 19, sense: 'pintu-404-sentuh', patch: { active: true } },
    act(27, 'lina', 'menunjuk'),
    cut(28.5, 'closeup'), { at: 29, world: 'knock', sound: 'knock' }, act(29.8, 'ari', 'kaget'), act(30.5, 'lina', 'takut'),
    say(31.5, 'ari', 'Ada yang mengetuk… dari dalam.'),
    act(32.4, 'lina', 'idle'),
    cut(33, { follow: 'lina', offset: [-0.5, 0.35, -2.2], fov: 30 }),
    { at: 34.2, otherPresence: { position: [0, 0, -19.7] } },
    cut(40, 'ots'), say(45, 'ari', 'Lina? Kamu tidak apa-apa?') ] },
  { id: 'EV-08', sc: 'SC-05', scene: 'ending', title: 'Pintu akhir', duration: 10, sound: 'sunyi', steps: [
    cut(0, 'dolly'), say(5, 'ari', 'Pintu ini tidak ada di denah.') ] },
  { id: 'EV-09', sc: 'SC-05', scene: 'rooftop', title: 'Rooftop', duration: 12, sound: 'hujan deras', steps: [
    cut(0, 'establishing'), cut(5, 'medium') ] },
];

const directed = base.map(expand).map((e) => (e.id === 'EV-01' ? directEntrance(e) : e.id === 'EV-02' ? directArrival(e) : e.id === 'EV-04' ? directCrawler(directHallway(e)) : e.id === 'EV-05' ? directRoom307(e) : e.id === 'EV-09' ? directEnding(e) : e.id === 'EV-03' ? directLift(e) : e)).map(bridge);
// Petugas hanya hadir di lobi.
const staged = directed.map((e) => (e.scene === 'lobby' ? e : { ...e, steps: [{ at: 0, visible: ['attendant', false] }, ...e.steps] })).map(withAudio)
  .map((e) => (e.id === 'EV-04' ? directCorridorEntry(directLeaveCorridor(e)) : e.id === 'EV-05' ? directLeaveRoom(directEnterRoom(e)) : e.id === 'EV-06' ? directBasementTrip(e) : e.id === 'EV-07' ? directFloor4(e) : e))
  .map((e) => (e.id === 'EV-02' ? directKeyHandoff(e) : e.id === 'EV-03' || e.id === 'EV-04' ? keepCard(e) : e));

const edited = staged.map((e) => (e.id === 'EV-05' ? guestBookScene(e) : e.id === 'EV-07' ? directDoorGap(e) : e.id === 'EV-08' ? directWhiteStairs(e) : e))
  .map(directPropTrail);

// EV-07: dua baris Ari dimundurkan sebentar agar tidak menimpa suara indra keenam Lina yang baru selesai.
const LATER = new Set(['Terkunci. Gagangnya dingin sekali.', 'Lina? Kamu tidak apa-apa?']);
for (const s of edited.find((e) => e.id === 'EV-07').steps) if (s.say && LATER.has(s.say[1])) s.at += 0.75;

// tidak ada kartu HUD: petunjuk harus berupa benda di adegan (kilatan putih/layar hitam tetap)
for (const e of edited) e.steps = e.steps.filter((s) => !s.page?.title);

// EV-01: saat kamera masuk ke lorong pintu, lobi yang terlihat harus sama dengan EV-02 (cahaya + Attendant di meja)
for (const e of edited) if (e.id === 'EV-01') {
  const inside = e.steps.find((s) => s.shot?.enter)?.at;
  e.steps = e.steps.concat([
    { at: inside, relight: LOBBY_LOOK },
    // petugas belum diperlihatkan: di EV-02 ia baru "ada" sesudah Ari memanggil
  ]).sort((a, b) => a.at - b.at);
}

// terakhir: potong footage (lihat finalCut.js)
export const timeline = edited.map(finalCut).map(breakStatic).map(cutContinuity).map(pacingV2).map(coverage);
