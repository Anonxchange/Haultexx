import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  EmailDraft,
  PaymentStatus,
  Shipment,
  ShipmentStatus,
  ShipmentStoreState,
  TrackingUpdate,
} from '../data/shipmentRepository';

interface ShipmentRow {
  id: string;
  tracking: string;
  created: string;
  status: string;
  mode: string;
  carrier: string;
  sender: string;
  sender_email: string;
  sender_phone: string;
  origin_street: string;
  origin_city: string;
  origin_region: string;
  origin_postal: string;
  origin_country: string;
  recipient: string;
  recipient_email: string;
  recipient_phone: string;
  destination_street: string;
  destination_city: string;
  destination_region: string;
  destination_postal: string;
  destination_country: string;
  cargo: string;
  packages: string;
  weight: string;
  dimensions: string;
  pickup: string;
  estimated: string;
  custom_fee: string;
  total: string;
  paid: string;
  payment_method: string;
  payment_reference: string;
  payment_status: string;
  notes: string;
}

interface TrackingUpdateRow {
  id: string;
  shipment_id: string;
  status: string;
  location: string;
  description: string;
  timestamp: string;
}

interface EmailDraftRow {
  id: string;
  shipment_id: string | null;
  tracking: string;
  recipient: string;
  subject: string;
  body: string;
  updated: string;
}

let cachedClient: SupabaseClient | null = null;
let cachedCombo = '';

function getSupabaseCredentials(): { url: string; key: string } {
  const url = String(import.meta.env.VITE_SUPABASE_URL || '').trim();
  const key = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getSupabaseCredentials();
  return (
    Boolean(url && key) &&
    url.startsWith('https://') &&
    !url.includes('YOUR_PROJECT_REF') &&
    !key.includes('YOUR_SUPABASE_')
  );
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  const { url, key } = getSupabaseCredentials();
  const combo = `${url}::${key}`;
  if (!cachedClient || cachedCombo !== combo) {
    cachedClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    cachedCombo = combo;
  }
  return cachedClient;
}

function toShipment(row: ShipmentRow): Shipment {
  return {
    id: row.id,
    tracking: row.tracking,
    created: row.created,
    status: row.status as ShipmentStatus,
    mode: row.mode,
    carrier: row.carrier,
    sender: row.sender,
    senderEmail: row.sender_email,
    senderPhone: row.sender_phone,
    originStreet: row.origin_street,
    originCity: row.origin_city,
    originRegion: row.origin_region,
    originPostal: row.origin_postal,
    originCountry: row.origin_country,
    recipient: row.recipient,
    recipientEmail: row.recipient_email,
    recipientPhone: row.recipient_phone,
    destinationStreet: row.destination_street,
    destinationCity: row.destination_city,
    destinationRegion: row.destination_region,
    destinationPostal: row.destination_postal,
    destinationCountry: row.destination_country,
    cargo: row.cargo,
    packages: row.packages,
    weight: row.weight,
    dimensions: row.dimensions,
    pickup: row.pickup,
    estimated: row.estimated,
    customFee: row.custom_fee,
    total: row.total,
    paid: row.paid,
    paymentMethod: row.payment_method,
    paymentReference: row.payment_reference,
    paymentStatus: row.payment_status as PaymentStatus,
    notes: row.notes,
  };
}

function toShipmentRow(s: Shipment): ShipmentRow {
  return {
    id: s.id,
    tracking: s.tracking,
    created: s.created,
    status: s.status,
    mode: s.mode,
    carrier: s.carrier,
    sender: s.sender,
    sender_email: s.senderEmail,
    sender_phone: s.senderPhone,
    origin_street: s.originStreet,
    origin_city: s.originCity,
    origin_region: s.originRegion,
    origin_postal: s.originPostal,
    origin_country: s.originCountry,
    recipient: s.recipient,
    recipient_email: s.recipientEmail,
    recipient_phone: s.recipientPhone,
    destination_street: s.destinationStreet,
    destination_city: s.destinationCity,
    destination_region: s.destinationRegion,
    destination_postal: s.destinationPostal,
    destination_country: s.destinationCountry,
    cargo: s.cargo,
    packages: s.packages,
    weight: s.weight,
    dimensions: s.dimensions,
    pickup: s.pickup,
    estimated: s.estimated,
    custom_fee: s.customFee,
    total: s.total,
    paid: s.paid,
    payment_method: s.paymentMethod,
    payment_reference: s.paymentReference,
    payment_status: s.paymentStatus,
    notes: s.notes,
  };
}

function toUpdate(row: TrackingUpdateRow): TrackingUpdate {
  return {
    id: row.id,
    shipmentId: row.shipment_id,
    status: row.status as ShipmentStatus,
    location: row.location,
    description: row.description,
    timestamp: row.timestamp,
  };
}

