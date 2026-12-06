import { GuessGame } from './guess-game.js';
import { ReactionGame } from './reaction-game.js';
import { GameData } from '../data/game-data.js';
import { GameModel } from './game-model.js';
import { el, clear } from '../utils/dom.js';
import { Notifications } from '../ui/notifications.js';

let guessGame = new GuessGame();
let reactionGame = new ReactionGame();
let gameModel = null;

export function render() {
  const view = document.getElementById('view');
  clear(view);

  // آمار کلی
  const stats = GameData.getStats();
  view.appendChild(el('div', { class: 'panel' }, [
    el('h2', { text: '📊 آمار کلی بازی‌ها' }),
    el('div', { class: 'grid' }, [
      stat('کل بازی‌ها', stats.total),
      stat('بردها', stats.wins),
      stat('باخت‌ها', stats.losses),
      stat('نرخ برد', (stats.winRate * 100).toFixed(1) + '%')
    ])
  ]));

  // بازی حدس عدد
  view.appendChild(el('div', { class: 'panel' }, [
    el('h2', { text: '🎯 حدس عدد (۱ تا ۱۰۰)' }),
    el('p', { text: 'حدس بزن! ۷ تلاش داری.', style: 'color:#94a3b8;margin-bottom:0.5rem;' }),
    el('div', { id: 'guess-area' }, [renderGuessInput()])
  ]));

  // بازی واکنش
  view.appendChild(el('div', { class: 'panel' }, [
    el('h2', { text: '⚡ بازی واکنش سریع' }),
    el('p', { text: 'وقتی صفحه سبز شد، سریع کلیک کن!', style: 'color:#94a3b8;margin-bottom:0.5rem;' }),
    el('div', { id: 'reaction-area' }, [renderReactionArea()])
  ]));

  // مدل یادگیری
  view.appendChild(el('div', { class: 'panel' }, [
    el('h2', { text: '🧠 مدل یادگیری بازی' }),
    el('p', { text: 'مدل از تاریخچه بازی‌ها یاد می‌گیره و احتمال برد رو پیش‌بینی می‌کنه.', style: 'color:#94a3b8;' }),
    el('div', { class: 'grid', style: 'margin-top:1rem;' }, [
      stat('نمونه‌ها', GameData.getAll().length),
      stat('دقت مدل', 'w-game-acc', '—')
    ]),
    el('div', { style: 'margin-top:1rem;display:flex;gap:0.5rem;flex-wrap:wrap;' }, [
      el('button', { class: 'primary', onclick: trainGameModel }, ['🧠 آموزش مدل']),
      el('button', { class: 'secondary', onclick: clearGames }, ['🗑️ پاک کردن تاریخچه'])
    ])
  ]));
}

function stat(label, value, id = null) {
  return el('div', { class: 'stat' }, [
    el('div', { class: 'label', text: label }),
    el('div', { class: 'value' }, [el('span', { id: id || '', text: String(value) })])
  ]);
}

function renderGuessInput() {
  const input = el('input', { type: 'number', id: 'guess-input', min: '1', max: '100', placeholder: 'عدد ۱ تا ۱۰۰', style: 'width:150px;' });
  const btn = el('button', { class: 'primary', onclick: () => submitGuess(), style: 'margin-right:0.5rem;' }, ['حدس']);
  const msg = el('div', { id: 'guess-msg', style: 'margin-top:1rem;' });
  const history = el('div', { id: 'guess-history', style: 'margin-top:1rem;color:#94a3b8;' });
  return el('div', {}, [el('div', { style: 'display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;' }, [input, btn]), msg, history]);
}

function submitGuess() {
  const input = document.getElementById('guess-input');
  const n = parseInt(input.value, 10);
  if (!n || n < 1 || n > 100) { Notifications.warning('عدد معتبر وارد کن'); return; }
  const res = guessGame.guess(n);
  if (res.error) { Notifications.warning(res.error); return; }
  const msg = document.getElementById('guess-msg');
  const hist = document.getElementById('guess-history');
  if (res.result === 'correct') {
    msg.innerHTML = `<span style="color:#22c55e;font-weight:bold;">🎉 بردی! عدد ${guessGame.secret} بود در ${res.attempts} تلاش</span>`;
    GameData.add({ type: 'guess', won: true, attempts: res.attempts });
    input.disabled = true;
  } else if (res.finished) {
    msg.innerHTML = `<span style="color:#ef4444;">😢 باختی! عدد ${guessGame.secret} بود</span>`;
    GameData.add({ type: 'guess', won: false, attempts: res.attempts });
    input.disabled = true;
  } else {
    msg.innerHTML = `<span style="color:${res.result === 'low' ? '#38bdf8' : '#facc15'};">${res.result === 'low' ? '⬆️ بالاتر' : '⬇️ پایین‌تر'} — ${res.remaining} تلاش مونده</span>`;
  }
  hist.textContent = 'تاریخچه: ' + guessGame.history.map(h => `${h.n}(${h.result === 'low' ? '↑' : h.result === 'high' ? '↓' : '✓'})`).join(' ');
  input.value = '';
  input.focus();

  // اگر تموم شد، دکمه ریست
  if (guessGame.finished) {
    const area = document.getElementById('guess-area');
    clear(area);
    area.appendChild(el('div', { style: 'margin-top:1rem;' }, [
      el('button', { class: 'primary', onclick: () => { guessGame.reset(); area.parentElement.replaceChild(renderGuessInput(), area); } }, ['🔄 بازی دوباره'])
    ]));
    area.appendChild(msg);
    area.appendChild(hist);
  }
}

function renderReactionArea() {
  const area = el('div', {
    id: 'reaction-box',
    style: 'background:#334155;padding:3rem;text-align:center;border-radius:12px;cursor:pointer;font-size:1.2rem;transition:background 0.2s;'
  }, ['برای شروع کلیک کن']);
  area.addEventListener('click', () => {
    if (reactionGame.state === 'idle' || reactionGame.state === 'done') {
      area.textContent = '⏳ منتظر بمان...';
      area.style.background = '#334155';
      reactionGame.start(
        () => {
          area.textContent = '🟢 حالا کلیک کن!';
          area.style.background = '#22c55e';
        },
        () => {}
      );
    } else {
      const res = reactionGame.click();
      if (res.early) {
        area.textContent = '❌ زود زدی! دوباره امتحان کن';
        area.style.background = '#ef4444';
        setTimeout(() => { area.textContent = 'برای شروع کلیک کن'; area.style.background = '#334155'; }, 1000);
      } else if (res.reactionTime) {
        area.textContent = `⚡ ${res.reactionTime} میلی‌ثانیه!`;
        area.style.background = '#0ea5e9';
        GameData.add({ type: 'reaction', won: res.reactionTime < 500, reactionTime: res.reactionTime });
        Notifications.success(`واکنش: ${res.reactionTime}ms`);
      }
    }
  });
  return area;
}

function trainGameModel() {
  const history = GameData.getAll();
  if (history.length < 5) { Notifications.warning('حداقل ۵ بازی لازمه'); return; }
  if (!gameModel) gameModel = new GameModel();
  const loss = gameModel.trainOn(history);
  document.getElementById('w-game-acc').textContent = (1 - loss).toFixed(2);
  Notifications.success(`مدل آموزش دید! Loss: ${loss.toFixed(4)}`);
  localStorage.setItem('game_model_v1', JSON.stringify(gameModel.toJSON()));
}

function clearGames() {
  GameData.clear();
  Notifications.info('تاریخچه بازی پاک شد');
  render();
}