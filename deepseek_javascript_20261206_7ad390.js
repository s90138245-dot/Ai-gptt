export class Dataset {
  constructor() {
    this.samples = [];
  }
  add(x, y) {
    this.samples.push({ x: x.slice(), y: Array.isArray(y) ? y.slice() : [y] });
  }
  addMany(samples) {
    samples.forEach(s => this.add(s.x, s.y));
  }
  get size() { return this.samples.length; }
  getAll() { return this.samples.slice(); }
  shuffle() {
    for (let i = this.samples.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.samples[i], this.samples[j]] = [this.samples[j], this.samples[i]];
    }
    return this;
  }
  split(ratio = 0.8) {
    const shuffled = this.shuffle().getAll();
    const cut = Math.floor(shuffled.length * ratio);
    return {
      train: new Dataset().addMany(shuffled.slice(0, cut)),
      test: new Dataset().addMany(shuffled.slice(cut))
    };
  }
  clear() { this.samples = []; }
  toJSON() { return this.samples; }
  static fromJSON(arr) {
    const d = new Dataset();
    arr.forEach(s => d.add(s.x, s.y));
    return d;
  }
}