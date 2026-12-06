import { CONFIG } from '../config/config.js';

export class ReactionGame {
  constructor() {
    this.timeout = CONFIG.game.reactionTimeoutMs;
    this.reset();
  }

  reset() {
    this.state = 'idle'; // idle | waiting | ready | done
    this.startTime = 0;
    this.reactionTime = 0;
    this.timer = null;
  }

  start(onReady, onTimeout) {
    this.reset();
    this.state = 'waiting';
    const delay = 1000 + Math.random() * 3000;
    this.timer = setTimeout(() => {
      this.state = 'ready';
      this.startTime = performance.now();
      onReady();
    }, delay);
  }

  click() {
    if (this.state === 'waiting') {
      clearTimeout(this.timer);
      this.state = 'done';
      return { early: true };
    }
    if (this.state === 'ready') {
      this.reactionTime = performance.now() - this.startTime;
      this.state = 'done';
      return { early: false, reactionTime: Math.round(this.reactionTime) };
    }
    return { error: 'بازی شروع نشده' };
  }

  cancel() {
    if (this.timer) clearTimeout(this.timer);
    this.state = 'idle';
  }
}