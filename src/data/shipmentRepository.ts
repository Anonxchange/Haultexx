import {
  deleteSupabaseDraft,
  deleteSupabaseShipment,
  insertSupabaseTrackingUpdate,
  isSupabaseConfigured,
  loadSupabaseStore,
  resetSupabaseDemoStore,
  upsertSupabaseDraft,
  upsertSupabaseShipment,
} from '../lib/supabaseClient';

export type ShipmentStatus =
  | 'Booked'
  | 'Picked up'
  | 'In transit'
  | 'Stopover'
  | 'Held by Customs'
  | 'Out for delivery'
  | 'Delayed'
  | 'Delivered'
  | 'Exception'
  | 'Failed delivery';

export type PaymentStatus = 'Pending' | 'Partial' | 'Paid' | 'Overdue';

export type TrackingUpdate = {
  id: string;
  shipmentId: string;
  status: ShipmentStatus;
  location: string;
  description: string;
  timestamp: string;
};

export type Shipment = {
  id: string;
  tracking: string;
  created: string;
  status: ShipmentStatus;
  mode: string;
  carrier: string;
  sender: string;
  senderEmail: string;
  senderPhone: string;
  originStreet: string;
  originCity: string;
  originRegion: string;
  originPostal: string;
  originCountry: string;
  recipient: string;
  recipientEmail: string;
  recipientPhone: string;
  destinationStreet: string;
  destinationCity: string;
  destinationRegion: string;
  destinationPostal: string;
  destinationCountry: string;
  cargo: string;
  packages: string;
  weight: string;
  dimensions: string;
  pickup: string;
  estimated: string;
  customFee: string;
  total: string;
  paid: string;
  paymentMethod: string;
  paymentReference: string;
  paymentStatus: PaymentStatus;
  notes: string;
};

export type EmailDraft = {
  id: string;
  shipmentId: string | null;
  tracking: string;
  recipient: string;
  subject: string;
  body: string;
  updated: string;
};

export type ShipmentStoreState = {
  shipments: Shipment[];
  trackingUpdates: TrackingUpdate[];
  drafts: EmailDraft[];
};

const STORAGE_KEY = 'haultrex.operations.store.v1';
export const STORE_SYNC_EVENT = 'haultrex-store-updated';

export const SHIPMENT_STATUSES: ShipmentStatus[] = [
  'Booked',
  'Picked up',
  'In transit',
  'Stopover',
  'Held by Customs',
  'Out for delivery',
  'Delayed',
  'Delivered',
  'Exception',
  'Failed delivery',
];