function toUpdateRow(u: TrackingUpdate): TrackingUpdateRow {
  return {
    id: u.id,
    shipment_id: u.shipmentId,
    status: u.status,
    location: u.location,
    description: u.description,
    timestamp: u.timestamp,
  };
}

function toDraft(row: EmailDraftRow): EmailDraft {
  return {
    id: row.id,
    shipmentId: row.shipment_id,
    tracking: row.tracking,
    recipient: row.recipient,
    subject: row.subject,
    body: row.body,
    updated: row.updated,
  };
}

function toDraftRow(d: EmailDraft): EmailDraftRow {
  return {
    id: d.id,
    shipment_id: d.shipmentId,
    tracking: d.tracking,
    recipient: d.recipient,
    subject: d.subject,
    body: d.body,
    updated: d.updated,
  };
}

async function seedIfEmpty(client: SupabaseClient, seed: ShipmentStoreState): Promise<void> {
  const { count, error } = await client
    .from('shipments')
    .select('id', { count: 'exact', head: true });
  if (error || (count ?? 0) > 0) return;

  await client.from('shipments').upsert(seed.shipments.map(toShipmentRow));
  await client.from('tracking_updates').upsert(seed.trackingUpdates.map(toUpdateRow));
  await client.from('email_drafts').upsert(seed.drafts.map(toDraftRow));
}

export async function loadSupabaseStore(
  seed: ShipmentStoreState
): Promise<ShipmentStoreState | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    await seedIfEmpty(client, seed);
    const [sRes, uRes, dRes] = await Promise.all([
      client.from('shipments').select('*').order('created_at', { ascending: false }),
      client.from('tracking_updates').select('*').order('timestamp', { ascending: false }),
      client.from('email_drafts').select('*').order('updated', { ascending: false }),
    ]);

    if (sRes.error || uRes.error || dRes.error) {
      console.warn('Supabase read failed:', sRes.error || uRes.error || dRes.error);
      return null;
    }

    return {
      shipments: (sRes.data as ShipmentRow[]).map(toShipment),
      trackingUpdates: (uRes.data as TrackingUpdateRow[]).map(toUpdate),
      drafts: (dRes.data as EmailDraftRow[]).map(toDraft),
    };
  } catch (err) {
    console.warn('Supabase store error:', err);
    return null;
  }
}

export async function upsertSupabaseShipment(
  shipment: Shipment,
  initialUpdate?: TrackingUpdate
): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const { error } = await client.from('shipments').upsert(toShipmentRow(shipment));
  if (error) {
    console.warn('Supabase shipment upsert failed:', error.message);
    return false;
  }

  if (initialUpdate) {
    const { error: updErr } = await client
      .from('tracking_updates')
      .upsert(toUpdateRow(initialUpdate));
    if (updErr) {
      console.warn('Supabase initial tracking update failed:', updErr.message);
      return false;
    }
  }
  return true;
}

export async function deleteSupabaseShipment(id: string): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const { error } = await client.from('shipments').delete().eq('id', id);
  if (error) {
    console.warn('Supabase shipment delete failed:', error.message);
    return false;
  }
  return true;
}

export async function insertSupabaseTrackingUpdate(update: TrackingUpdate): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const { error: uErr } = await client.from('tracking_updates').insert(toUpdateRow(update));
  if (uErr) {
    console.warn('Supabase tracking update insert failed:', uErr.message);
    return false;
  }

  const { error: sErr } = await client
    .from('shipments')
    .update({ status: update.status })
    .eq('id', update.shipmentId);
  if (sErr) {
    console.warn('Supabase shipment status sync failed:', sErr.message);
    return false;
  }
  return true;
}

export async function upsertSupabaseDraft(draft: EmailDraft): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const { error } = await client.from('email_drafts').upsert(toDraftRow(draft));
  if (error) {
    console.warn('Supabase draft upsert failed:', error.message);
    return false;
  }
  return true;
}

export async function deleteSupabaseDraft(id: string): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const { error } = await client.from('email_drafts').delete().eq('id', id);
  if (error) {
    console.warn('Supabase draft delete failed:', error.message);
    return false;
  }
  return true;
}

export async function resetSupabaseDemoStore(seed: ShipmentStoreState): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  await client.from('tracking_updates').delete().neq('id', '');
  await client.from('email_drafts').delete().neq('id', '');
  await client.from('shipments').delete().neq('id', '');
  await client.from('shipments').upsert(seed.shipments.map(toShipmentRow));
  await client.from('tracking_updates').upsert(seed.trackingUpdates.map(toUpdateRow));
  await client.from('email_drafts').upsert(seed.drafts.map(toDraftRow));
  return true;
}
