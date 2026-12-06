import { CONFIG } from '../config/config.js';

export const Storage = {
  save(key, value) {
    try {
      localStorage.setItem(`${CONFIG.storageKey}_${key}`, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('Storage save failed', e);
      return false;
    }
  },
  load(key, defaultValue = null) {
    try {
      const raw = localStorage.getItem(`${CONFIG.storageKey}_${key}`);
      return raw ? JSON.parse(raw) : defaultValue;
    } catch (e) {
      return defaultValue;
    }
  },
  remove(key) {
    localStorage.removeItem(`${CONFIG.storageKey}_${key}`);
  },
  clear() {
    Object.keys(localStorage)
      .filter(k => k.startsWith(CONFIG.storageKey))
      .forEach(k => localStorage.removeItem(k));
  }
};