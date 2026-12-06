export const CONFIG = {
  appName: 'بازی + آب‌وهوا + یادگیری',
  version: '1.0.0',
  storageKey: 'smartcity_data_v1',
  nn: {
    inputSize: 4,
    hiddenSize: 8,
    outputSize: 1,
    learningRate: 0.1,
    epochs: 200
  },
  game: {
    guessRange: [1, 100],
    maxAttempts: 7,
    reactionTimeoutMs: 3000
  },
  weather: {
    historyDays: 30,
    forecastDays: 7
  }
};