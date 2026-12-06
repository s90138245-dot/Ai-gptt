import { WEATHER_CONDITIONS } from '../config/constants.js';
import { clamp } from '../core/math.js';

// شبیه‌ساز آب‌وهوا — از یک مدل ساده فیزیکی+تصادفی استفاده می‌کنه
export class WeatherSimulator {
  constructor() {
    this.temperature = 20;
    this.humidity = 50;
    this.windSpeed = 5;
    this.pressure = 1013;
    this.condition = 'آفتابی';
  }

  step() {
    // نوسانات تصادفی
    this.temperature += (Math.random() - 0.5) * 3;
    this.humidity += (Math.random() - 0.5) * 8;
    this.windSpeed += (Math.random() - 0.5) * 2;
    this.pressure += (Math.random() - 0.5) * 2;

    // محدودیت‌ها
    this.temperature = clamp(this.temperature, -10, 45);
    this.humidity = clamp(this.humidity, 10, 100);
    this.windSpeed = clamp(this.windSpeed, 0, 40);
    this.pressure = clamp(this.pressure, 980, 1040);

    // تعیین وضعیت
    if (this.pressure < 1000 && this.humidity > 75) {
      this.condition = this.temperature < 2 ? 'برفی' : 'بارانی';
    } else if (this.windSpeed > 25) {
      this.condition = 'طوفانی';
    } else if (this.humidity > 60) {
      this.condition = 'ابری';
    } else {
      this.condition = 'آفتابی';
    }

    return this.snapshot();
  }

  snapshot() {
    return {
      temperature: +this.temperature.toFixed(1),
      humidity: +this.humidity.toFixed(0),
      windSpeed: +this.windSpeed.toFixed(1),
      pressure: +this.pressure.toFixed(0),
      condition: this.condition,
      timestamp: Date.now()
    };
  }

  generateHistory(days = 30) {
    const history = [];
    for (let i = 0; i < days; i++) {
      const snap = this.step();
      snap.timestamp = Date.now() - (days - i) * 86400000;
      history.push(snap);
    }
    return history;
  }
}