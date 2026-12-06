import { WeatherSimulator } from '../js/weather/simulator.js';

export function run() {
  const sim = new WeatherSimulator();
  const snap = sim.step();
  console.assert(typeof snap.temperature === 'number', 'temp is number');
  console.assert(snap.humidity >= 10 && snap.humidity <= 100, 'humidity range');
  return true;
}