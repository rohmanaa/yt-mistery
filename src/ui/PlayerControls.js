// Pembantu kontrol pratinjau (tombol pilihan).
export const $ = (s) => document.querySelector(s);

export function buttons(host, entries, onClick, current) {
  host.replaceChildren(...entries.map(([key, label]) => {
    const b = document.createElement('button');
    b.textContent = label; b.dataset.key = key;
    b.setAttribute('aria-pressed', key === current);
    b.onclick = () => { onClick(key); };
    return b;
  }));
}
export const press = (host, key) => host.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.key === key));

