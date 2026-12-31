export class DataLoader {
  constructor(base = '.') {
    this.base = base.replace(/\/$/, '');
    this.cache = new Map();
  }

  url(path) {
    if (/^https?:/.test(path)) return path;
    return `${this.base}/${path.replace(/^\.?\//, '')}`;
  }

  async load(path) {
    if (this.cache.has(path)) return this.cache.get(path);
    const response = await fetch(this.url(path));
    if (!response.ok) throw new Error(`Gagal memuat ${path}: ${response.status}`);
    const data = await response.json();
    this.cache.set(path, data);
    return data;
  }

  async loadRegistry(name) {
    return this.load(`shared/data-registry/${name}-registry.json`);
  }

  async exists(path) {
    if (!path) return false;
    try {
      const response = await fetch(this.url(path), { method: 'HEAD' });
      return response.ok;
    } catch {
      return false;
    }
  }
}
