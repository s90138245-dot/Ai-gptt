import * as mathTest from './test-math.js';
import * as neuralTest from './test-neural.js';
import * as weatherTest from './test-weather.js';
import * as gameTest from './test-game.js';

export function runAll() {
  console.log('🧪 اجرای تست‌ها...');
  try {
    mathTest.run(); console.log('✅ test-math');
    neuralTest.run(); console.log('✅ test-neural');
    weatherTest.run(); console.log('✅ test-weather');
    gameTest.run(); console.log('✅ test-game');
    console.log('🎉 همه تست‌ها پاس شدند!');
  } catch (e) {
    console.error('❌ تست شکست خورد:', e);
  }
}