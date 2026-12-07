/* Dogear · store.js — saving: IndexedDB on the device, Claude storage when available */
import { clone, sleep } from './util.js?v=28';
import { t } from './strings.js?v=28';
import { toast } from './ui.js?v=28';
import { books, renderLib } from './library.js?v=28';

/* ============ storage ============
   Books: always in this browser (IndexedDB).
   Cards, settings, progress: in the Claude account when available, else in this browser. */
const IDB = {
  db: null, mem: { books: new Map(), chunks: new Map(), cards: new Map(), kv: new Map(), prog: new Map(), quotes: new Map() },
  opened: false, opening: null,
  async open() {
    this.opening ||= (async () => {
      try {
        this.db = await new Promise((res, rej) => {
          const r = indexedDB.open('dogear', 3);
          r.onupgradeneeded = () => { for (const s of ['books', 'chunks', 'cards', 'kv', 'prog', 'quotes']) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s); };
          r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked'));
        });
        /* the browser may close the connection (iPhone after the app was in the background, storage pressure,
           another tab upgrading): forget it, and the next request opens a new one */
        this.db.onclose = () => { this.db = null; };
        this.db.onversionchange = () => { try { this.db.close(); } catch {} this.db = null; };
        this.opened = true;
      } catch { this.db = null; }
      this.opening = null;
    })();
    return this.opening;
  },
  /* one request; if the connection was lost, open a new one and try once more */
  async run(s, mode, fn) {
    if (!this.db && this.opened) await this.open();
    if (!this.db) return fn(null, this.mem[s]);
    const once = () => new Promise((res, rej) => {
      let tx; try { tx = this.db.transaction(s, mode); } catch (e) { rej(e); return; }
      const r = fn(tx.objectStore(s));
      tx.oncomplete = () => res(r && 'result' in r ? r.result : undefined); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error || new Error('abort'));
    });
    try { return await once(); }
    catch (e) {
      if (!/InvalidState|closing|closed|connection|UnknownError|Transaction/i.test(String(e?.name) + ' ' + String(e?.message))) throw e;
      try { this.db?.close(); } catch {}
      this.db = null; await this.open();
      if (!this.db) throw e;
      return once();
    }
  },
  get(s, id) { return this.run(s, 'readonly', (st, m) => st ? st.get(id) : m.get(id)); },
  put(s, id, v) { return this.run(s, 'readwrite', (st, m) => st ? st.put(v, id) : void m.set(id, v)); },
  del(s, id) { return this.run(s, 'readwrite', (st, m) => st ? st.delete(id) : void m.delete(id)); },
  all(s) { return this.run(s, 'readonly', (st, m) => st ? st.getAll() : [...m.values()]); }
};
const CLOUD = new Set(['cards', 'kv', 'prog', 'quotes']);
const Store = {
  cloud: false, c: null, q: Promise.resolve(),
  async init() {
    await IDB.open();
    try { navigator.storage?.persist?.(); } catch {}
    if (!window.claude?.use) return;
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      const id = db && user ? await user.id() : null;
      if (!db || !id) return;
      const base = db.doc(`data/users/${id}/lib`);
      this.c = { books: base.collection('books'), chunks: base.collection('chunks'), cards: base.collection('cards'), prog: base.collection('prog'), quotes: base.collection('quotes'), kv: db.doc(`data/users/${id}/settings`) };
      const snap = await Promise.race([this.c.kv.get(), sleep(10000).then(() => { throw new Error('timeout'); })]);
      if (!snap.exists) await this.c.kv.set({ v: 2 });
      this.cloud = true;
    } catch (e) { console.warn('account storage unavailable', e); }
  },
  on(s) { return this.cloud && CLOUD.has(s); },
  ser(fn) { const p = this.q.then(fn); this.q = p.catch(() => {}); return p; },
  async get(s, id) {
    if (!this.on(s)) return IDB.get(s, id);
    const d = s === 'kv' ? await this.c.kv.get() : await this.c[s].doc(id).get();
    return d.exists ? clone(d.data()) : null;
  },
  put(s, id, v) {
    if (!this.on(s)) return IDB.put(s, id, clone(v));
    return this.ser(() => s === 'kv' ? this.c.kv.set(clone(v)) : this.c[s].doc(id).set(clone(v)));
  },
  del(s, id) { return this.on(s) ? this.ser(() => this.c[s].doc(id).delete()) : IDB.del(s, id); },
  async all(s) {
    if (!this.on(s)) return IDB.all(s);
    const snap = await this.c[s].limit(1000).get();
    return snap.docs.map(d => clone(d.data()));
  },
  /* version 1 kept books in the account: move them to this device once */
  async migrate() {
    if (!this.cloud) return;
    let old = [];
    try { old = (await this.c.books.limit(200).get()).docs.map(d => clone(d.data())); } catch { return; }
    if (!old.length) return;
    toast(t('moving'));
    for (const b of old) {
      try {
        if (!(await IDB.get('books', b.id))) {
          for (let i = 0; i < b.n; i++) {
            const d = await this.c.chunks.doc(b.id + '_' + i).get();
            if (d.exists) await IDB.put('chunks', b.id + '_' + i, clone(d.data()));
          }
          await IDB.put('books', b.id, b);
          books.push(b);
        }
        for (let i = 0; i < b.n; i++) await this.ser(() => this.c.chunks.doc(b.id + '_' + i).delete());
        await this.ser(() => this.c.books.doc(b.id).delete());
      } catch (e) { console.warn('migrate', e); }
    }
    renderLib();
  }
};
function saveFail(e) { toast(e?.code === 'quota_exceeded' || e?.name === 'QuotaExceededError' ? t('quotaFull') : t('saveErr')); }

export function init() {

}

export { IDB, CLOUD, Store, saveFail };
