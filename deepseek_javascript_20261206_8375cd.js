import { NeuralNet } from '../core/neural-net.js';
import { Dataset } from '../data/dataset.js';

export class Trainer {
  constructor(inputSize, hiddenSize, outputSize, lr = 0.1) {
    this.net = new NeuralNet(inputSize, hiddenSize, outputSize, lr);
    this.history = [];
    this.dataset = new Dataset();
  }

  setData(data) { this.dataset = data; }

  async train(epochs = 100, onProgress = null) {
    const data = this.dataset.getAll();
    if (data.length < 2) throw new Error('داده کافی نیست');
    this.history = [];
    for (let e = 0; e < epochs; e++) {
      const loss = this.net.trainEpoch(data, this.net.lr);
      this.history.push(loss);
      if (onProgress && e % 10 === 0) {
        onProgress({ epoch: e, loss });
        await new Promise(r => setTimeout(r, 0));
      }
    }
    return this.history;
  }

  evaluate() {
    const data = this.dataset.getAll();
    let correct = 0;
    for (const s of data) {
      const pred = this.net.predict(s.x);
      const predLabel = pred[0] > 0.5 ? 1 : 0;
      const trueLabel = s.y[0] > 0.5 ? 1 : 0;
      if (predLabel === trueLabel) correct++;
    }
    return correct / data.length;
  }
}