import { Storage } from './storage.js';
import { STORAGE_KEYS } from '../config/constants.js';

const KEY = STORAGE_KEYS.WEATHER;

export const WeatherData = {
  getAll() {
    return Storage.load(KEY, []);
  },
  add(record) {
    const all = this.getAll();
    all.push({ ...record, id: Date.now() + Math.random() });
    if (all.length > 500) all.splice(0, all.length - 500);
    Storage.save(KEY, all);
    return record;
  },
  addMany(records) {
    const all = this.getAll();
    records.forEach(r => all.push({ ...r, id: Date.now() + Math.random() }));
    Storage.save(KEY, all);
  },
  clear() {
    Storage.save(KEY, []);
  },
  getLast(n) {
    return this.getAll().slice(-n);
  },
  count() {
    return this.getAll().length;
  }
};