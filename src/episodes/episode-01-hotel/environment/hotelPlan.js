// Satu acuan spasial Rivermist Hotel. Tiap set memakai koordinat lokalnya, tetapi posisi antar-set
// ditetapkan di sini, sehingga tetangga yang terlihat lewat pintu adalah geometri yang sama persis.

/** Kamar 307 <-> lorong lantai 3. Transformasinya saling balik: dipakai untuk kedua arah. */
export const ROOM307_PLAN = { x: -6.35, z: -20, ry: Math.PI };
export const toRoom307 = (x, z) => [-6.35 - x, -20 - z];

/** Lobi di dalam gedung (koordinat eksterior). Lantai lobi = teras, 0,6 di atas tanah. */
export const LOBBY_PLAN = { y: 0.6, z: -6.3 };
export const toLobby = (x, z) => [x, z - LOBBY_PLAN.z];
/** Lift lantai dasar ada di dinding belakang lobi (x lobi), di kanan meja resepsionis: seberangnya pintu masuk.
 *  Di set 'lift', lobi yang sama digeser sehingga muka pintu lift berada di (x 0, z -5). */
export const LIFT_PLAN = { x: 5.8, z: 6.75, halfWidth: 2.35, height: 4.4 };

/** Batas atas ruang lantai dasar yang ditempati lobi (koordinat eksterior). */
export const GROUND_TOP = 11.3;

/** Atap: lantai rooftop berada setinggi ini di atas tanah eksterior. */
export const ROOF_DROP = 24.25;

export const placeAt = (object, { x = 0, y = 0, z = 0, ry = 0 }) => { object.position.set(x, y, z); object.rotation.y = ry; return object; };
