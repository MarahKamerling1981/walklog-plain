/** Toont de overzichtstabellen, paginering en acties per record. */
export class WalkLogOverview {
  constructor(store) {
    this.store = store;
    this.form = null;
    this.pageSize = 5;
    this.currentPages = { regular: 0, speed: 0, stroll: 0 };
    this.filters = {
      search: '',
      dateFrom: '',
      dateTo: '',
      minimumDistance: '',
    };
    this.bindFilterControls();
    this.bindMobileNavigation();
    this.bindExportButtons();
    this.bindDashboard();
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

    const compactMatch = dateString.match(/^(\d{2})(\d{2})(\d{4})$/);
    if (compactMatch) {
      const [, day, month, year] = compactMatch;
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

  escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  parseEntryDate(dateValue) {
    const value = String(dateValue || '').trim();
    let match = value.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);
    if (!match) {
      match = value.match(/^(\d{2})(\d{2})(\d{4})$/);
      if (match) {
        return new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1])).getTime();
      }
    }
    if (match) {
      return new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1])).getTime();
    }
    match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])).getTime();
    }
    return NaN;
  }

  getEntryYear(entry) {
    const timestamp = this.parseEntryDate(entry.date);
    return Number.isFinite(timestamp) ? new Date(timestamp).getFullYear() : null;
  }

  bindDashboard() {
    const yearSelect = document.getElementById('dashboard-year');
    yearSelect?.addEventListener('change', () => this.renderDashboard());
  }

  renderDashboard() {
    const allEntries = [
      ...this.store.getEntries('regular').map((entry) => ({ ...entry, dashboardType: 'regular' })),
      ...this.store.getEntries('speed').map((entry) => ({ ...entry, dashboardType: 'speed' })),
      ...this.store.getEntries('stroll').map((entry) => ({ ...entry, dashboardType: 'stroll', speed: 0 })),
    ];
    const years = [...new Set(allEntries
      .map((entry) => this.getEntryYear(entry))
      .filter((year) => Number.isFinite(year)))]
      .sort((a, b) => b - a);

    const yearSelect = document.getElementById('dashboard-year');
    if (yearSelect) {
      const selectedYear = yearSelect.value ? Number(yearSelect.value) : (years[0] || new Date().getFullYear());
      yearSelect.innerHTML = years.map((year) => (
        `<option value="${year}" ${year === selectedYear ? 'selected' : ''}>${year}</option>`
      )).join('');
      yearSelect.value = String(selectedYear);
    }

    const selectedYear = yearSelect?.value ? Number(yearSelect.value) : (years[0] || new Date().getFullYear());
    const entries = allEntries.filter((entry) => this.getEntryYear(entry) === selectedYear);

    const totalDistance = entries.reduce((total, entry) => total + (Number(entry.distance) || 0), 0);
    const speeds = entries
      .map((entry) => Number(entry.speed))
      .filter((speed) => Number.isFinite(speed) && speed > 0);
    const averageSpeed = speeds.length
      ? speeds.reduce((total, speed) => total + speed, 0) / speeds.length
      : null;

    document.getElementById('dashboard-year-distance').textContent =
      `${this.formatStatistic(totalDistance, 1)} km`;
    document.getElementById('dashboard-year-count').textContent =
      `${entries.length} wandeling${entries.length === 1 ? '' : 'en'}`;
    document.getElementById('dashboard-average-speed').textContent =
      averageSpeed === null ? '—' : `${this.formatStatistic(averageSpeed)} km/u`;

    const longest = entries.filter((entry) => entry.dashboardType !== 'stroll').reduce((best, entry) => (
      !best || Number(entry.distance) > Number(best.distance) ? entry : best
    ), null);
    document.getElementById('dashboard-longest-distance').textContent =
      longest ? this.formatDistance(longest.distance) : '—';
    document.getElementById('dashboard-longest-route').textContent =
      longest ? longest.route : '—';

    const monthNames = ['Jan', 'Feb', 'Mrt', 'Apr', 'Mei', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthDistances = Array(12).fill(0);
    const monthSpeeds = Array(12).fill(null).map(() => []);

    entries.forEach((entry) => {
      const timestamp = this.parseEntryDate(entry.date);
      if (!Number.isFinite(timestamp)) return;
      const month = new Date(timestamp).getMonth();
      monthDistances[month] += Number(entry.distance) || 0;
      const speed = Number(entry.speed);
      if (Number.isFinite(speed) && speed > 0) monthSpeeds[month].push(speed);
    });

    const bestMonthIndex = monthDistances.reduce(
      (best, distance, index, distances) => distance > distances[best] ? index : best,
      0
    );
    document.getElementById('dashboard-best-month').textContent =
      monthDistances[bestMonthIndex] > 0 ? monthNames[bestMonthIndex] : '—';
    document.getElementById('dashboard-best-month-distance').textContent =
      monthDistances[bestMonthIndex] > 0
        ? `${this.formatStatistic(monthDistances[bestMonthIndex], 1)} km`
        : 'Nog geen data';

    const maxDistance = Math.max(...monthDistances, 1);
    document.getElementById('dashboard-month-chart').innerHTML = monthDistances.map((distance, index) => `
      <div class="month-bar" title="${monthNames[index]}: ${this.formatStatistic(distance, 1)} km">
        <strong>${distance > 0 ? this.formatStatistic(distance, 1) : ''}</strong>
        <div class="month-bar-fill" style="height:${Math.max(2, distance / maxDistance * 145)}px"></div>
        <small>${monthNames[index]}</small>
      </div>
    `).join('');

    const monthAverages = monthSpeeds.map((values) => values.length
      ? values.reduce((total, value) => total + value, 0) / values.length
      : null);
    const maxSpeed = Math.max(...monthAverages.filter((value) => value !== null), 1);
    document.getElementById('dashboard-speed-trend').innerHTML = monthAverages.map((speed, index) => `
      <div class="speed-trend-row">
        <span>${monthNames[index]}</span>
        <div class="speed-trend-track">
          <div class="speed-trend-fill" style="width:${speed === null ? 0 : Math.max(3, speed / maxSpeed * 100)}%"></div>
        </div>
        <strong>${speed === null ? '—' : `${this.formatStatistic(speed)} km/u`}</strong>
      </div>
    `).join('');
  }

  formatDateFilterInput(field) {
    const digits = field.value.replace(/\D/g, '').slice(0, 8);
    let formatted = digits.slice(0, 2);
    if (digits.length >= 2) formatted += '/';
    if (digits.length > 2) formatted += digits.slice(2, 4);
    if (digits.length >= 4) formatted += '/';
    if (digits.length > 4) formatted += digits.slice(4, 8);
    field.value = formatted;
  }

  calculateStrollSpeed(entry) {
    const distance = Number(entry.distance);
    const durationSeconds = this.parseDurationInSeconds(entry.duration);
    if (!durationSeconds || !distance) return null;
    return distance / (durationSeconds / 3600);
  }

  parseDurationInSeconds(value) {
    const match = String(value || '').trim().match(/^(\d+)[:.]([0-5]\d)(?:[:.]([0-5]\d))?$/);
    if (!match) return null;

    const [, hours, minutes, seconds = '0'] = match;
    return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
  }

  formatDuration(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  parseFilterDate(value) {
    const match = String(value || '').trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!match) return null;

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    const date = new Date(year, month - 1, day);

    if (date.getFullYear() !== year
      || date.getMonth() !== month - 1
      || date.getDate() !== day) {
      return null;
    }
    return date.getTime();
  }

  getFilteredEntries(type) {
    const search = this.filters.search.trim().toLocaleLowerCase('nl');
    const minimumDistance = Number(this.filters.minimumDistance);
    const dateFrom = this.parseFilterDate(this.filters.dateFrom);
    const dateTo = this.parseFilterDate(this.filters.dateTo);

    return this.store.getEntries(type).filter((entry) => {
      if (search) {
        const searchableText = Object.values(entry)
          .filter((value) => value !== null && value !== undefined)
          .join(' ')
          .toLocaleLowerCase('nl');
        if (!searchableText.includes(search)) return false;
      }

      if (minimumDistance > 0 && Number(entry.distance) < minimumDistance) return false;

      const entryDate = this.parseEntryDate(entry.date);
      if (dateFrom !== null && (!Number.isFinite(entryDate) || entryDate < dateFrom)) return false;
      if (dateTo !== null && (!Number.isFinite(entryDate) || entryDate > dateTo)) return false;

      return true;
    });
  }

  bindFilterControls() {
    const searchField = document.getElementById('walk-search');
    const dateFromField = document.getElementById('date-from');
    const dateToField = document.getElementById('date-to');
    const minimumDistanceField = document.getElementById('minimum-distance');
    const resetButton = document.getElementById('reset-filters');

    const applyFilter = () => {
      this.filters.search = searchField?.value || '';
      this.filters.dateFrom = dateFromField?.value || '';
      this.filters.dateTo = dateToField?.value || '';
      this.filters.minimumDistance = minimumDistanceField?.value || '';
      this.currentPages.regular = 0;
      this.currentPages.speed = 0;
      this.currentPages.stroll = 0;
      this.render();
    };

    const resetFilters = () => {
      if (searchField) searchField.value = '';
      if (dateFromField) dateFromField.value = '';
      if (dateToField) dateToField.value = '';
      if (minimumDistanceField) minimumDistanceField.value = '';
      applyFilter();
    };

    searchField?.addEventListener('input', applyFilter);
    minimumDistanceField?.addEventListener('input', applyFilter);

    resetButton?.addEventListener('click', resetFilters);

    dateFromField?.addEventListener('input', () => {
      this.formatDateFilterInput(dateFromField);
      applyFilter();
    });
    dateToField?.addEventListener('input', () => {
      this.formatDateFilterInput(dateToField);
      applyFilter();
    });

    document.querySelectorAll('[data-tabs="overview"] button').forEach((button) => {
      button.addEventListener('click', resetFilters);
    });
  }

  bindMobileNavigation() {
    document.querySelectorAll('[data-mobile-target]').forEach((button) => {
      button.addEventListener('click', () => {
        const target = document.getElementById(button.dataset.mobileTarget);
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    document.querySelector('[data-mobile-filter]')?.addEventListener('click', () => {
      const filterBar = document.querySelector('.filter-bar');
      filterBar?.classList.toggle('mobile-expanded');
      if (filterBar?.classList.contains('mobile-expanded')) {
        document.getElementById('overview-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  toIsoDate(dateValue) {
    const value = String(dateValue || '').trim();
    const compactMatch = value.match(/^(\d{2})(\d{2})(\d{4})$/);
    if (compactMatch) {
      return `${compactMatch[3]}-${compactMatch[2]}-${compactMatch[1]}`;
    }
    const match = value.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);
    if (!match) {
      const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      return isoMatch ? `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}` : '';
    }
    return `${match[3]}-${match[2]}-${match[1]}`;
  }

  escapeCsv(value) {
    const text = String(value ?? '');
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  bindExportButtons() {
    document.getElementById('export-csv-btn')?.addEventListener('click', () => {
      const headers = [
        'Type', 'Datum', 'Route', 'Afstand_km', 'Duur', 'Snelheid_kmh',
        'Gemiddelde_HR', 'Maximale_HR', 'Cadans', 'Schoenen', 'Kleding',
        'Voeding_vooraf', 'Voeding_tijdens', 'Voeten_kuiten', 'Karakter', 'Opmerking',
      ];
      const rows = ['regular', 'speed', 'stroll'].flatMap((type) => (
        this.store.getEntries(type).map((entry) => [
          type === 'speed' ? 'Speedwalk' : type === 'stroll' ? 'Ommetje' : 'Regulier',
          this.toIsoDate(entry.date),
          entry.route,
          entry.distance,
          entry.duration,
          entry.speed,
          entry.avgHr,
          entry.maxHr,
          entry.cadence,
          entry.shoes,
          entry.clothing,
          entry.foodBefore,
          entry.foodDuring,
          entry.feet,
          entry.character,
          entry.note,
        ])
      ));

      const csv = '\uFEFF' + [
        headers.map(this.escapeCsv).join(','),
        ...rows.map((row) => row.map(this.escapeCsv).join(',')),
      ].join('\r\n');
      const date = new Date().toISOString().slice(0, 10);
      this.downloadFile(`wandel-log-${date}.csv`, csv, 'text/csv;charset=utf-8');
    });

  }

  renderDatasetStatistics(type) {
    const entries = this.getFilteredEntries(type);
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
    const entries = this.getFilteredEntries('regular');
    const pageEntries = this.getPageEntries('regular', entries);
    const firstNumber = this.currentPages.regular * this.pageSize + 1;
    tbody.innerHTML = pageEntries.map((entry, index) => `
      <tr>
        <td>${firstNumber + index}</td>
        <td>${this.formatDate(entry.date)}</td>
        <td>${this.escapeHtml(entry.route)}</td>
        <td>${this.formatDistance(entry.distance)}</td>
        <td>${this.escapeHtml(entry.duration)}</td>
        <td>${this.formatSpeed(entry.speed)}</td>
        <td>${this.escapeHtml(entry.avgHr)}</td>
        <td>${this.escapeHtml(entry.cadence)}</td>
        <td>${this.escapeHtml(entry.shoes)}</td>
        <td>${this.escapeHtml(entry.clothing || '—')}</td>
        <td>${this.escapeHtml(entry.foodBefore || '—')}</td>
        <td>${this.escapeHtml(entry.foodDuring || '—')}</td>
        <td>${this.escapeHtml(entry.feet || '—')}</td>
        <td>${this.escapeHtml(entry.character || '—')}</td>
        <td>${this.escapeHtml(entry.note || '—')}</td>
        <td>
          <div class="table-action">
            <button class="btn btn-secondary" type="button" data-action="edit" data-type="regular" data-id="${this.escapeHtml(entry.id)}">Bewerken</button>
            <button class="btn btn-danger" type="button" data-action="delete" data-type="regular" data-id="${this.escapeHtml(entry.id)}">Verwijderen</button>
          </div>
        </td>
      </tr>
    `).join('');
    const mobileList = document.getElementById('regular-mobile-list');
    if (mobileList) {
      mobileList.innerHTML = pageEntries.map((entry) => `
        <article class="mobile-entry-card">
          <div class="mobile-entry-card-head">
            <div class="mobile-entry-route">${this.escapeHtml(entry.route)}</div>
            <div class="mobile-entry-date">${this.formatDate(entry.date)}</div>
          </div>
          <div class="mobile-entry-metrics">
            <div class="mobile-entry-metric"><small>Afstand</small><strong>${this.formatDistance(entry.distance)}</strong></div>
            <div class="mobile-entry-metric"><small>Duur</small><strong>${this.escapeHtml(entry.duration)}</strong></div>
            <div class="mobile-entry-metric"><small>Snelheid</small><strong>${this.formatStatistic(entry.speed)} km/u</strong></div>
          </div>
          <div class="mobile-entry-detail">
            <small>Schoenen</small>
            ${this.escapeHtml(entry.shoes || '—')}
            ${entry.feet ? `<div><small>Voeten / kuiten</small>${this.escapeHtml(entry.feet)}</div>` : ''}
          </div>
          <div class="table-action">
            <button class="btn btn-secondary" type="button" data-action="edit" data-type="regular" data-id="${this.escapeHtml(entry.id)}">Bewerken</button>
            <button class="btn btn-danger" type="button" data-action="delete" data-type="regular" data-id="${this.escapeHtml(entry.id)}">Verwijderen</button>
          </div>
        </article>
      `).join('');
    }
    this.renderPagination('regular', entries.length);
  }

  renderSpeed() {
    const tbody = document.getElementById('speed-overview-body');
    const entries = this.getFilteredEntries('speed');
    const pageEntries = this.getPageEntries('speed', entries);
    const firstNumber = this.currentPages.speed * this.pageSize + 1;
    tbody.innerHTML = pageEntries.map((entry, index) => `
      <tr>
        <td>${firstNumber + index}</td>
        <td>${this.formatDate(entry.date)}</td>
        <td>${this.escapeHtml(entry.route)}</td>
        <td>${this.formatDistance(entry.distance)}</td>
        <td>${this.escapeHtml(entry.duration)}</td>
        <td>${this.formatSpeed(entry.speed)}</td>
        <td>${this.escapeHtml(entry.avgHr)}</td>
        <td>${this.escapeHtml(entry.cadence)}</td>
        <td>${this.escapeHtml(entry.shoes)}</td>
        <td>${this.escapeHtml(entry.note || '—')}</td>
        <td>
          <div class="table-action">
            <button class="btn btn-secondary" type="button" data-action="edit" data-type="speed" data-id="${this.escapeHtml(entry.id)}">Bewerken</button>
            <button class="btn btn-danger" type="button" data-action="delete" data-type="speed" data-id="${this.escapeHtml(entry.id)}">Verwijderen</button>
          </div>
        </td>
      </tr>
    `).join('');
    const mobileList = document.getElementById('speed-mobile-list');
    if (mobileList) {
      mobileList.innerHTML = pageEntries.map((entry) => `
        <article class="mobile-entry-card">
          <div class="mobile-entry-card-head">
            <div class="mobile-entry-route">${this.escapeHtml(entry.route)}</div>
            <div class="mobile-entry-date">${this.formatDate(entry.date)}</div>
          </div>
          <div class="mobile-entry-metrics">
            <div class="mobile-entry-metric"><small>Afstand</small><strong>${this.formatDistance(entry.distance)}</strong></div>
            <div class="mobile-entry-metric"><small>Duur</small><strong>${this.escapeHtml(entry.duration)}</strong></div>
            <div class="mobile-entry-metric"><small>Snelheid</small><strong>${this.formatStatistic(entry.speed)} km/u</strong></div>
          </div>
          <div class="mobile-entry-detail">
            <small>Schoenen</small>
            ${this.escapeHtml(entry.shoes || '—')}
            ${entry.avgHr ? `<div><small>Gem. hartslag</small>${this.escapeHtml(entry.avgHr)} bpm</div>` : ''}
          </div>
          <div class="table-action">
            <button class="btn btn-secondary" type="button" data-action="edit" data-type="speed" data-id="${this.escapeHtml(entry.id)}">Bewerken</button>
            <button class="btn btn-danger" type="button" data-action="delete" data-type="speed" data-id="${this.escapeHtml(entry.id)}">Verwijderen</button>
          </div>
        </article>
      `).join('');
    }
    this.renderPagination('speed', entries.length);
  }

  renderStroll() {
    const tbody = document.getElementById('stroll-overview-body');
    const entries = this.getFilteredEntries('stroll');
    const pageEntries = this.getPageEntries('stroll', entries);
    const firstNumber = this.currentPages.stroll * this.pageSize + 1;
    const totalDistance = entries.reduce((total, entry) => total + (Number(entry.distance) || 0), 0);
    const durations = entries
      .map((entry) => this.parseDurationInSeconds(entry.duration))
      .filter((duration) => duration !== null);
    const totalDuration = durations.reduce((total, duration) => total + duration, 0);

    document.getElementById('stroll-stat-total').textContent = String(entries.length);
    document.getElementById('stroll-stat-distance').textContent = `${this.formatStatistic(totalDistance, 1)} km`;
    document.getElementById('stroll-stat-duration').textContent = durations.length
      ? this.formatDuration(totalDuration)
      : '—';
    document.getElementById('stroll-stat-last').textContent = entries[0]?.route || '—';

    tbody.innerHTML = pageEntries.map((entry, index) => `
      <tr>
        <td>${firstNumber + index}</td>
        <td>${this.formatDistance(entry.distance)}</td>
        <td>${this.escapeHtml(entry.duration)}</td>
        <td>${this.formatDate(entry.date)}</td>
        <td>${this.escapeHtml(entry.route)}</td>
        <td>${(() => {
          const speed = this.calculateStrollSpeed(entry);
          return speed === null ? '—' : `${this.formatStatistic(speed)} km/u`;
        })()}</td>
        <td>
          <div class="table-action">
            <button class="btn btn-secondary" type="button" data-action="edit" data-type="stroll" data-id="${this.escapeHtml(entry.id)}">Bewerken</button>
            <button class="btn btn-danger" type="button" data-action="delete" data-type="stroll" data-id="${this.escapeHtml(entry.id)}">Verwijderen</button>
          </div>
        </td>
      </tr>
    `).join('');

    const mobileList = document.getElementById('stroll-mobile-list');
    if (mobileList) {
      mobileList.innerHTML = pageEntries.map((entry) => `
        <article class="mobile-entry-card">
          <div class="mobile-entry-card-head">
            <div class="mobile-entry-route">${this.escapeHtml(entry.route)}</div>
            <div class="mobile-entry-date">${this.formatDate(entry.date)}</div>
          </div>
          <div class="mobile-entry-metrics">
            <div class="mobile-entry-metric"><small>Afstand</small><strong>${this.formatDistance(entry.distance)}</strong></div>
            <div class="mobile-entry-metric"><small>Tijd</small><strong>${this.escapeHtml(entry.duration)}</strong></div>
            <div class="mobile-entry-metric"><small>Snelheid</small><strong>${(() => {
              const speed = this.calculateStrollSpeed(entry);
              return speed === null ? '—' : `${this.formatStatistic(speed)} km/u`;
            })()}</strong></div>
          </div>
          <div class="table-action">
            <button class="btn btn-secondary" type="button" data-action="edit" data-type="stroll" data-id="${this.escapeHtml(entry.id)}">Bewerken</button>
            <button class="btn btn-danger" type="button" data-action="delete" data-type="stroll" data-id="${this.escapeHtml(entry.id)}">Verwijderen</button>
          </div>
        </article>
      `).join('');
    }
    this.renderPagination('stroll', entries.length);
  }

  render() {
    this.renderDatasetStatistics('regular');
    this.renderDatasetStatistics('speed');
    this.renderRegular();
    this.renderSpeed();
    this.renderStroll();
    this.renderDashboard();
    const regularCount = this.getFilteredEntries('regular').length;
    const speedCount = this.getFilteredEntries('speed').length;
    const strollCount = this.getFilteredEntries('stroll').length;
    const resultCount = document.getElementById('filter-result-count');
    if (resultCount) {
      resultCount.textContent = `${regularCount} reguliere wandelingen, ${speedCount} speedwalks en ${strollCount} ommetjes gevonden`;
    }
    this.bindActionButtons();
  }
}
