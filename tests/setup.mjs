// Stub canvas agar modul bisa diuji di Node (tekstur tidak dirender).
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ fillRect() {}, fillText() {} }) }) };
