import { GuessGame } from '../js/game/guess-game.js';

export function run() {
  const g = new GuessGame();
  g.secret = 50;
  const r1 = g.guess(50);
  console.assert(r1.result === 'correct', 'correct guess');
  const g2 = new GuessGame();
  g2.secret = 50;
  const r2 = g2.guess(25);
  console.assert(r2.result === 'low', 'low guess');
  return true;
}