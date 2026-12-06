import { el } from '../utils/dom.js';

export const Notifications = {
  show(message, type = 'info', duration = 3000) {
    const container = document.getElementById('notifications');
    if (!container) return;
    const n = el('div', { class: `notification ${type}` }, [message]);
    container.appendChild(n);
    setTimeout(() => n.remove(), duration);
  },
  info(m) { this.show(m, 'info'); },
  success(m) { this.show(m, 'success'); },
  warning(m) { this.show(m, 'warning'); },
  danger(m) { this.show(m, 'danger'); }
};