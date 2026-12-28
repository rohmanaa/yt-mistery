Kolom Style / Voice Direction

Arahan yang tidak dibacakan

Young Indonesian male voice, natural conversational delivery, youthful, medium pitch, slightly bright tone. Curious and relaxed, gradually becoming cautious and tense. Avoid deep or mature-sounding delivery.

Kolom Text / Transcript

Hanya teks yang diucapkan dan tag yang didukung

Ini dia... Rivermist Hotel.

menggunakan Gemini 3.8 Flash TTS, jadi kita harus mengikuti format khusus versi 3.8, bukan format TTS generasi sebelumnya.

Aku koreksi panduan sebelumnya: untuk model ini, format yang benar adalah:
1. Pisahkan dua bagian
A. Style instructions

Masukkan arahan suara dan emosi di kolom Style, bukan di naskah.

Contoh Ari:
Young Indonesian male, youthful and natural conversational voice, medium pitch, slightly bright tone. Curious, relaxed and expressive, with subtle restrained tension. Speak naturally, not like a narrator.




B. Text / Transcript

Hanya berisi kalimat yang benar-benar diucapkan, ditambah tag audio yang didukung.
Ini dia... Rivermist Hotel. <long pause>

Alamatnya cocok dengan foto di arsip. <short pause>

Kalau tutup... siapa yang menyalakan lampunya?




Google menyatakan bahwa kolom text diperlakukan sebagai transkrip verbatim. Arahan emosi yang berkelanjutan dimasukkan ke speech_metadata.style, sedangkan jeda dan vokalisasi sesaat menggunakan tag inline. 
docs.cloud.google.com+1

2. Daftar tag yang bisa digunakan
Tag	Fungsi
<short pause>	Jeda singkat
<long pause>	Jeda panjang
<breath>	Napas
<heavy breath>	Napas berat
<gasp>	Terkejut
<sigh>	Menghela napas
<whispers>	Berbisik
<shout>	Berteriak
<scream>	Menjerit
<chuckle>	Tertawa kecil
Gunakan tag bahasa Inggris meskipun dialognya bahasa Indonesia. 
docs.cloud.google.com+1

3. Contoh adegan Ari menemukan nama di buku
Style

Young male voice, shocked, breathless, speaking quietly with restrained fear.

Transcript

Nama kita... 

4. Aturan baru untuk seluruh produksi TTS kita
- Jangan tulis [01 — EMOTION] di transcript.
- Jangan tulis [Pause].
- Jangan masukkan nama karakter atau nomor dialog ke transcript.
- Jangan masukkan arahan sutradara ke transcript.
- Gunakan <short pause> dan <long pause> untuk jeda.
- Gunakan Style singkat, jangan terlalu banyak instruksi.
- Pilih voice dasar yang sudah terdengar muda; jangan mencoba membuat suara tua menjadi muda hanya dengan Style.
Dokumentasi resmi: Gemini 3.8 Flash TTS Prompting Guide.

Mulai sekarang, format naskah Ari dan Lina sebaiknya selalu dipisah menjadi Voice Style dan Clean Transcript. Ini akan menghindari AI membacakan instruksi editing atau emosi sebagai dialog.