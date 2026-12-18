import { WalkLogEntry } from './WalkLogEntry.js?regular-no-zones-1';

/** Beheert formulierinvoer, validatie, bewerken en snelheidsberekening. */
export class WalkLogForm {
  constructor(store, overview) {
    this.store = store;
    this.overview = overview;
    this.isEditing = false;
    this.currentEditId = null;
    this.currentType = 'regular';
    this.bindTypeSelector();
    this.bindDateInputFormatting();
    this.bindSaveButton();
    this.bindResetButton();
    this.bindCancelButton();
    this.bindSpeedAutoCalculation();
  }

  readField(id) {
    return document.getElementById(id)?.value ?? '';
  }

  setField(id, value) {
    const field = document.getElementById(id);
    if (field) {
      field.value = value;
    }
  }

  formatDateForInput(dateValue) {
    if (!dateValue || dateValue === '—') return '';
    const isoMatch = dateValue.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoMatch) {
      const [, year, month, day] = isoMatch;
      return `${day}/${month}/${year}`;
    }
    const compactMatch = dateValue.match(/^(\d{2})(\d{2})(\d{4})$/);
    if (compactMatch) {
      const [, day, month, year] = compactMatch;
      return `${day}/${month}/${year}`;
    }
    const match = dateValue.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);
    if (match) {
      const [, day, month, year] = match;
      return `${day}/${month}/${year}`;
    }
    return dateValue;
  }

  formatDateInput(field) {
    const oldValue = field.value;
    const oldCursor = field.selectionStart ?? oldValue.length;
    const digitsBeforeCursor = oldValue.slice(0, oldCursor).replace(/\D/g, '').length;
    const digits = oldValue.replace(/\D/g, '').slice(0, 8);

    // Voeg scheidingstekens automatisch toe en houd de cursor bij het juiste cijfer.
    let formatted = digits.slice(0, 2);
    if (digits.length >= 2) formatted += '/';
    if (digits.length > 2) formatted += digits.slice(2, 4);
    if (digits.length >= 4) formatted += '/';
    if (digits.length > 4) formatted += digits.slice(4, 8);

    field.value = formatted;
    const cursor = Math.min(
      formatted.length,
      digitsBeforeCursor + Number(digitsBeforeCursor >= 2) + Number(digitsBeforeCursor >= 4)
    );
    field.setSelectionRange(cursor, cursor);
    field.setCustomValidity('');
  }

  bindDateInputFormatting() {
    ['date', 'speedDate', 'strollDate'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', (event) => {
        this.formatDateInput(event.currentTarget);
      });
    });
  }

  isValidDayFirstDate(value) {
    const match = String(value).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!match) return false;

    const [, day, month, year] = match.map(Number);
    const date = new Date(0);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCFullYear(year, month - 1, day);

    return date.getUTCFullYear() === year
      && date.getUTCMonth() === month - 1
      && date.getUTCDate() === day;
  }

  updateSaveButton() {
    const saveButton = document.getElementById('save-log-btn');
    if (!saveButton) return;
    saveButton.textContent = this.isEditing ? 'Opslaan en bijwerken' : 'Opslaan';
  }

  parseDurationInHours(value) {
    if (!value) return 0;
    if (typeof value === 'number') return value;

    // Accepteer uren:minuten met optionele seconden en ':' of '.' als scheidingsteken.
    const match = String(value).trim().match(/^(\d+)[:.]([0-5]\d)(?:[:.]([0-5]\d))?$/);
    if (!match) return 0;

    const [, hours, minutes, seconds = '0'] = match;
    return Number(hours) + Number(minutes) / 60 + Number(seconds) / 3600;
  }

  calculateSpeed(distanceValue, durationValue) {
    const distance = Number(distanceValue);
    const durationHours = this.parseDurationInHours(durationValue);
    if (!distance || !durationHours) return '';
    return (distance / durationHours).toFixed(2);
  }

  updateSpeedFields(type) {
    const distanceId = type === 'speed' ? 'speedDistance' : 'distance';
    const durationId = type === 'speed' ? 'speedDuration' : 'duration';
    const speedId = type === 'speed' ? 'speedKmh' : 'speed';

    const distance = this.readField(distanceId);
    const duration = this.readField(durationId);
    const calculatedSpeed = this.calculateSpeed(distance, duration);

    this.setField(speedId, calculatedSpeed);
  }

  clearFormFields() {
    const fieldIds = [
      'date', 'route', 'distance', 'duration', 'speed', 'avgHr', 'maxHr', 'cadence',
      'clothing', 'foodBefore', 'foodDuring', 'shoes', 'feet', 'character', 'notes', 'speedDate', 'speedRoute', 'speedDistance',
      'speedDuration', 'speedKmh', 'speedHr', 'speedCadence', 'strollDate', 'strollRoute', 'strollDistance', 'strollDuration',
      'speedShoes', 'speedNote', 'type', 'speedType'
    ];

    fieldIds.forEach((id) => {
      const field = document.getElementById(id);
      if (!field) return;
      if (field.tagName === 'SELECT') {
        field.selectedIndex = 0;
        field.value = '';
        return;
      }
      field.value = '';
      field.setAttribute('value', '');
    });
  }

  resetForm(type = '') {
    this.isEditing = false;
    this.currentEditId = null;
    this.currentType = type;
    this.clearFormFields();
    this.setField('type', type);
    this.showForm(type);
    const cancelButton = document.getElementById('cancel-edit-btn');
    if (cancelButton) {
      cancelButton.style.display = 'none';
    }
    this.updateSaveButton();
  }

  setActiveType(type) {
    if (type !== 'regular' && type !== 'speed' && type !== 'stroll') return;
    this.currentType = type;
    this.setField('type', type);
    this.showForm(type);
    this.showOverview(type);
    document.querySelectorAll('[data-walk-type]').forEach((button) => {
      button.classList.toggle('active', button.dataset.walkType === type);
    });
  }

  showForm(type) {
    document.getElementById('regular-form')?.classList.toggle('active', type === 'regular');
    document.getElementById('speed-form')?.classList.toggle('active', type === 'speed');
    document.getElementById('stroll-form')?.classList.toggle('active', type === 'stroll');
  }

  showOverview(type) {
    if (type !== 'regular' && type !== 'speed' && type !== 'stroll') return;
    const overviewTab = document.querySelector(`[data-tabs="overview"] button[data-tab="${type}-overview"]`);
    overviewTab?.click();
  }

  focusEditForm(type) {
    document.getElementById('entry-form-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const dateId = type === 'speed' ? 'speedDate' : type === 'stroll' ? 'strollDate' : 'date';
    document.getElementById(dateId)?.focus({ preventScroll: true });
  }

  bindTypeSelector() {
    document.getElementById('type')?.addEventListener('change', (event) => {
      this.currentType = event.currentTarget.value;
      this.showForm(this.currentType);
      this.showOverview(this.currentType);
    });
  }

  startEdit(type, entry) {
    this.isEditing = true;
    this.currentType = type;
    this.currentEditId = entry.id;

    const saveButton = document.getElementById('save-log-btn');
    const cancelButton = document.getElementById('cancel-edit-btn');
    if (saveButton) saveButton.textContent = 'Bijwerken';
    if (cancelButton) cancelButton.style.display = 'inline-flex';
    this.setActiveType(type);

    if (type === 'speed') {
      this.setField('speedDate', this.formatDateForInput(entry.date));
      this.setField('speedRoute', entry.route || '');
      this.setField('speedDistance', entry.distance || '');
      this.setField('speedDuration', entry.duration || '');
      this.setField('speedKmh', entry.speed || '');
      this.setField('speedHr', entry.avgHr || '');
      this.setField('speedCadence', entry.cadence || '');
      this.setField('speedShoes', entry.shoes || '');
      this.setField('speedNote', entry.note || '');
      this.focusEditForm(type);
      return;
    }

    if (type === 'stroll') {
      this.setField('strollDate', this.formatDateForInput(entry.date));
      this.setField('strollRoute', entry.route || '');
      this.setField('strollDistance', entry.distance || '');
      this.setField('strollDuration', entry.duration || '');
      this.focusEditForm(type);
      return;
    }

    this.setField('date', this.formatDateForInput(entry.date));
    this.setField('route', entry.route || '');
    this.setField('distance', entry.distance || '');
    this.setField('duration', entry.duration || '');
    this.setField('speed', entry.speed || '');
    this.setField('avgHr', entry.avgHr || '');
    this.setField('maxHr', entry.maxHr || '');
    this.setField('cadence', entry.cadence || '');
    this.setField('clothing', entry.clothing || '');
    this.setField('foodBefore', entry.foodBefore || '');
    this.setField('foodDuring', entry.foodDuring || '');
    this.setField('shoes', entry.shoes || '');
    this.setField('feet', entry.feet || '');
    this.setField('character', entry.character || '');
    this.setField('notes', entry.note || '');
    this.focusEditForm(type);
  }

  collectRegularEntry() {
    return new WalkLogEntry({
      id: this.currentEditId || undefined,
      date: this.readField('date'),
      route: this.readField('route'),
      distance: this.readField('distance'),
      duration: this.readField('duration'),
      speed: this.readField('speed'),
      avgHr: this.readField('avgHr'),
      maxHr: this.readField('maxHr'),
      cadence: this.readField('cadence'),
      clothing: this.readField('clothing'),
      foodBefore: this.readField('foodBefore'),
      foodDuring: this.readField('foodDuring'),
      shoes: this.readField('shoes'),
      feet: this.readField('feet'),
      character: this.readField('character'),
      note: this.readField('notes'),
      type: 'regular',
    });
  }

  collectSpeedEntry() {
    return new WalkLogEntry({
      id: this.currentEditId || undefined,
      date: this.readField('speedDate'),
      route: this.readField('speedRoute'),
      distance: this.readField('speedDistance'),
      duration: this.readField('speedDuration'),
      speed: this.readField('speedKmh'),
      avgHr: this.readField('speedHr'),
      maxHr: '—',
      cadence: this.readField('speedCadence'),
      shoes: this.readField('speedShoes'),
      note: this.readField('speedNote'),
      type: 'speed',
    });
  }

  collectStrollEntry() {
    return new WalkLogEntry({
      id: this.currentEditId || undefined,
      date: this.readField('strollDate'),
      route: this.readField('strollRoute'),
      distance: this.readField('strollDistance'),
      duration: this.readField('strollDuration'),
      speed: 0,
      type: 'stroll',
    });
  }

  bindSpeedAutoCalculation() {
    const regularDistance = document.getElementById('distance');
    const regularDuration = document.getElementById('duration');
    const speedDistance = document.getElementById('speedDistance');
    const speedDuration = document.getElementById('speedDuration');

    [regularDistance, regularDuration].forEach((field) => {
      field?.addEventListener('input', () => {
        field.setCustomValidity('');
        this.updateSpeedFields('regular');
      });
    });

    [speedDistance, speedDuration].forEach((field) => {
      field?.addEventListener('input', () => {
        field.setCustomValidity('');
        this.updateSpeedFields('speed');
      });
    });
  }

  validateRequiredFields(type) {
    const fieldIds = type === 'speed'
      ? ['speedDate', 'speedRoute', 'speedDistance', 'speedDuration']
      : ['date', 'route', 'distance', 'duration'];
    const dateId = type === 'speed' ? 'speedDate' : 'date';
    const dateField = document.getElementById(dateId);
    dateField.setCustomValidity(
      !dateField.value || this.isValidDayFirstDate(dateField.value)
        ? ''
        : 'Vul de datum in als DD/MM/JJJJ, bijvoorbeeld 08/11/2026.'
    );

    for (const id of fieldIds) {
      const field = document.getElementById(id);
      if (!field?.reportValidity()) {
        return false;
      }
    }

    this.updateSpeedFields(type);
    const speedId = type === 'speed' ? 'speedKmh' : 'speed';
    if (!this.readField(speedId)) {
      const durationId = type === 'speed' ? 'speedDuration' : 'duration';
      const durationField = document.getElementById(durationId);
      durationField.setCustomValidity('Vul de duur in als uren:minuten met : of ., eventueel met seconden (bijvoorbeeld 3:04, 3.04 of 3:04:04).');
      durationField.reportValidity();
      return false;
    }

    return true;
  }

  bindSaveButton() {
    document.getElementById('save-log-btn')?.addEventListener('click', () => {
      const type = this.readField('type');
      if (type !== 'regular' && type !== 'speed' && type !== 'stroll') {
        return;
      }
      if (type === 'stroll') {
        const strollDate = document.getElementById('strollDate');
        const strollRoute = document.getElementById('strollRoute');
        const strollDistance = document.getElementById('strollDistance');
        const strollDuration = document.getElementById('strollDuration');
        if (!strollDate?.reportValidity() || !strollRoute?.reportValidity()
          || !strollDistance?.reportValidity() || !strollDuration?.reportValidity()) {
          return;
        }
      } else if (!this.validateRequiredFields(type)) {
        return;
      }
      const entry = type === 'speed'
        ? this.collectSpeedEntry()
        : type === 'stroll'
          ? this.collectStrollEntry()
          : this.collectRegularEntry();

      if (!entry.route || entry.route === 'Onbekend') {
        return;
      }

      if (this.isEditing && this.currentEditId) {
        this.store.updateEntry(type, this.currentEditId, entry);
      } else {
        this.store.addEntry(type, entry);
      }

      this.overview.currentPages[type] = 0;
      this.overview.render();
      this.resetForm(type);
      this.showOverview(type);
    });
  }

  bindCancelButton() {
    document.getElementById('cancel-edit-btn')?.addEventListener('click', () => {
      this.resetForm(this.currentType);
    });
  }

  bindResetButton() {
    document.getElementById('reset-form-btn')?.addEventListener('click', () => {
      this.resetForm(this.currentType);
    });
  }
}
