import { WeatherModel } from './weather-model.js';
import { WeatherData } from '../data/weather-data.js';

let model = null;
let lastTrainedCount = 0;

export const WeatherPredictor = {
  getModel() {
    if (!model) {
      const saved = localStorage.getItem('weather_model_v1');
      if (saved) {
        try { model = WeatherModel.fromJSON(JSON.parse(saved)); }
        catch { model = new WeatherModel(); }
      } else {
        model = new WeatherModel();
      }
    }
    return model;
  },

  autoTrain() {
    const history = WeatherData.getAll();
    if (history.length < 10) return null;
    if (history.length === lastTrainedCount) return null;
    const m = this.getModel();
    const loss = m.trainOn(history);
    lastTrainedCount = history.length;
    localStorage.setItem('weather_model_v1', JSON.stringify(m.toJSON()));
    return { loss, samples: history.length };
  },

  predictNext(record) {
    const m = this.getModel();
    const prob = m.predict(record);
    return {
      rainProbability: prob,
      willRain: prob > 0.5,
      confidence: Math.abs(prob - 0.5) * 2
    };
  },

  getTrainedSamples() { return lastTrainedCount; }
};