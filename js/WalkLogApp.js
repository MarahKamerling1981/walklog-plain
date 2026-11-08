import { WalkLogForm } from './WalkLogForm.js?regular-no-zones-1';
import { WalkLogOverview } from './WalkLogOverview.js?v=numbering-2';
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
  }

  initialize() {
    this.overview.render();
    this.form.resetForm();
  }
}
