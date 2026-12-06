export class Router {
  constructor(view) {
    this.view = view;
    this.routes = {};
  }
  register(name, loader) { this.routes[name] = loader; }
  async navigate(name) {
    if (!this.routes[name]) return;
    document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
    const btn = document.querySelector(`nav button[data-route="${name}"]`);
    if (btn) btn.classList.add('active');
    await this.routes[name]();
  }
}