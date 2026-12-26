// Petakan impor 'three' ke paket npm (sama dengan import map di index.html).
export async function resolve(spec, ctx, next) {
  if (spec.startsWith('three/addons/')) return next(spec.replace('three/addons/', 'three/examples/jsm/'), ctx);
  return next(spec, ctx);
}
