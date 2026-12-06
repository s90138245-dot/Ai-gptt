import { GameData } from '../data/game-data.js';

export class Scoreboard {
  static getStats() {
    return GameData.getStats();
  }

  static getRecent(n = 5) {
    return GameData.getAll().slice(-n).reverse();
  }

  static render() {
    const stats = this.getStats();
    const recent = this.getRecent(5);
    return { stats, recent };
  }
}