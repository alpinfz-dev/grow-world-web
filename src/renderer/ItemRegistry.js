/**
 * Maps GROW WORLD's stable local item keys to texture source metadata.
 * External item databases are reference-only; this registry never changes IDs.
 */
export class ItemRegistry {
  constructor(records = []) {
    this.records = new Map();
    for (const record of records) {
      if (!record || typeof record.key !== 'string' || typeof record.texture !== 'string') continue;
      this.records.set(record.key, Object.freeze({ ...record }));
    }
  }

  static async load(url = './data/texture-registry.json') {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error('Texture registry request failed (' + response.status + ')');
    const data = await response.json();
    if (!data || !Array.isArray(data.items)) throw new Error('Invalid texture registry format');
    return new ItemRegistry(data.items);
  }

  get(key) {
    return this.records.get(key) || null;
  }

  keys() {
    return Array.from(this.records.keys());
  }
}
