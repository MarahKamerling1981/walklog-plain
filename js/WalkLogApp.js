import { WalkLogForm } from './WalkLogForm.js?ommetje-date-normalization-2';
import { WalkLogOverview } from './WalkLogOverview.js?v=ommetje-total-duration-1';
import { WalkLogStore } from './WalkLogStore.js?regular-no-zones-1';
import { TabController } from './TabController.js';

/** Verbindt de store, het formulier, de tabs en het overzicht. */
export class WalkLogApp {
  constructor() {
    this.store = new WalkLogStore();
    this.overview = new WalkLogOverview(this.store);
    this.form = new WalkLogForm(this.store, this.overview);
    this.overview.setForm(this.form);
    this.tabs = new TabController();
    this.initialize();
    window.addEventListener('walklog-data-refreshed', () => {
      this.overview.render();
    });
  }

  async initialize() {
    await this.store.initializeSharedData();
    this.overview.render();
    this.form.resetForm();
    this.form.setActiveType('regular');
  }
}
