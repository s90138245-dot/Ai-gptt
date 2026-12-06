import { CONFIG } from '../config/config.js';
import { randInt } from '../core/random.js';

export class GuessGame {
  constructor() {
    this.min = CONFIG.game.guessRange[0];
    this.max = CONFIG.game.guessRange[1];
    this.maxAttempts = CONFIG.game.maxAttempts;
    this.reset();
  }

  reset() {
    this.secret = randInt(this.min, this.max);
    this.attempts = 0;
    this.history = [];
    this.finished = false;
    this.won = false;
  }

  guess(n) {
    if (this.finished) return { error: 'بازی تموم شده' };
    if (n < this.min || n > this.max) return { error: `عدد باید بین ${this.min} و ${this.max} باشه` };
    this.attempts++;
    let result;
    if (n === this.secret) {
      this.finished = true;
      this.won = true;
      result = 'correct';
    } else if (n < this.secret) {
      result = 'low';
    } else {
      result = 'high';
    }
    this.history.push({ n, result, attempt: this.attempts });
    if (this.attempts >= this.maxAttempts && !this.won) {
      this.finished = true;
      this.won = false;
    }
    return { result, attempts: this.attempts, finished: this.finished, won: this.won, remaining: this.maxAttempts - this.attempts };
  }

  getResult() {
    return { won: this.won, attempts: this.attempts, secret: this.secret };
  }
}