import { el } from '../utils/dom.js';
import { ROUTES } from '../config/routes.js';

export class Navbar {
  constructor(container, router) {
    this.container = container;
    this.router = router;
    this.render();
  }
  render() {
    Object.entries(ROUTES).forEach(([key, r]) => {
      const btn = el('button', {
        'data-route': key,
        onclick: () => this.router.navigate(key)
      }, [r.title]);
      this.container.appendChild(btn);
    });
  }
}