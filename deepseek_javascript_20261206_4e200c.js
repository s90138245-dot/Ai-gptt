import { WeatherSimulator } from './simulator.js';
import { WeatherPredictor } from './predictor.js';
import { WeatherChart } from './chart.js';
import { WeatherData } from '../data/weather-data.js';
import { el, clear } from '../utils/dom.js';
import { Notifications } from '../ui/notifications.js';

let simulator = new WeatherSimulator();
let chart = null;
let intervalId = null;

export function render() {
  const view = document.getElementById('view');
  clear(view);

  view.appendChild(el('div', { class: 'panel' }, [
    el('h2', { text: '🌤️ شبیه‌ساز آب‌وهوا (زنده)' }),
    el('div', { class: 'grid' }, [
      statCard('دما', 'w-temp', '°C'),
      statCard('رطوبت', 'w-hum', '%'),
      statCard('باد', 'w-wind', 'km/h'),
      statCard('فشار', 'w-press', 'hPa')
    ]),
    el('div', { class: 'panel', style: 'margin-top:1rem;background:#0f172a;' }, [
      el('div', { id: 'w-cond', style: 'text-align:center;font-size:1.3rem;color:#facc15;' }, ['—'])
    ]),
    el('div', { style: 'margin-top:1rem;display:flex;gap:0.5rem;flex-wrap:wrap;' }, [
      el('button', { class: 'primary', onclick: toggleLive, id: 'btn-live' }, ['▶️ شروع شبیه‌سازی زنده']),
      el('button', { class: 'secondary', onclick: generateHistory }, ['📊 تولید ۳۰ روز تاریخچه']),
      el('button', { class: 'secondary', onclick: trainModel }, ['🧠 آموزش مدل پیش‌بینی']),
      el('button', { class: 'secondary', onclick: clearHistory }, ['🗑️ پاک کردن'])
    ])
  ]));

  view.appendChild(el('div', { class: 'panel' }, [
    el('h2', { text: '📈 نمودار دما (۳۰ روز اخیر)' }),
    (() => { const c = el('canvas', { id: 'chart-weather', width: 800, height: 250 }); chart = new WeatherChart(c); return c; })()
  ]));

  view.appendChild(el('div', { class: 'panel' }, [
    el('h2', { text: '🔮 پیش‌بینی بارش' }),
    el('div', { class: 'grid' }, [
      statCard('احتمال بارش', 'w-rain', '%'),
      statCard('نمونه‌های آموزشی', 'w-samples', '')
    ]),
    el('div', { id: 'w-pred', style: 'margin-top:1rem;color:#94a3b8;text-align:center;' }, ['برای پیش‌بینی، اول مدل رو آموزش بده'])
  ]));

  refreshStats();
  drawChart();
}

function statCard(label, id, unit) {
  return el('div', { class: 'stat' }, [
    el('div', { class: 'label', text: label }),
    el('div', { class: 'value' }, [el('span', { id, text: '—' }), ' ', unit])
  ]);
}

function refreshStats() {
  const last = WeatherData.getLast(1)[0];
  if (!last) return;
  document.getElementById('w-temp').textContent = last.temperature;
  document.getElementById('w-hum').textContent = last.humidity;
  document.getElementById('w-wind').textContent = last.windSpeed;
  document.getElementById('w-press').textContent = last.pressure;
  document.getElementById('w-cond').textContent = 'وضعیت: ' + last.condition;
  document.getElementById('w-samples').textContent = WeatherData.count();
}

function drawChart() {
  const history = WeatherData.getLast(30);
  if (chart) chart.drawLineChart(history, 'temperature', '#f97316', 'دما (°C)');
}

function toggleLive() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
    document.getElementById('btn-live').textContent = '▶️ شروع شبیه‌سازی زنده';
  } else {
    document.getElementById('btn-live').textContent = '⏸️ توقف';
    intervalId = setInterval(() => {
      const snap = simulator.step();
      WeatherData.add(snap);
      refreshStats();
      drawChart();
    }, 1500);
  }
}

function generateHistory() {
  const history = simulator.generateHistory(30);
  WeatherData.addMany(history);
  Notifications.success('۳۰ روز تاریخچه تولید شد');
  refreshStats();
  drawChart();
}

function trainModel() {
  const result = WeatherPredictor.autoTrain();
  if (!result) {
    Notifications.warning('برای آموزش حداقل ۱۰ نمونه لازمه');
    return;
  }
  Notifications.success(`مدل آموزش دید! Loss: ${result.loss.toFixed(4)} — نمونه‌ها: ${result.samples}`);
  predictNow();
}

function predictNow() {
  const last = WeatherData.getLast(1)[0];
  if (!last) return;
  const pred = WeatherPredictor.predictNext(last);
  document.getElementById('w-rain').textContent = (pred.rainProbability * 100).toFixed(1);
  const div = document.getElementById('w-pred');
  div.textContent = pred.willRain
    ? `☔ احتمال بارش ${(pred.rainProbability * 100).toFixed(1)}٪`
    : `☀️ احتمال بارش کم است (${(pred.rainProbability * 100).toFixed(1)}٪)`;
  div.style.color = pred.willRain ? '#38bdf8' : '#facc15';
}

function clearHistory() {
  WeatherData.clear();
  Notifications.info('تاریخچه پاک شد');
  refreshStats();
  drawChart();
}