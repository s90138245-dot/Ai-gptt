import { NeuralNet } from '../core/neural-net.js';
import { GameData } from '../data/game-data.js';

// مدل یادگیری: از تاریخچه بازی‌ها الگو یاد می‌گیره
// ورودی: [نوع بازی (0=حدس,1=واکنش), تعداد تلاش/زمان نرمال‌شده, برد قبلی]
// خروجی: احتمال برد
export class GameModel {
  constructor() {
    this.net = new NeuralNet(3, 6, 1, 0.1);
  }

  encode(g) {
    return [
      g.type === 'guess' ? 0 : 1,
      g.type === 'guess' ? (g.attempts || 0) / 10 : (g.reactionTime || 0) / 3000,
      g.won ? 1 : 0
    ];
  }

  trainOn(history) {
    if (history.length < 5) return null;
    const data = history.map(g => ({
      x: this.encode(g),
      y: [g.won ? 1 : 0]
    }));
    let loss = 0;
    for (let e = 0; e < 100; e++) loss = this.net.trainEpoch(data, 0.1);
    return loss;
  }

  predictWinProbability(type, metric, lastWon) {
    const x = [type === 'guess' ? 0 : 1, metric, lastWon ? 1 : 0];
    return this.net.predict(x)[0];
  }

  toJSON() { return this.net.toJSON(); }
  static fromJSON(obj) {
    const m = new GameModel();
    m.net = NeuralNet.fromJSON(obj);
    return m;
  }
}