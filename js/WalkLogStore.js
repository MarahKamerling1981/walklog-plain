import { WalkLogEntry } from './WalkLogEntry.js?regular-no-zones-1';

/** Beheert beide datasets, browseropslag, sortering en recordwijzigingen. */
export class WalkLogStore {
  constructor() {
    this.regular = [];
    this.speed = [];
    this.stroll = [];

    // Gebruik opgeslagen records alleen wanneer de structuur en versie actueel zijn.
    const savedData = this.loadFromStorage();
    const hasLegacyStructure = !savedData || !Array.isArray(savedData.regular) || !Array.isArray(savedData.speed);
    const currentVersion = 'master-2026-11';
    const hasCurrentVersion = savedData && savedData.version === currentVersion;
    const hasCurrentFields = savedData && Array.isArray(savedData.regular) && savedData.regular.some((entry) => Object.prototype.hasOwnProperty.call(entry, 'foodBefore') || Object.prototype.hasOwnProperty.call(entry, 'foodDuring'));

    if (savedData && Array.isArray(savedData.regular) && Array.isArray(savedData.speed) && !hasLegacyStructure && hasCurrentVersion && hasCurrentFields) {
      this.regular = savedData.regular.map((entry) => this.normalizeEntry(entry, 'regular'));
      this.speed = savedData.speed.map((entry) => this.normalizeEntry(entry, 'speed'));
      this.stroll = (savedData.stroll || []).map((entry) => this.normalizeEntry(entry, 'stroll'));
      this.persist();
      return;
    }

    this.seedDefaultData();
    this.persist();
  }

  normalizeEntry(entry, type) {
    return new WalkLogEntry({
      ...entry,
      type,
      clothing: entry.clothing ?? entry.kleding ?? '—',
      foodBefore: entry.foodBefore ?? entry['voeding vooraf'] ?? '—',
      foodDuring: entry.foodDuring ?? entry['voeding tijdens'] ?? '—',
      note: entry.note ?? entry.notes ?? '—',
    });
  }

