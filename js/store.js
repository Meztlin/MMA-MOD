// Saving on the device. Every function survives storage being full, blocked or damaged.
(() => {
  const SLOTS = 5;
  const key = n => `origin-life-slot-${n}`;
  const TROPHIES = 'origin-life-trophies';
  const SETTINGS = 'origin-life-settings';

  const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
  const parse = text => { try { return JSON.parse(text); } catch { return null; } };

  OL.store = {
    slots: Array.from({ length: SLOTS }, (_, i) => i + 1),
    // { life } for a good save, { damaged: text } for an unreadable one, {} for an empty slot
    load(n) {
      const text = read(key(n));
      if (text === null) return {};
      const life = OL.repair(parse(text));
      return life ? { life } : { damaged: text };
    },
    // When the device is full, a time traveller loses the oldest years to go back to rather than the save itself.
    save: (n, life) => write(key(n), JSON.stringify(life)) || write(key(n), JSON.stringify({ ...life, past: life.past.slice(-3), undo: [] })),
    remove(n) { try { localStorage.removeItem(key(n)); } catch { /* nothing stored */ } },
    encode: life => JSON.stringify({ app: 'origin-life', life }),
    decode(text) {
      const file = parse(text);
      return file && file.app === 'origin-life' ? OL.repair(file.life) : null;
    },
    // Trophies belong to the device, not to one life: { id: name of the person who won it }
    trophies: () => { const t = parse(read(TROPHIES)); return t && typeof t === 'object' && !Array.isArray(t) ? t : {}; },
    award(ids, name) { write(TROPHIES, JSON.stringify({ ...OL.store.trophies(), ...Object.fromEntries(ids.map(id => [id, name])) })); },
    settings: () => parse(read(SETTINGS)) || {},
    setSettings(change) { write(SETTINGS, JSON.stringify({ ...OL.store.settings(), ...change })); },
  };
})();
