export class WeatherChart {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  drawLineChart(data, key, color = '#38bdf8', label = '') {
    const { width: w, height: h } = this.canvas;
    const ctx = this.ctx;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    if (!data || data.length < 2) {
      ctx.fillStyle = '#475569';
      ctx.font = '14px Tahoma';
      ctx.textAlign = 'center';
      ctx.fillText('داده‌ای موجود نیست', w / 2, h / 2);
      return;
    }

    const values = data.map(d => d[key]);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const range = max - min || 1;
    const padX = 30, padY = 20;

    // محور
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, padY);
    ctx.lineTo(padX, h - padY);
    ctx.lineTo(w - padX, h - padY);
    ctx.stroke();

    // خط داده
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    values.forEach((v, i) => {
      const x = padX + (i / (values.length - 1)) * (w - 2 * padX);
      const y = h - padY - ((v - min) / range) * (h - 2 * padY);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // برچسب‌ها
    ctx.fillStyle = '#64748b';
    ctx.font = '11px Tahoma';
    ctx.textAlign = 'right';
    ctx.fillText(max.toFixed(1), padX - 5, padY + 5);
    ctx.fillText(min.toFixed(1), padX - 5, h - padY);
    ctx.textAlign = 'center';
    if (label) ctx.fillText(label, w / 2, 14);
  }

  drawMultiLine(data, keys, colors) {
    const { width: w, height: h } = this.canvas;
    const ctx = this.ctx;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    if (!data || data.length < 2) {
      ctx.fillStyle = '#475569';
      ctx.font = '14px Tahoma';
      ctx.textAlign = 'center';
      ctx.fillText('داده‌ای موجود نیست', w / 2, h / 2);
      return;
    }

    const padX = 30, padY = 20;
    let globalMin = Infinity, globalMax = -Infinity;
    keys.forEach(k => {
      data.forEach(d => {
        globalMin = Math.min(globalMin, d[k]);
        globalMax = Math.max(globalMax, d[k]);
      });
    });
    const range = globalMax - globalMin || 1;

    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(padX, padY);
    ctx.lineTo(padX, h - padY);
    ctx.lineTo(w - padX, h - padY);
    ctx.stroke();

    keys.forEach((k, ki) => {
      ctx.strokeStyle = colors[ki];
      ctx.lineWidth = 2;
      ctx.beginPath();
      data.forEach((d, i) => {
        const x = padX + (i / (data.length - 1)) * (w - 2 * padX);
        const y = h - padY - ((d[k] - globalMin) / range) * (h - 2 * padY);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    });

    // راهنما
    ctx.font = '11px Tahoma';
    ctx.textAlign = 'right';
    keys.forEach((k, i) => {
      ctx.fillStyle = colors[i];
      ctx.fillText(k, w - padX, padY + 12 + i * 14);
    });
  }
}