export const SEED_SHIPMENTS: Shipment[] = [
  {
    id: 'shp-htx-482910',
    tracking: 'HTX-482910',
    created: '2026-11-28',
    status: 'In transit',
    mode: 'Sea',
    carrier: 'Haultrex Intermodal · Maersk Corridor',
    sender: 'Vandenberg Precision B.V.',
    senderEmail: 'logistics@vandenberg-bv.nl',
    senderPhone: '+31 10 555 0183',
    originStreet: 'Maasvlakte Plaza 12',
    originCity: 'Rotterdam',
    originRegion: 'ZH',
    originPostal: '3199 DB',
    originCountry: 'NL',
    recipient: 'Midwest Industrial Assembly',
    recipientEmail: 'receiving@midwestassembly.com',
    recipientPhone: '+1 (312) 555-0194',
    destinationStreet: '4400 W 45th St',
    destinationCity: 'Chicago',
    destinationRegion: 'IL',
    destinationPostal: '60632',
    destinationCountry: 'US',
    cargo: 'CNC Spindle Assemblies (PO-77412)',
    packages: '12',
    weight: '1,840 kg',
    dimensions: '120 × 100 × 115 cm / pallet',
    pickup: '2026-11-28',
    estimated: '2026-12-15',
    customFee: '320.00',
    total: '2840.00',
    paid: '2840.00',
    paymentMethod: 'Wire Transfer',
    paymentReference: 'PO-77412',
    paymentStatus: 'Paid',
    notes: 'Container cleared Port of New York and transferred to Chicago intermodal rail.',
  },
  {
    id: 'shp-htx-771204',
    tracking: 'HTX-771204',
    created: '2026-12-06',
    status: 'Delivered',
    mode: 'Road',
    carrier: 'Haultrex Dedicated FTL Fleet',
    sender: 'Lone Star Fabrication Supply',
    senderEmail: 'dispatch@lonestarfab.com',
    senderPhone: '+1 (214) 555-0162',
    originStreet: '1850 Stemmons Fwy',
    originCity: 'Dallas',
    originRegion: 'TX',
    originPostal: '75207',
    originCountry: 'US',
    recipient: 'Front Range Construction Co.',
    recipientEmail: 'j.ellis@frontrangeco.com',
    recipientPhone: '+1 (303) 555-0119',
    destinationStreet: '7200 Brighton Blvd',
    destinationCity: 'Denver',
    destinationRegion: 'CO',
    destinationPostal: '80022',
    destinationCountry: 'US',
    cargo: 'Structural Steel Brackets (INV-30918)',
    packages: '1',
    weight: '6,200 kg',
    dimensions: '53 ft dry van trailer load',
    pickup: '2026-12-06',
    estimated: '2026-12-08',
    customFee: '0.00',
    total: '1950.00',
    paid: '1950.00',
    paymentMethod: 'Corporate ACH',
    paymentReference: 'INV-30918',
    paymentStatus: 'Paid',
    notes: 'Signed for by J. Ellis at receiving dock.',
  },
  {
    id: 'shp-htx-309458',
    tracking: 'HTX-309458',
    created: '2026-12-09',
    status: 'Held by Customs',
    mode: 'Sea',
    carrier: 'Haultrex Ocean LCL · Pacific Link',
    sender: 'Straits Microelectronics Pte',
    senderEmail: 'export@straitsmicro.sg',
    senderPhone: '+65 6555 0144',
    originStreet: '10 Changi South Lane',
    originCity: 'Singapore',
    originRegion: 'SG',
    originPostal: '486162',
    originCountry: 'SG',
    recipient: 'Nordhafen Robotics GmbH',
    recipientEmail: 'imports@nordhafen-robotics.de',
    recipientPhone: '+49 40 5550 182',
    destinationStreet: 'Am Sandtorkai 48',
    destinationCity: 'Hamburg',
    destinationRegion: 'HH',
    destinationPostal: '20457',
    destinationCountry: 'DE',
    cargo: 'Industrial Sensor Modules (SO-55120)',
    packages: '6',
    weight: '920 kg',
    dimensions: '80 × 60 × 70 cm / carton',
    pickup: '2026-12-09',
    estimated: '2026-12-18',
    customFee: '185.00',
    total: '1640.00',
    paid: '900.00',
    paymentMethod: 'Commercial Card',
    paymentReference: 'SO-55120',
    paymentStatus: 'Partial',
    notes: 'Routine customs inspection in Singapore. Broker submitted HS classification addendum.',
  },
];

