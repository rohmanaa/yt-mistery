# Cinematic Audio Standard

Bagian dari [Master Production Standard](../MASTER_PRODUCTION_STANDARD.md). Bila bertentangan, Master yang berlaku.

## Tujuan
Suasana, ambience, Foley, musik, dan hening adalah alat cerita utama. Dialog suara tidak boleh menjadi satu-satunya pembawa cerita.

## Sudah ada (implementasi saat ini, per 2027-01-01, commit 14006ec)
- `systems/AudioManager.js`: ambience, musik, SFX, voice, ducking, sintesis cadangan.
- `systems/footsteps.js`: langkah dari kontak kaki, per permukaan lantai (daftar permukaan EP01).
- EP01 punya berkas audio; folder audio EP02 dan EP03 **masih kosong**.
- Manifest dibuat `npm run audio`; lisensi dicatat di `CREDITS.md`.

## Persyaratan teknis (standar wajib)
- Jangan edit `manifest.js` manual.
- Cek berkas audio benar-benar ada sebelum menyebutnya.
- Fade/crossfade, ekor suara utuh, tanpa clipping; musik turun saat ada dialog.
- Catat sumber dan lisensi setiap berkas.

## Persyaratan visual (standar wajib)
- Suara selaras dengan gambar: langkah pada kontak, pintu pada gerak daun, guntur setelah kilat.
- Hening dipakai dengan sengaja.
- Suara karakter muda dan natural; bukan gaya trailer.

## Pertimbangan implementasi
- Ikuti pemisahan instruksi gaya dan transkrip untuk TTS pada prompt induk 13; periksa dukungan tag alat yang dipakai.

## Disarankan untuk masa depan (BELUM ada)
- Permukaan lantai EP02, suara guntur, audio spasial.

## Validasi
- Putar dengan headphone dan speaker ponsel.
- `audio.test.mjs`; ukur puncak bila alat tersedia.

## Kegagalan umum
- SFX menutupi suara.
- Musik terpotong keras.
- Mengklaim audio sinkron padahal berkasnya belum ada.

## Acuan terkait
- [VFX](../visual/VFX_STANDARD.md)
- [Prompt induk 13: audio](../../master-promopt%28important%29/13-AUDIO-VOICE-MUSIC-SFX.md)
- [Folder audio EP02](../../../src/episodes/episode-02-village/audio/README.md)