  // Pas deze lijst aan voor de startrecords van een nieuwe installatie.
  // Bestaande browserdata wordt geladen en niet door deze standaardlijst vervangen.
  seedDefaultData() {
    this.regular = [
      new WalkLogEntry({
        id: 'regular-1',
        date: '17-04-2026',
        route: 'Vathorst',
        distance: 16.74,
        duration: '2:55:47',
        speed: 5.71,
        avgHr: 126,
        maxHr: 137,
        cadence: 137,
        clothing: '3-lagensysteem',
        foodBefore: '2 volkoren bolletjes Nutella + 0,5 L water',
        foodDuring: '0,5 L elektrolyten, cola zero, mueslireep, Chimpanzee koffiereep',
        shoes: 'Mammut',
        feet: 'Oké; lichte spanning',
        character: 'Stabiel, “ik weet dat ik dit kan”',
        note: 'Geen',
        type: 'regular',
      }),
      new WalkLogEntry({
        id: 'regular-2',
        date: '26-04-2026',
        route: 'Terschuur / Zwartebroek',
        distance: 20.88,
        duration: '3:42:10',
        speed: 5.64,
        avgHr: 137,
        maxHr: 148,
        cadence: 'Muziek ±125 bpm',
        clothing: 'Synthetisch shirt',
        foodBefore: '2 bolletjes Nutella, dubbele espresso, klein glas water',
        foodDuring: 'Proteïnebar, Powerade, water uit camelbag',
        shoes: 'Meindl',
        feet: 'Druk rechtervoetzool, geen blaar; geen beknelde tenen; gespannen → na pauze goed',
        character: 'Grote blij',
        note: 'Geen; 27.242 stappen',
        type: 'regular',
      }),
      new WalkLogEntry({
        id: 'regular-3',
        date: '16-05-2026',
        route: 'Pieterpad Sittard – Strabeek – Valkenburg',
        distance: 25.65,
        duration: '4:39:48',
        speed: 5.5,
        avgHr: 149,
        maxHr: 161,
        cadence: 130,
        clothing: 'Shirt, midlayer, soms softshell',
        foodBefore: '2 bolletjes paté',
        foodDuring: '2 hiPRO-repen, 0,5 L elektrolyten, salade krokante kip, jus d’orange, water uit camelbag',
        shoes: 'Meindl',
        feet: 'Geen klachten, veel minder vermoeid; geen spanning',
        character: 'Ontspannen, meer dan prima',
        note: 'Rustiger vanwege rug wandelmaatje',
        type: 'regular',
      }),
      new WalkLogEntry({
        id: 'regular-5',
        date: '25-05-2026',
        route: 'Hoogland-West / Amersfoort-West',
        distance: 22.84,
        duration: '4:05:00',
        speed: 5.59,
        avgHr: 146,
        maxHr: 166,
        cadence: '130 spm gemiddeld',
        clothing: 'Korte wandelbroek + NF-shirt',
        foodBefore: '2 ham-kaascroissants',
        foodDuring: '2 energierepen + water uit camelbag',
        shoes: 'Bellavista',
        feet: 'Voorvoet gevoelig/warm; laatste km voelbaar',
        character: 'Afgeleid door voeten, overall heel goed',
        note: 'Daarna 9 holes golf: 5,23 km in 2:05',
        type: 'regular',
      }),
      new WalkLogEntry({
        id: 'regular-6',
        date: '13-06-2026',
        route: 'Spieren voor Spieren – Woudenberg / Scherpenzeel',
        distance: 26.09,
        duration: '4:44:55',
        speed: 5.49,
        avgHr: 128,
        maxHr: 161,
        cadence: '130 spm gemiddeld',
        clothing: 'Korte broek, NF-shirt, midlayer',
        foodBefore: '2 bolletjes chocoladepasta',
        foodDuring: 'Proteïnereep + AA Isotone',
        shoes: 'Bellavista',
        feet: 'Vermoeid, voetbed gevoelig; goed tot verstapping',
        character: 'Alleen gestart, onderweg gezelschap gevonden',
        note: 'Verstapping aan einde',
        type: 'regular',
      }),
      new WalkLogEntry({
        id: 'regular-7',
        date: '04-07-2026',
        route: 'KiKa – Utrecht City Walk',
        distance: 25.0,
        duration: '4:29:33',
        speed: 5.56,
        avgHr: 146,
        maxHr: 166,
        cadence: '130 spm gemiddeld',
        clothing: 'RR korte broek, NF-shirt, Mammut midlayer, Falke sokken',
        foodBefore: 'Pindakaas/hagelslag + dubbele espresso',
        foodDuring: 'Camelbag, AA Isotone, Powerade, energybar, krentenbol, koekje, kaasstengel',
        shoes: 'Bellavista',
        feet: 'Druk voorvoet/hak → veters losser → druk weg',
        character: 'Extreem fit, tempo met sociale flexibiliteit',
        note: 'Had nog verder gekund',
        type: 'regular',
      }),
      new WalkLogEntry({
        id: 'regular-8',
        date: '17-07-2026',
        route: 'Hoevelaken – Terschuur – Zwartebroek – Hoevelaken',
        distance: 17.44,
        duration: '3:16:41',
        speed: 5.31,
        avgHr: 128,
        maxHr: 161,
        cadence: '130 spm gemiddeld',
        clothing: 'Korte broek + zwart synthetisch NF-shirt',
        foodBefore: '3 witte pistoletjes met broodsalades',
        foodDuring: 'Water, Isostar Lemon, eiwitreep',
        shoes: 'Bellavista',
        feet: 'Oké; prima',
        character: 'Blij, goede podcast',
        note: 'Volgende dag golf',
        type: 'regular',
      }),
      new WalkLogEntry({
        id: 'regular-9',
        date: '31-07-2026',
        route: 'Arkemheen – Bunschoten-Spakenburg',
        distance: 23.04,
        duration: '4:13:37',
        speed: 5.45,
        avgHr: 146,
        maxHr: 166,
        cadence: '130 spm gemiddeld',
        clothing: 'Korte broek + zwart NF-shirt',
        foodBefore: '2 bruine bolletjes Nutella',
        foodDuring: '2 proteïnerepen, bijna 2 L water, 2× AA Isotone',
        shoes: 'Bellavista',
        feet: 'Vermoeid maar best oké; later kleine blaar',
        character: 'Moe maar voldaan',
        note: 'Km 15–20 mentaal saai',
        type: 'regular',
      }),
      new WalkLogEntry({
        id: 'regular-10',
        date: '22-08-2026',
        route: 'PinkRibbon – Dag 1 – Paleis Soestdijk',
        distance: 21.02,
        duration: '3:43:47',
        speed: 5.63,
        avgHr: 126,
        maxHr: 137,
        cadence: '—',
        clothing: 'Korte broek + NF-shirt',
        foodBefore: 'Bolletje chocoladepasta',
        foodDuring: 'Banaan, snoepjes, bolletje pindakaas/hagelslag',
        shoes: 'Bellavista',
        feet: 'Extreem goed; soepel',
        character: 'Knaldag, vooraan gelopen',
        note: 'Nepalrugzak ±7 kg',
        type: 'regular',
      }),
      new WalkLogEntry({
        id: 'regular-11',
        date: '23-08-2026',
        route: 'PinkRibbon – Dag 2 – Soestduinen en Soesterberg',
        distance: 22.0,
        duration: '4:23:00',
        speed: 5.02,
        avgHr: 146,
        maxHr: 166,
        cadence: '130 spm gemiddeld',
        clothing: 'Korte broek + ademend shirt',
        foodBefore: 'Broodje pindakaas',
        foodDuring: 'Banaan, koek, kaasstengel, druiven, tomaatjes',
        shoes: 'Bellavista',
        feet: 'Kapotmoe, vooral voorvoet, niet pijnlijk; vermoeid',
        character: 'Zeer gezellige sociale Nepal-dag',
        note: '±7 kg rugzak; tweede 20+ km-dag',
        type: 'regular',
      }),
      new WalkLogEntry({
        id: 'regular-12',
        date: '25-08-2026',
        route: 'Rondje Hoevelaken',
        distance: 10.22,
        duration: '1:53:03',
        speed: 5.43,
        avgHr: '—',
        maxHr: '—',
        cadence: '—',
        clothing: 'Korte wandelbroek + T-shirt',
        foodBefore: 'Avondeten',
        foodDuring: 'Niets',
        shoes: 'Saucony Ride 16',
        feet: 'Beetje gevoelig; goed',
        character: 'Behoefte aan beweging na intensieve werkdag',
        note: 'Geen',
        type: 'regular',
      }),
      new WalkLogEntry({
        id: 'regular-14',
        date: '18-09-2026',
        route: 'Hoevelaken – Zwartebroek – Terschuur',
        distance: 17.71,
        duration: '3:12:06',
        speed: 5.53,
        avgHr: 126,
        maxHr: 137,
        cadence: '—',
        clothing: 'Lange dunne wandelbroek, NF-shirt, Mammut midlayer',
        foodBefore: 'Pistolet bolognese',
        foodDuring: '2 eiwitrepen, 0,5 L elektrolyten, water',
        shoes: 'Bellavista',
        feet: 'Goed; aan einde wat strak',
        character: 'Podcast, nauwelijks horloge, op gevoel',
        note: 'Geen',
        type: 'regular',
      }),
      new WalkLogEntry({
        id: 'regular-15',
        date: '27-09-2026',
        route: 'Zevenheuvelenhike – Berg en Dal',
        distance: 21.23,
        duration: '4:08:13',
        speed: 5.13,
        avgHr: '—',
        maxHr: '—',
        cadence: '—',
        clothing: 'Korte broek + zwart NF-shirt',
        foodBefore: 'Pannenkoek + broodje pindakaas/hagelslag',
        foodDuring: 'Appel, halve banaan, eiwitreep, AA Isotone',
        shoes: 'Bellavista + nieuwe zooltjes',
        feet: 'Goed met nieuwe zooltjes',
        character: 'Moest vechten; super trots op conditie',
        note: 'Zwaar maar lekker gelopen',
        type: 'regular',
      }),
      new WalkLogEntry({
        id: 'regular-16',
        date: '10-10-2026',
        route: 'Apeldoorn – Wenum-Wiesel / Oranjepad',
        distance: 19.39,
        duration: '3:22:23',
        speed: 5.75,
        avgHr: 149,
        maxHr: 161,
        cadence: '128 spm gemiddeld',
        clothing: 'Dikke lange Fjällräven-broek, kort merinoshirt, midlayer, organisatieshirt',
        foodBefore: 'Bolletje pindakaas/hagelslag + dubbele espresso',
        foodDuring: 'Banaan, dropjes, proteïnebar',
        shoes: 'Bellavista',
        feet: 'Beetje vermoeide voorvoet; eerst wat gespannen → afrol hielp',
        character: 'Knaldag; vanaf km 6 met Marcel',
        note: 'Alleen toilet + foto’s; 6e binnen',
        type: 'regular',
      }),
      new WalkLogEntry({
        id: 'regular-18',
        date: '31-10-2026',
        route: 'Elfstrandentocht – Katwijk → Zandvoort',
        distance: 25.1,
        duration: '4:39:13',
        speed: 5.39,
        avgHr: 146,
        maxHr: 166,
        cadence: '130 spm gemiddeld',
        clothing: 'Lange Fjällräven-broek, merinowollen shirt, Mammut midlayer, Ayacucho softshell, buff',
        foodBefore: '2 bolletjes: pindakaas/hagelslag + Nutella',
        foodDuring: 'Proteïnereep, broodje pindakaas/hagelslag, water, 2× Powerade',
        shoes: 'Mammut Sertig',
        feet: 'Vermoeid, lichaam niet echt moe; ontspannen',
        character: 'Goed en sterk; sociale Nepal-dag; rechtdoor relatief saai',
        note: 'Geen; stempelposten',
        type: 'regular',
      }),
    ];

    this.speed = [
      new WalkLogEntry({
        id: 'speed-4',
        date: '20-05-2026',
        route: 'Hoevelaken',
        distance: 8.14,
        duration: '1:17:00',
        speed: 6.34,
        avgHr: '—',
        maxHr: '—',
        cadence: '—',
        clothing: 'Werkkleding',
        shoes: 'Nieuwe Bellavista',
        feet: 'Geen bijzondere klachten; duidelijk snelheidstraining',
        character: 'Snelheidsrecord, achteraf duidelijk een speedwalk',
        note: 'Nog altijd je absolute km/u-record. 8,14 km in werkkleding. Achteraf overduidelijk snelheidstraining.',
        type: 'speed',
      }),
      new WalkLogEntry({
        id: 'speed-13',
        date: '13-09-2026',
        route: 'Rondje Hoevelaken',
        distance: 10.26,
        duration: '1:46:07',
        speed: 5.81,
        avgHr: '—',
        maxHr: '—',
        cadence: '—',
        clothing: '—',
        shoes: 'Adidas Terrex',
        feet: '—',
        character: 'Pure korte snelheidstraining',
        note: 'Verdere fysiologische data destijds niet vastgelegd.',
        type: 'speed',
      }),
      new WalkLogEntry({
        id: 'speed-17',
        date: '24-10-2026',
        route: 'Hoevelaken – Terschuur',
        distance: 11.12,
        duration: '1:55:01',
        speed: 5.8,
        avgHr: 136,
        maxHr: 147,
        cadence: 128,
        clothing: '—',
        shoes: '—',
        feet: '—',
        character: 'Vrijwel volledig solo; zeer constante kilometerpaces',
        note: 'Gem. 128 spm; eerste 8 km muziek 128 bpm, daarna 130. 99% Z2, 1% Z3.',
        type: 'speed',
      }),
      new WalkLogEntry({
        id: 'speed-new',
        date: '06-11-2026',
        route: 'Hoevelaken – Amersfoort-Vathorst',
        distance: 10.35,
        duration: '1:46:28',
        speed: 5.83,
        avgHr: 130,
        maxHr: 147,
        cadence: 130,
        clothing: '—',
        shoes: '—',
        feet: '—',
        character: 'Hele wandeling 130 bpm muziek; bijna constant tempo',
        note: 'Kilometerpaces vrijwel allemaal rond 10:09–10:26/km. Laatste ±1,5 km bellend, zonder noemenswaardig tempoverlies. 130 bpm is voorlopig je natuurlijke bovengrens voor speedwalking.',
        type: 'speed',
      }),
    ];
  }