export const SEED_TRACKING_UPDATES: TrackingUpdate[] = [
  {
    id: 'upd-482910-5',
    shipmentId: 'shp-htx-482910',
    status: 'In transit',
    location: 'Port of New York, NY, US',
    description: 'Departed Port of New York via intermodal rail transfer to Chicago.',
    timestamp: '2026-12-12T08:42:00.000Z',
  },
  {
    id: 'upd-482910-4',
    shipmentId: 'shp-htx-482910',
    status: 'In transit',
    location: 'Newark Customs Clearance Hub, US',
    description: 'Cleared US Customs and released for inland rail haul.',
    timestamp: '2026-12-10T16:20:00.000Z',
  },
  {
    id: 'upd-482910-3',
    shipmentId: 'shp-htx-482910',
    status: 'Stopover',
    location: 'Port of New York, US',
    description: 'Vessel discharged at terminal berth 4.',
    timestamp: '2026-12-09T05:15:00.000Z',
  },
  {
    id: 'upd-482910-2',
    shipmentId: 'shp-htx-482910',
    status: 'In transit',
    location: 'Rotterdam Europort, NL',
    description: 'Loaded on ocean vessel and departed Rotterdam.',
    timestamp: '2026-11-30T21:00:00.000Z',
  },
  {
    id: 'upd-482910-1',
    shipmentId: 'shp-htx-482910',
    status: 'Picked up',
    location: 'Rotterdam, NL',
    description: 'Collected from shipper facility.',
    timestamp: '2026-11-28T10:05:00.000Z',
  },
  {
    id: 'upd-771204-5',
    shipmentId: 'shp-htx-771204',
    status: 'Delivered',
    location: 'Denver, CO, US',
    description: 'Delivered and signed for by J. Ellis at the receiving dock.',
    timestamp: '2026-12-08T14:12:00.000Z',
  },
  {
    id: 'upd-771204-4',
    shipmentId: 'shp-htx-771204',
    status: 'Out for delivery',
    location: 'Denver Metro Terminal, CO, US',
    description: 'Local FTL driver assigned for dock appointment.',
    timestamp: '2026-12-08T07:30:00.000Z',
  },
  {
    id: 'upd-771204-3',
    shipmentId: 'shp-htx-771204',
    status: 'In transit',
    location: 'Denver Terminal, CO, US',
    description: 'Line haul arrived and checked into regional hub.',
    timestamp: '2026-12-07T22:48:00.000Z',
  },
  {
    id: 'upd-771204-2',
    shipmentId: 'shp-htx-771204',
    status: 'In transit',
    location: 'Dallas, TX, US',
    description: 'Departed Dallas dispatch yard.',
    timestamp: '2026-12-06T18:10:00.000Z',
  },
  {
    id: 'upd-771204-1',
    shipmentId: 'shp-htx-771204',
    status: 'Picked up',
    location: 'Dallas, TX, US',
    description: 'Collected from shipper loading bay.',
    timestamp: '2026-12-06T09:20:00.000Z',
  },
  {
    id: 'upd-309458-3',
    shipmentId: 'shp-htx-309458',
    status: 'Held by Customs',
    location: 'Singapore Export Terminal, SG',
    description: 'Routine documentation review requested; customs broker coordinating release.',
    timestamp: '2026-12-11T17:05:00.000Z',
  },
  {
    id: 'upd-309458-2',
    shipmentId: 'shp-htx-309458',
    status: 'Stopover',
    location: 'Port of Singapore, SG',
    description: 'Arrived at origin port awaiting export clearance.',
    timestamp: '2026-12-10T11:40:00.000Z',
  },
  {
    id: 'upd-309458-1',
    shipmentId: 'shp-htx-309458',
    status: 'Picked up',
    location: 'Changi South, Singapore',
    description: 'Collected from shipper warehouse.',
    timestamp: '2026-12-09T08:15:00.000Z',
  },
];

export const SEED_DRAFTS: EmailDraft[] = [
  {
    id: 'drf-htx-309458',
    shipmentId: 'shp-htx-309458',
    tracking: 'HTX-309458',
    recipient: 'imports@nordhafen-robotics.de',
    subject: 'Shipment update · HTX-309458',
    body: 'Hello Nordhafen Robotics GmbH,\n\nHere is a quick update about your shipment HTX-309458.\n\nCurrent status: Held by Customs\nEstimated delivery: Dec 18, 2026\n\nOur Singapore customs desk has submitted the supplemental HS code documentation and expects port clearance within 24 hours.\n\nHaultrex Logistics Dispatch',
    updated: '2026-12-11T17:30:00.000Z',
  },
];

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function normalizeTrackingCode(raw: string): string {
  let clean = raw.trim().toUpperCase().replace(/\s+/g, '');
  if (/^HTX\d{6}$/.test(clean)) {
    clean = `${clean.slice(0, 3)}-${clean.slice(3)}`;
  }
  return clean;
}

export function generateTrackingNumber(existing: Shipment[]): string {
  const used = new Set(existing.map((s) => s.tracking.toUpperCase()));
  for (let i = 0; i < 40; i += 1) {
    const code = `HTX-${Math.floor(100000 + Math.random() * 900000)}`;
    if (!used.has(code)) return code;
  }
  return `HTX-${Date.now().toString().slice(-6)}`;
}

function getDefaultStore(): ShipmentStoreState {
  return {
    shipments: [...SEED_SHIPMENTS],
    trackingUpdates: [...SEED_TRACKING_UPDATES],
    drafts: [...SEED_DRAFTS],
  };
}

export function readShipmentStore(): ShipmentStoreState {
  if (typeof window === 'undefined') return getDefaultStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getDefaultStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<ShipmentStoreState>;
    if (!Array.isArray(parsed.shipments)) {
      const initial = getDefaultStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return {
      shipments: parsed.shipments,
      trackingUpdates: Array.isArray(parsed.trackingUpdates) ? parsed.trackingUpdates : [],
      drafts: Array.isArray(parsed.drafts) ? parsed.drafts : [],
    };
  } catch {
    return getDefaultStore();
  }
}

