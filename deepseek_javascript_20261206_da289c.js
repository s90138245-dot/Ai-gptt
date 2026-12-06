import { randomMatrix, zeros, matVecMul, outer } from './matrix.js';
import { relu, reluDeriv, sigmoid, sigmoidDeriv } from './math.js';

export class NeuralNet {
  constructor(inputSize, hiddenSize, outputSize, lr = 0.1) {
    this.inputSize = inputSize;
    this.hiddenSize = hiddenSize;
    this.outputSize = outputSize;
    this.lr = lr;
    this.reset();
  }

  reset() {
    this.W1 = randomMatrix(this.hiddenSize, this.inputSize, Math.sqrt(2 / this.inputSize));
    this.b1 = zeros(this.hiddenSize);
    this.W2 = randomMatrix(this.outputSize, this.hiddenSize, Math.sqrt(2 / this.hiddenSize));
    this.b2 = zeros(this.outputSize);
  }

  forward(x) {
    const z1 = matVecMul(this.W1, x).map((v, i) => v + this.b1[i]);
    const a1 = z1.map(relu);
    const z2 = matVecMul(this.W2, a1).map((v, i) => v + this.b2[i]);
    const out = z2.map(sigmoid);
    return { x, z1, a1, z2, out };
  }

  predict(x) { return this.forward(x).out; }

  trainStep(x, target, lr = this.lr) {
    const { z1, a1, out } = this.forward(x);
    const dz2 = out.map((o, i) => (o - target[i]) * sigmoidDeriv(z2[i]));
    const dW2 = outer(dz2, a1);
    const db2 = dz2;
    const da1 = new Array(this.hiddenSize).fill(0);
    for (let i = 0; i < this.outputSize; i++) {
      for (let j = 0; j < this.hiddenSize; j++) da1[j] += this.W2[i][j] * dz2[i];
    }
    const dz1 = da1.map((v, i) => v * reluDeriv(z1[i]));
    const dW1 = outer(dz1, x);
    const db1 = dz1;
    for (let i = 0; i < this.outputSize; i++) {
      for (let j = 0; j < this.hiddenSize; j++) this.W2[i][j] -= lr * dW2[i][j];
      this.b2[i] -= lr * db2[i];
    }
    for (let i = 0; i < this.hiddenSize; i++) {
      for (let j = 0; j < this.inputSize; j++) this.W1[i][j] -= lr * dW1[i][j];
      this.b1[i] -= lr * db1[i];
    }
    return out.reduce((s, o, i) => s + (o - target[i]) ** 2, 0) / out.length;
  }

  trainEpoch(data, lr = this.lr) {
    let total = 0;
    for (const { x, y } of data) total += this.trainStep(x, y, lr);
    return total / data.length;
  }

  toJSON() {
    return {
      inputSize: this.inputSize,
      hiddenSize: this.hiddenSize,
      outputSize: this.outputSize,
      W1: this.W1, b1: this.b1, W2: this.W2, b2: this.b2
    };
  }

  static fromJSON(obj) {
    const nn = new NeuralNet(obj.inputSize, obj.hiddenSize, obj.outputSize);
    nn.W1 = obj.W1; nn.b1 = obj.b1; nn.W2 = obj.W2; nn.b2 = obj.b2;
    return nn;
  }
}