// Arahan akting. Nama aksi dan ekspresi merujuk ke sistem yang sudah ada (engine/); tidak mengubah animasi.
export const animation = {
  behaviors: {
    investigate: { actions: ['melihat sekitar', 'angkat senter'], expression: 'penasaran' },
    deduce: { actions: ['berpikir'], expression: 'berpikir' },
    act: { actions: ['buka pintu', 'ambil benda'], expression: 'yakin' },
  },
};
