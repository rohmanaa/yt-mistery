# Post-processing

Urutan: render, depth of field (hanya shot `dof`), bloom, pass layar (distorsi, grade, vignette, grain), tone mapping ACES.
Grade per adegan: `look.grade = { tint, saturation, contrast }`, di ruang linear sebelum tone mapping.
Vignette dan grain diatur cue sinematik. Motion blur dan chromatic aberration sengaja tidak dipakai.
Bukti: `qc/visual-quality/04-grading-fog.jpg`.
