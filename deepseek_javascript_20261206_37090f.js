import { mse, mseDeriv } from './math.js';

export const Loss = {
  mse: { fn: mse, deriv: mseDeriv }
};