function writeShipmentStore(next: ShipmentStoreState): ShipmentStoreState {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(STORE_SYNC_EVENT));
  }
  return next;
}

function runAsync(task: () => Promise<unknown>): void {
  if (typeof window === 'undefined' || !isSupabaseConfigured()) return;
  void task().catch(() => {
    // Keep local optimistic store if offline or Supabase is not yet configured
  });
}

let inflightSync: Promise<ShipmentStoreState | null> | null = null;

export const shipmentRepository = {
  makeId,

  loadAll(): ShipmentStoreState {
    return readShipmentStore();
  },

  async syncFromServer(): Promise<ShipmentStoreState | null> {
    if (typeof window === 'undefined' || !isSupabaseConfigured()) return null;
    if (inflightSync) return inflightSync;
    inflightSync = loadSupabaseStore(getDefaultStore())
      .then((data) => {
        if (!data || !Array.isArray(data.shipments)) return null;
        return writeShipmentStore({
          shipments: data.shipments,
          trackingUpdates: Array.isArray(data.trackingUpdates) ? data.trackingUpdates : [],
          drafts: Array.isArray(data.drafts) ? data.drafts : [],
        });
      })
      .catch(() => null)
      .finally(() => {
        inflightSync = null;
      });
    return inflightSync;
  },

  saveShipment(shipment: Shipment, isUpdate: boolean): ShipmentStoreState {
    const current = readShipmentStore();
    const tracking = shipment.tracking.trim()
      ? normalizeTrackingCode(shipment.tracking)
      : generateTrackingNumber(current.shipments);
    const id = shipment.id || makeId();
    const record: Shipment = { ...shipment, id, tracking };

    const nextShipments = isUpdate
      ? current.shipments.map((s) => (s.id === record.id ? record : s))
      : [record, ...current.shipments];

    let nextUpdates = current.trackingUpdates;
    let initialUpdate: TrackingUpdate | undefined;
    if (!isUpdate) {
      const originLabel =
        [record.originCity, record.originCountry].filter(Boolean).join(', ') ||
        'Haultrex Dispatch Desk';
      initialUpdate = {
        id: makeId(),
        shipmentId: record.id,
        status: record.status,
        location: originLabel,
        description:
          record.notes || `Shipment ${record.tracking} registered (${record.mode} freight).`,
        timestamp: new Date().toISOString(),
      };
      nextUpdates = [initialUpdate, ...current.trackingUpdates];
    }

    runAsync(() => upsertSupabaseShipment(record, initialUpdate));

    return writeShipmentStore({
      ...current,
      shipments: nextShipments,
      trackingUpdates: nextUpdates,
    });
  },

  deleteShipment(id: string): ShipmentStoreState {
    const current = readShipmentStore();
    runAsync(() => deleteSupabaseShipment(id));
    return writeShipmentStore({
      ...current,
      shipments: current.shipments.filter((s) => s.id !== id),
      trackingUpdates: current.trackingUpdates.filter((u) => u.shipmentId !== id),
    });
  },

  recordTrackingUpdate(
    shipmentId: string,
    input: Pick<TrackingUpdate, 'status' | 'location' | 'description'>
  ): ShipmentStoreState {
    const current = readShipmentStore();
    const newUpdate: TrackingUpdate = {
      id: makeId(),
      shipmentId,
      status: input.status,
      location: input.location.trim(),
      description: input.description.trim(),
      timestamp: new Date().toISOString(),
    };

    const nextShipments = current.shipments.map((s) =>
      s.id === shipmentId ? { ...s, status: input.status } : s
    );

    runAsync(() => insertSupabaseTrackingUpdate(newUpdate));

    return writeShipmentStore({
      ...current,
      shipments: nextShipments,
      trackingUpdates: [newUpdate, ...current.trackingUpdates],
    });
  },

  saveDraft(draft: EmailDraft): ShipmentStoreState {
    const current = readShipmentStore();
    const id = draft.id || makeId();
    const saved: EmailDraft = {
      ...draft,
      id,
      updated: new Date().toISOString(),
    };
    const exists = current.drafts.some((d) => d.id === saved.id);
    const nextDrafts = exists
      ? current.drafts.map((d) => (d.id === saved.id ? saved : d))
      : [saved, ...current.drafts];

    runAsync(() => upsertSupabaseDraft(saved));

    return writeShipmentStore({
      ...current,
      drafts: nextDrafts,
    });
  },

  deleteDraft(id: string): ShipmentStoreState {
    const current = readShipmentStore();
    runAsync(() => deleteSupabaseDraft(id));
    return writeShipmentStore({
      ...current,
      drafts: current.drafts.filter((d) => d.id !== id),
    });
  },

  createQuoteShipment(params: {
    trackingNumber: string;
    service: string;
    company: string;
    contactName: string;
    email: string;
    phone: string;
    cargoNotes: string;
  }): ShipmentStoreState {
    const mode = params.service.toLowerCase().includes('air')
      ? 'Air'
      : params.service.toLowerCase().includes('ocean')
        ? 'Sea'
        : params.service.toLowerCase().includes('rail')
          ? 'Rail'
          : 'Road';

    const nowDate = new Date().toISOString().slice(0, 10);
    const record: Shipment = {
      id: makeId(),
      tracking: normalizeTrackingCode(params.trackingNumber),
      created: nowDate,
      status: 'Booked',
      mode,
      carrier: 'Haultrex Dispatch Review',
      sender: params.company || params.contactName,
      senderEmail: params.email,
      senderPhone: params.phone,
      originStreet: 'Origin pending confirmation',
      originCity: 'Seattle',
      originRegion: 'WA',
      originPostal: '98101',
      originCountry: 'US',
      recipient: params.company || params.contactName,
      recipientEmail: params.email,
      recipientPhone: params.phone,
      destinationStreet: 'Destination pending confirmation',
      destinationCity: 'Pending route',
      destinationRegion: '',
      destinationPostal: '',
      destinationCountry: 'US',
      cargo: `${params.service} quote request`,
      packages: '1',
      weight: 'TBD',
      dimensions: 'TBD',
      pickup: '',
      estimated: '',
      customFee: '0.00',
      total: '0.00',
      paid: '0.00',
      paymentMethod: 'Pending quote',
      paymentReference: params.trackingNumber,
      paymentStatus: 'Pending',
      notes:
        params.cargoNotes.trim() ||
        `Quote request logged by ${params.contactName} (${params.service}).`,
    };

    return this.saveShipment(record, false);
  },

  resetDemoStore(): ShipmentStoreState {
    const defaults = getDefaultStore();
    runAsync(() => resetSupabaseDemoStore(defaults));
    return writeShipmentStore(defaults);
  },
};

