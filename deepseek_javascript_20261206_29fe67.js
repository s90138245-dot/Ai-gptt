export function relu(x) { return x > 0 ? x : 0; }
export function reluDeriv(x) { return x > 0 ? 1 : 0; }
export function sigmoid(x) { return 1 / (1 + Math.exp(-x)); }
export function sigmoidDeriv(x) { const s = sigmoid(x); return s * (1 - s); }
export function tanh(x) { return Math.tanh(x); }
export function mse(pred, actual) { return (pred - actual) ** 2; }
export function mseDeriv(pred, actual) { return 2 * (pred - actual); }
export function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }