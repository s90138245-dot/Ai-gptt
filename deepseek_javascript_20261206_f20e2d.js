import { relu, sigmoid, mse } from '../js/core/math.js';

export function run() {
  console.assert(relu(5) === 5, 'relu positive');
  console.assert(relu(-3) === 0, 'relu negative');
  console.assert(Math.abs(sigmoid(0) - 0.5) < 1e-6, 'sigmoid(0)=0.5');
  console.assert(mse(3, 5) === 4, 'mse(3,5)=4');
  return true;
}