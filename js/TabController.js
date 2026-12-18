/** Koppelt elke tabknop aan de panelen in dezelfde sectie. */
export class TabController {
  constructor() {
    this.bindAll();
  }

  bindAll() {
    document.querySelectorAll('[data-walk-type-switch]').forEach((group) => {
      const buttons = group.querySelectorAll('[data-walk-type]');
      buttons.forEach((button) => {
        button.addEventListener('click', () => {
          buttons.forEach((tab) => tab.classList.toggle('active', tab === button));
          const typeField = document.getElementById('type');
          if (typeField) {
            typeField.value = button.dataset.walkType;
            typeField.dispatchEvent(new Event('change', { bubbles: true }));
          }
        });
      });
    });

    document.querySelectorAll('[data-tabs]').forEach((group) => {
      const buttons = group.querySelectorAll('button');
      const tabs = group.closest('.panel')?.querySelectorAll('.tab-panel') || [];

      buttons.forEach((button) => {
        button.addEventListener('click', () => {
          const targetId = button.dataset.tab;

          buttons.forEach((btn) => btn.classList.toggle('active', btn === button));
          tabs.forEach((panel) => {
            panel.classList.toggle('active', panel.id === targetId);
          });
        });
      });
    });
  }
}
