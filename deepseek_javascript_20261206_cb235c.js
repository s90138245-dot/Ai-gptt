export class Theme {
  constructor() {
    const saved = localStorage.getItem('theme') || 'dark';
    this.set(saved);
  }
  set(name) {
    document.body.classList.toggle('theme-light', name === 'light');
    localStorage.setItem('theme', name);
  }
  toggle() {
    const isLight = document.body.classList.contains('theme-light');
    this.set(isLight ? 'dark' : 'light');
  }
}