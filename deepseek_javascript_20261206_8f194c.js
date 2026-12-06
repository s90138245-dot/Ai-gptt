import { relu, sigmoid, tanh, reluDeriv, sigmoidDeriv } from './math.js';

export const Activation = {
  relu: { fn: relu, deriv: reluDeriv },
  sigmoid: { fn: sigmoid, deriv: sigmoidDeriv },
  tanh: { fn: tanh, deriv: (x) => 1 - tanh(x) ** 2 }
};