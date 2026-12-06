import { NeuralNet } from '../js/core/neural-net.js';

export function run() {
  const nn = new NeuralNet(2, 4, 1, 0.1);
  const data = [
    { x: [0, 0], y: [0] },
    { x: [0, 1], y: [1] },
    { x: [1, 0], y: [1] },
    { x: [1, 1], y: [0] }
  ];
  for (let e = 0; e < 500; e++) nn.trainEpoch(data, 0.5);
  const p00 = nn.predict([0, 0])[0];
  const p11 = nn.predict([1, 1])[0];
  console.assert(p00 < 0.5, '0,0→0');
  console.assert(p11 < 0.5, '1,1→0');
  return true;
}