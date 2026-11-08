/** Toont de overzichtstabellen, paginering en acties per record. */
export class WalkLogOverview {
  constructor(store) {
    this.store = store;
    this.form = null;
    this.pageSize = 5;
    this.currentPages = { regular: 0, speed: 0 };
  }

  setForm(form) {
    this.form = form;
  }

  formatDistance(value) {
    return `${Number(value).toFixed(2).replace('.', ',')} km`;
  }

  formatDate(dateValue) {
    const dateString = String(dateValue || '').trim();
    const isoMatch = dateString.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoMatch) {
      const [, year, month, day] = isoMatch;
      return `${day}/${month}/${year}`;
    }

    const dayFirstMatch = dateString.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
    if (dayFirstMatch) {
      const [, day, month, year] = dayFirstMatch;
      return `${day}/${month}/${year}`;
    }

    return dateString || '—';
  }

  formatSpeed(value) {
    return `<span class="chip">${Number(value).toFixed(2).replace('.', ',')}</span>`;
  }

  formatStatistic(value, decimals = 2) {
    return Number(value).toFixed(decimals).replace('.', ',');
  }

  renderDatasetStatistics(type) {
    const entries = this.store.getEntries(type);
    const distances = entries.map((entry) => Number(entry.distance)).filter(Number.isFinite);
    const speeds = entries.map((entry) => Number(entry.speed)).filter((speed) => Number.isFinite(speed) && speed > 0);
    const heartRates = entries.map((entry) => Number(entry.avgHr)).filter((heartRate) => Number.isFinite(heartRate) && heartRate > 0);
    const totalDistance = distances.reduce((total, distance) => total + distance, 0);
    const averageSpeed = speeds.length ? speeds.reduce((total, speed) => total + speed, 0) / speeds.length : null;

    document.getElementById(`${type}-stat-total`).textContent = String(entries.length);
    document.getElementById(`${type}-stat-distance`).textContent = `${this.formatStatistic(totalDistance, 1)} km`;
    document.getElementById(`${type}-stat-average-speed`).textContent = averageSpeed === null
      ? '—'
      : `${this.formatStatistic(averageSpeed)} km/u`;

    if (type === 'regular') {
      const bestSpeed = speeds.length ? Math.max(...speeds) : null;
      document.getElementById('regular-stat-best-speed').textContent = bestSpeed === null
        ? '—'
        : `${this.formatStatistic(bestSpeed)} km/u`;
      return;
    }

    const averageHeartRate = heartRates.length
      ? heartRates.reduce((total, heartRate) => total + heartRate, 0) / heartRates.length
      : null;
    document.getElementById('speed-stat-average-hr').textContent = averageHeartRate === null
      ? '—'
      : this.formatStatistic(averageHeartRate, 0);
  }

  getPageEntries(type, entries) {
    const pageCount = Math.max(1, Math.ceil(entries.length / this.pageSize));
    // Houd het paginanummer geldig als records zijn verwijderd.
    this.currentPages[type] = Math.min(this.currentPages[type], pageCount - 1);
    const start = this.currentPages[type] * this.pageSize;
    return entries.slice(start, start + this.pageSize);
  }

  renderPagination(type, totalEntries) {
    const pagination = document.getElementById(`${type}-pagination`);
    const pageCount = Math.ceil(totalEntries / this.pageSize);
    this.currentPages[type] = Math.min(this.currentPages[type], Math.max(0, pageCount - 1));

    if (pageCount <= 1) {
      pagination.innerHTML = '';
      return;
    }

    const currentPage = this.currentPages[type];
    pagination.innerHTML = `
      <button class="page-button" type="button" data-page-change="-1" aria-label="Vorige pagina" title="Vorige pagina" ${currentPage === 0 ? 'disabled' : ''}>&lsaquo;</button>
      <span aria-live="polite">Pagina ${currentPage + 1} van ${pageCount} · ${this.pageSize} per pagina</span>
      <button class="page-button" type="button" data-page-change="1" aria-label="Volgende pagina" title="Volgende pagina" ${currentPage === pageCount - 1 ? 'disabled' : ''}>&rsaquo;</button>
    `;

    pagination.querySelectorAll('[data-page-change]').forEach((button) => {
      button.addEventListener('click', () => {
        this.currentPages[type] += Number(button.dataset.pageChange);
        this.render();
      });
    });
  }

  bindActionButtons() {
    document.querySelectorAll('[data-action="edit"]').forEach((button) => {
      button.addEventListener('click', () => {
        const type = button.dataset.type;
        const id = button.dataset.id;
        const entry = this.store.getEntryById(type, id);
        if (entry && this.form) {
          this.form.startEdit(type, entry);
        }
      });
    });

    document.querySelectorAll('[data-action="delete"]').forEach((button) => {
      button.addEventListener('click', () => {
        const type = button.dataset.type;
        const id = button.dataset.id;
        const entry = this.store.getEntryById(type, id);
        const label = entry ? `${entry.route} (${this.formatDate(entry.date)})` : 'deze log';

        if (window.confirm(`Wil je ${label} verwijderen?`)) {
          this.store.deleteEntry(type, id);
          this.render();
        }
      });
    });
  }

  renderRegular() {
    const tbody = document.getElementById('regular-overview-body');
    const entries = this.store.getEntries('regular');
    const pageEntries = this.getPageEntries('regular', entries);
    const firstNumber = this.currentPages.regular * this.pageSize + 1;
    tbody.innerHTML = pageEntries.map((entry, index) => `
      <tr>
        <td>${firstNumber + index}</td>
        <td>${this.formatDate(entry.date)}</td>
        <td>${entry.route}</td>
        <td>${this.formatDistance(entry.distance)}</td>
        <td>${entry.duration}</td>
        <td>${this.formatSpeed(entry.speed)}</td>
        <td>${entry.avgHr}</td>
        <td>${entry.cadence}</td>
        <td>${entry.shoes}</td>
        <td>${entry.clothing || '—'}</td>
        <td>${entry.foodBefore || '—'}</td>
        <td>${entry.foodDuring || '—'}</td>
        <td>${entry.feet || '—'}</td>
        <td>${entry.character || '—'}</td>
        <td>${entry.note || '—'}</td>
        <td>
          <div class="table-action">
            <button class="btn btn-secondary" type="button" data-action="edit" data-type="regular" data-id="${entry.id}">Bewerken</button>
            <button class="btn btn-danger" type="button" data-action="delete" data-type="regular" data-id="${entry.id}">Verwijderen</button>
          </div>
        </td>
      </tr>
    `).join('');
    this.renderPagination('regular', entries.length);
  }

  renderSpeed() {
    const tbody = document.getElementById('speed-overview-body');
    const entries = this.store.getEntries('speed');
    const pageEntries = this.getPageEntries('speed', entries);
    const firstNumber = this.currentPages.speed * this.pageSize + 1;
    tbody.innerHTML = pageEntries.map((entry, index) => `
      <tr>
        <td>${firstNumber + index}</td>
        <td>${this.formatDate(entry.date)}</td>
        <td>${entry.route}</td>
        <td>${this.formatDistance(entry.distance)}</td>
        <td>${entry.duration}</td>
        <td>${this.formatSpeed(entry.speed)}</td>
        <td>${entry.avgHr}</td>
        <td>${entry.cadence}</td>
        <td>${entry.shoes}</td>
        <td>${entry.note || '—'}</td>
        <td>
          <div class="table-action">
            <button class="btn btn-secondary" type="button" data-action="edit" data-type="speed" data-id="${entry.id}">Bewerken</button>
            <button class="btn btn-danger" type="button" data-action="delete" data-type="speed" data-id="${entry.id}">Verwijderen</button>
          </div>
        </td>
      </tr>
    `).join('');
    this.renderPagination('speed', entries.length);
  }

  render() {
    this.renderDatasetStatistics('regular');
    this.renderDatasetStatistics('speed');
    this.renderRegular();
    this.renderSpeed();
    this.bindActionButtons();
  }
}
