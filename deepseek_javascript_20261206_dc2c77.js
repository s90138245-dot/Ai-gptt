export class SGD {
  constructor(lr = 0.01) { this.lr = lr; }
  step(weights, gradients) {
    for (let i = 0; i < weights.length; i++) {
      weights[i] -= this.lr * gradients[i];
    }
  }
}