import { Storage } from './storage.js';
import { STORAGE_KEYS } from '../config/constants.js';

const KEY = STORAGE_KEYS.GAMES;

export const GameData = {
  getAll() {
    return Storage.load(KEY, []);
  },
  add(result) {
    const all = this.getAll();
    all.push({ ...result, id: Date.now() + Math.random(), date: new Date().toISOString() });
    Storage.save(KEY, all);
    return result;
  },
  clear() {
    Storage.save(KEY, []);
  },
  getStats() {
    const all = this.getAll();
    const wins = all.filter(g => g.won).length;
    return {
      total: all.length,
      wins,
      losses: all.length - wins,
      winRate: all.length ? wins / all.length : 0
    };
  }
};