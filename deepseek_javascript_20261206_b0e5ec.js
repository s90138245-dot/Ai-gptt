export function zeros(n) { return new Array(n).fill(0); }
export function randomMatrix(rows, cols, scale = 0.1) {
  const m = [];
  for (let i = 0; i < rows; i++) {
    const row = [];
    for (let j = 0; j < cols; j++) row.push((Math.random() * 2 - 1) * scale);
    m.push(row);
  }
  return m;
}
export function matVecMul(mat, vec) {
  return mat.map(row => row.reduce((s, v, i) => s + v * vec[i], 0));
}
export function outer(a, b) {
  return a.map(ai => b.map(bj => ai * bj));
}
export function vecAdd(a, b) { return a.map((v, i) => v + b[i]); }
export function vecSub(a, b) { return a.map((v, i) => v - b[i]); }
export function vecScale(a, s) { return a.map(v => v * s); }