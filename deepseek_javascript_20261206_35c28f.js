import { NeuralNet } from '../core/neural-net.js';
import { CONFIG } from '../config/config.js';

// ورودی: [دما, رطوبت, باد, فشار] → خروجی: احتمال بارش
export class WeatherModel {
  constructor() {
    this.net = new NeuralNet(
      CONFIG.nn.inputSize,
      CONFIG.nn.hiddenSize,
      CONFIG.nn.outputSize,
      CONFIG.nn.learningRate
    );
  }

  normalize(record) {
    return [
      (record.temperature + 10) / 55,
      record.humidity / 100,
      record.windSpeed / 40,
      (record.pressure - 980) / 60
    ];
  }

  denormalize(pred) {
    return pred;
  }

  predict(record) {
    const x = this.normalize(record);
    const out = this.net.predict(x);
    return out[0];
  }

  trainOn(history) {
    const data = history.map(r => ({
      x: this.normalize(r),
      y: [(r.condition === 'بارانی' || r.condition === 'برفی') ? 1 : 0]
    }));
    let loss = 0;
    for (let epoch = 0; epoch < CONFIG.nn.epochs; epoch++) {
      loss = this.net.trainEpoch(data, CONFIG.nn.learningRate);
    }
    return loss;
  }

  toJSON() { return this.net.toJSON(); }
  static fromJSON(obj) {
    const m = new WeatherModel();
    m.net = NeuralNet.fromJSON(obj);
    return m;
  }
}