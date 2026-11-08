function normalizeDuration(value) {
  if (typeof value !== 'string') {
    return value;
  }

  // Sla zowel 1.45 als 1:45 op als 1:45:00.
  const match = value.trim().match(/^(\d+)[:.]([0-5]\d)(?:[:.]([0-5]\d))?$/);
  if (!match) {
    return value;
  }

  const [, hours, minutes, seconds = '00'] = match;
  return `${Number(hours)}:${minutes}:${seconds}`;
}

function normalizeCadence(value) {
  const cadence = String(value ?? '').trim();
  // Beschrijvende waarden blijven staan; alleen losse getallen krijgen de eenheid.
  return /^\d+$/.test(cadence) ? `${cadence} spm gemiddeld` : value;
}

/** Eén wandelrecord; normaliseert duur en numerieke cadans bij aanmaak. */
export class WalkLogEntry {
  constructor({
    id,
    date,
    route,
    distance = 0,
    duration = '0:00:00',
    speed = 0,
    avgHr = '—',
    maxHr = '—',
    cadence = '—',
    shoes = '—',
    feet = '—',
    character = '—',
    clothing = '—',
    foodBefore = '—',
    foodDuring = '—',
    note = '—',
    type = 'regular',
  }) {
    this.id = id || this.createId();
    this.date = date || '—';
    this.route = route || 'Onbekend';
    this.distance = Number(distance) || 0;
    this.duration = normalizeDuration(duration);
    this.speed = Number(speed) || 0;
    this.avgHr = avgHr;
    this.maxHr = maxHr;
    this.cadence = normalizeCadence(cadence);
    this.shoes = shoes;
    this.feet = feet;
    this.character = character;
    this.clothing = clothing;
    this.foodBefore = foodBefore;
    this.foodDuring = foodDuring;
    this.note = note;
    this.type = type;
  }

  createId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return `entry-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}
