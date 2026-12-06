import { WeatherModel } from '../weather/weather-model.js';
import { GameModel } from '../game/game-model.js';
import { Storage } from '../data/storage.js';

export const ModelManager = {
  saveWeather(m) {
    Storage.save('weather_model', m.toJSON());
  },
  loadWeather() {
    const data = Storage.load('weather_model');
    return data ? WeatherModel.fromJSON(data) : null;
  },
  saveGame(m) {
    Storage.save('game_model', m.toJSON());
  },
  loadGame() {
    const data = Storage.load('game_model');
    return data ? GameModel.fromJSON(data) : null;
  },
  clearAll() {
    Storage.remove('weather_model');
    Storage.remove('game_model');
  }
};