export function getTrackingStage(status: ShipmentStatus): {
  step: number;
  pct: number;
  tone: 'default' | 'success' | 'warning' | 'danger';
} {
  switch (status) {
    case 'Booked':
      return { step: 0, pct: 16, tone: 'default' };
    case 'Picked up':
      return { step: 1, pct: 36, tone: 'default' };
    case 'In transit':
      return { step: 2, pct: 58, tone: 'default' };
    case 'Stopover':
      return { step: 2, pct: 64, tone: 'default' };
    case 'Held by Customs':
      return { step: 2, pct: 48, tone: 'warning' };
    case 'Delayed':
      return { step: 2, pct: 44, tone: 'warning' };
    case 'Exception':
    case 'Failed delivery':
      return { step: 3, pct: 74, tone: 'danger' };
    case 'Out for delivery':
      return { step: 3, pct: 84, tone: 'default' };
    case 'Delivered':
      return { step: 4, pct: 100, tone: 'success' };
    default:
      return { step: 0, pct: 16, tone: 'default' };
  }
}

export function formatOriginLine(s: Shipment): string {
  return [s.originCity, s.originRegion, s.originCountry].filter(Boolean).join(', ') || 'Origin pending';
}

export function formatDestinationLine(s: Shipment): string {
  return (
    [s.destinationCity, s.destinationRegion, s.destinationCountry].filter(Boolean).join(', ') ||
    'Destination pending'
  );
}

export function formatFullOrigin(s: Shipment): string {
  return [s.originStreet, s.originCity, s.originRegion, s.originPostal, s.originCountry]
    .filter(Boolean)
    .join(', ');
}

export function formatFullDestination(s: Shipment): string {
  return [
    s.destinationStreet,
    s.destinationCity,
    s.destinationRegion,
    s.destinationPostal,
    s.destinationCountry,
  ]
    .filter(Boolean)
    .join(', ');
}
