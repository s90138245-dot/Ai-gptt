export const Evaluator = {
  accuracy(net, dataset) {
    const data = dataset.getAll();
    let correct = 0;
    for (const s of data) {
      const pred = net.predict(s.x)[0];
      const p = pred > 0.5 ? 1 : 0;
      const t = s.y[0] > 0.5 ? 1 : 0;
      if (p === t) correct++;
    }
    return correct / data.length;
  },

  confusion(net, dataset) {
    const data = dataset.getAll();
    let tp = 0, tn = 0, fp = 0, fn = 0;
    for (const s of data) {
      const p = net.predict(s.x)[0] > 0.5 ? 1 : 0;
      const t = s.y[0] > 0.5 ? 1 : 0;
      if (p === 1 && t === 1) tp++;
      else if (p === 0 && t === 0) tn++;
      else if (p === 1 && t === 0) fp++;
      else fn++;
    }
    return { tp, tn, fp, fn };
  }
};