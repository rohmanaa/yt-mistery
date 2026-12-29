// EV-03: berjalan ke lift -> panggil -> masuk -> tekan 3 -> perjalanan -> keluar. Tanpa lompatan posisi.
export function directLift(e) {
  const A = 'ari', L = 'lina';
  const cut = (at, from, look, fov, to) => ({ at, shot: { from, look, fov, ...(to && { to }) } });
  const walk = (at, actor, x, z) => ({ at, actor, walk: [x, z] });
  const look = (at, actor, x, y, z) => ({ at, actor, look: [x, y, z] });
  const world = (at, name, sound) => ({ at, world: name, ...(sound && { sound }) });
  const said = e.steps.filter((s) => s.say).map((s) => s.say);
  const say = (at, i) => ({ at, say: said[i] });
  const inOut = [[-0.3, 2.5, -8.6], [0.2, 1.4, -2], 62];
  return { ...e, duration: 54.5, steps: [
    { at: 0, visible: ['attendant', false] }, world(0, 'liftShadowHide'), { at: 0, actor: A, card: true },
    cut(0, [0, 3.8, 13], [0, 0.9, -1], 48, [0, 3.2, 5.5]),
    walk(0.3, A, 2.95, -4.15), walk(0.8, L, 0.6, -2.4),
    look(8.8, A, 3.1, 1.6, -4.7), cut(9, [4.5, 2, -3.7], [3.0, 1.55, -4.6], 34),
    { at: 9.3, actor: A, press: [3.0, 1.6, -4.55] }, world(9.9, 'liftCall', 'liftButton'), { at: 10.4, sound: 'liftMotor' },
    cut(11, [-3.4, 2.3, 0.6], [1.2, 1.6, -3.2], 46), say(11.2, 0), look(12, L, 0, 1.6, 12), look(14.6, L, 0, 2, -5),
    cut(15.2, [0, 3.6, 0.6], [0, 5.1, -4.6], 26), { at: 16.6, sound: 'liftDing' },
    cut(17, [-3, 2.4, 1.4], [0.4, 1.8, -5], 46), world(17.2, 'liftOpen'),
    walk(18.2, A, 0.8, -4.1), cut(19, ...inOut), walk(20, A, 1.55, -6.1), walk(20.6, L, 0.1, -4.2), walk(22.6, L, -0.6, -7.1),
    cut(25, [-2.35, 2.9, -8.55], [1.2, 1.3, -5.6], 64), look(25.2, A, 2.6, 1.5, -5.9), look(25.6, L, 0, 1.6, -4),
    world(25.8, 'liftLit3'), say(26.2, 1),
    cut(29, [0.5, 2.25, -8.1], [2.4, 1.45, -5.9], 40), say(29.2, 2), { at: 31.6, actor: A, press: [2.45, 1.55, -5.9], sound: 'liftButton' },
    cut(33.2, ...inOut), world(33.4, 'liftClose'), look(34, A, 0, 2, -4),
    world(36, 'liftRide', 'liftMotor'), cut(36, [0, 2.3, -5.35], [0.4, 1.6, -7], 66), say(37, 3),
    world(37.4, 'liftShadowShow'), world(40, 'liftShadowHide'), // muncul di belakang mereka, hilang saat kamera beralih ke indikator
    cut(40, [-0.4, 2.2, -8.4], [0, 4, -5.3], 45),
    world(43, 'liftFloor3', 'liftDing'), cut(43.6, ...inOut), world(44, 'liftOpen'),
    walk(45.4, A, 0.5, -4), walk(46.4, L, -0.2, -4.6), walk(47, A, 0.5, 2), walk(48.4, L, -0.6, 0.8), // = posisi awal EV-04 di koordinat koridor
    cut(48, [1.2, 2.6, -5.6], [0, 1.5, 4], 56),
  ] };
}
