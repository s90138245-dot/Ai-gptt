import { Trainer } from './trainer.js';
import { Evaluator } from './evaluator.js';
import { Dataset } from '../data/dataset.js';
import { WeatherData } from '../data/weather-data.js';
import { GameData } from '../data/game-data.js';
import { el, clear } from '../utils/dom.js';
import { Notifications } from '../ui/notifications.js';

export async function render() {
  const view = document.getElementById('view');
  clear(view);

  view.appendChild(el('div', { class: 'panel' }, [
    el('h2', { text: '🧠 آموزش مدل یادگیری' }),
    el('p', { text: 'مدل از داده‌های آب‌وهوا یاد می‌گیره که آیا بارون میاد یا نه.', style: 'color:#94a3b8;margin-bottom:1rem;' }),
    el('div', { class: 'grid' }, [
      stat('نمونه‌های آب‌وهوا', WeatherData.count(), 'l-weather-count'),
      stat('نمونه‌های بازی', GameData.getAll().length, 'l-game-count')
    ]),
    el('div', { style: 'margin-top:1rem;display:flex;gap:0.5rem;flex-wrap:wrap;' }, [
      el('button', { class: 'primary', onclick: trainWeather }, ['🌧️ آموزش مدل آب‌وهوا']),
      el('button', { class: 'secondary', onclick: evaluateModels }, ['📊 ارزیابی'])
    ]),
    el('div', { id: 'l-progress', style: 'margin-top:1rem;color:#94a3b8;' })
  ]));

  view.appendChild(el('div', { class: 'panel' }, [
    el('h2', { text: '📉 نمودار Loss' }),
    (() => { const c = el('canvas', { id: 'loss-chart', width: 800, height: 250 }); return c; })()
  ]));
}

function stat(label, value, id) {
  return el('div', { class: 'stat' }, [
    el('div', { class: 'label', text: label }),
    el('div', { class: 'value', id, text: String(value) })
  ]);
}

async function trainWeather() {
  const history = WeatherData.getAll();
  if (history.length < 10) { Notifications.warning('حداقل ۱۰ نمونه آب‌وهوا لازمه'); return; }

  const ds = new Dataset();
  history.forEach(r => {
    ds.add([
      (r.temperature + 10) / 55,
      r.humidity / 100,
      r.windSpeed / 40,
      (r.pressure - 980) / 60
    ], [(r.condition === 'بارانی' || r.condition === 'برفی') ? 1 : 0]);
  });

  const trainer = new Trainer(4, 8, 1, 0.1);
  trainer.setData(ds);
  const progress = document.getElementById('l-progress');
  const losses = await trainer.train(200, ({ epoch, loss }) => {
    progress.textContent = `Epoch ${epoch}/200 — Loss: ${loss.toFixed(4)}`;
  });
  progress.textContent = `✅ آموزش کامل شد — Loss نهایی: ${losses[losses.length - 1].toFixed(4)}`;
  const acc = Evaluator.accuracy(trainer.net, ds);
  progress.textContent += ` — دقت: ${(acc * 100).toFixed(1)}٪`;
  drawLossChart(losses);
  localStorage.setItem('weather_model_v1', JSON.stringify(trainer.net.toJSON()));
}

function evaluateModels() {
  const totalW = WeatherData.count();
  const totalG = GameData.getAll().length;
  Notifications.info(`آب‌وهوا: ${totalW} نمونه — بازی: ${totalG} نمونه`);
}

function drawLossChart(losses) {
  const canvas = document.getElementById('loss-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, h);
  if (!losses || losses.length < 2) return;
  const max = Math.max(...losses), min = Math.min(...losses);
  const range = max - min || 1;
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  losses.forEach((v, i) => {
    const x = 20 + (i / (losses.length - 1)) * (w - 40);
    const y = h - 20 - ((v - min) / range) * (h - 40);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}