  loadFromStorage() {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    try {
      const raw = localStorage.getItem('walklog-store-v1');
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      console.warn('Could not load walklog data from localStorage:', error);
      return null;
    }
  }

  parseDateValue(dateValue) {
    if (!dateValue || dateValue === '—') {
      return 0;
    }

    const dateString = String(dateValue).trim();

    const isoMatch = dateString.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoMatch) {
      const [, year, month, day] = isoMatch;
      return Date.UTC(Number(year), Number(month) - 1, Number(day));
    }

    const euMatch = dateString.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);
    if (euMatch) {
      const [, day, month, year] = euMatch;
      return Date.UTC(Number(year), Number(month) - 1, Number(day));
    }

    const parsed = Date.parse(dateString);
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  sortEntries(entries) {
    // Sorteer aflopend: het nieuwste record hoort bovenaan.
    return [...entries].sort((a, b) => this.parseDateValue(b.date) - this.parseDateValue(a.date));
  }

  persist() {
    if (typeof localStorage === 'undefined') {
      return;
    }

    try {
      const payload = {
        version: 'master-2026-11',
        regular: this.sortEntries(this.regular).map((entry) => ({ ...entry })),
        speed: this.sortEntries(this.speed).map((entry) => ({ ...entry })),
        stroll: this.sortEntries(this.stroll).map((entry) => ({ ...entry })),
      };
      localStorage.setItem('walklog-store-v1', JSON.stringify(payload));
    } catch (error) {
      console.warn('Could not save walklog data to localStorage:', error);
    }
  }

  getPayload() {
    return {
      version: 'master-2026-11',
      regular: this.sortEntries(this.regular).map((entry) => ({ ...entry })),
      speed: this.sortEntries(this.speed).map((entry) => ({ ...entry })),
      stroll: this.sortEntries(this.stroll).map((entry) => ({ ...entry })),
    };
  }

  async syncToServer() {
    try {
      await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.getPayload()),
      });
    } catch (error) {
      console.warn('Could not sync walklog data to the shared server:', error);
    }
  }

  async initializeSharedData() {
    try {
      const response = await fetch('/api/data', { cache: 'no-store' });
      if (response.ok) {
        const payload = await response.json();
        if (Array.isArray(payload.regular) && Array.isArray(payload.speed)) {
          this.regular = payload.regular.map((entry) => this.normalizeEntry(entry, 'regular'));
          this.speed = payload.speed.map((entry) => this.normalizeEntry(entry, 'speed'));
          this.stroll = (payload.stroll || []).map((entry) => this.normalizeEntry(entry, 'stroll'));
          this.persist();
        }
      } else {
        await this.syncToServer();
      }
    } catch (error) {
      console.warn('Shared data could not be loaded:', error);
    }

    if (this.sharedRefreshTimer) clearInterval(this.sharedRefreshTimer);
    this.sharedRefreshTimer = setInterval(() => {
      this.refreshFromServer();
    }, 5000);
  }

  async refreshFromServer() {
    try {
      const response = await fetch('/api/data', { cache: 'no-store' });
      if (!response.ok) return;
      const payload = await response.json();
      if (!Array.isArray(payload.regular) || !Array.isArray(payload.speed)) return;
      this.regular = payload.regular.map((entry) => this.normalizeEntry(entry, 'regular'));
      this.speed = payload.speed.map((entry) => this.normalizeEntry(entry, 'speed'));
      this.stroll = (payload.stroll || []).map((entry) => this.normalizeEntry(entry, 'stroll'));
      this.persist();
      window.dispatchEvent(new CustomEvent('walklog-data-refreshed'));
    } catch (error) {
      console.warn('Could not refresh shared walklog data:', error);
    }
  }

  addEntry(type, entry) {
    const collection = type === 'speed' ? this.speed : type === 'stroll' ? this.stroll : this.regular;
    collection.unshift(entry);
    if (type === 'speed') {
      this.speed = this.sortEntries(this.speed);
    } else if (type === 'stroll') {
      this.stroll = this.sortEntries(this.stroll);
    } else {
      this.regular = this.sortEntries(this.regular);
    }
    this.persist();
    this.syncToServer();
  }

  deleteEntry(type, id) {
    const collection = type === 'speed' ? this.speed : type === 'stroll' ? this.stroll : this.regular;
    const index = collection.findIndex((entry) => entry.id === id);
    if (index !== -1) {
      collection.splice(index, 1);
      this.persist();
      this.syncToServer();
    }
  }

  updateEntry(type, id, updatedEntry) {
    const collection = type === 'speed' ? this.speed : type === 'stroll' ? this.stroll : this.regular;
    const index = collection.findIndex((entry) => entry.id === id);
    if (index !== -1) {
      collection[index] = { ...updatedEntry, id };
      if (type === 'speed') {
        this.speed = this.sortEntries(this.speed);
      } else if (type === 'stroll') {
        this.stroll = this.sortEntries(this.stroll);
      } else {
        this.regular = this.sortEntries(this.regular);
      }
      this.persist();
      this.syncToServer();
    }
  }

  getEntryById(type, id) {
    const collection = type === 'speed' ? this.speed : type === 'stroll' ? this.stroll : this.regular;
    return collection.find((entry) => entry.id === id) || null;
  }

  getEntries(type) {
    const collection = type === 'speed' ? this.speed : type === 'stroll' ? this.stroll : this.regular;
    return this.sortEntries(collection);
  }
}
