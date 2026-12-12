import {
  formatDestinationLine,
  formatOriginLine,
  getTrackingStage,
  normalizeTrackingCode,
  shipmentRepository,
  STORE_SYNC_EVENT,
  type Shipment,
  type TrackingUpdate,
} from '../data/shipmentRepository';
import { printInvoice, shipmentToInvoiceRecord, toInvoiceEvents } from './invoice';

const STEPS = ['Order created', 'Picked up', 'In transit', 'Out for delivery', 'Delivered'] as const;

function esc(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return map[ch] || ch;
  });
}

function formatDay(value: string): string {
  if (!value) return 'Pending schedule';
  const d = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function formatStamp(value: string): string {
  if (!value) return 'Recently updated';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatMoney(v: string | number): string {
  const n = Number(v);
  return Number.isFinite(n) ? `$${n.toFixed(2)}` : '--';
}

function getToneClass(tone: 'default' | 'success' | 'warning' | 'danger'): string {
  if (tone === 'success') return 'ok';
  if (tone === 'warning' || tone === 'danger') return 'warn';
  return '';
}

export function initTrackingBridge(): () => void {
  let currentActiveCode = '';
  let currentMatchedShipment: Shipment | null = null;
  let currentMatchedUpdates: TrackingUpdate[] = [];

  const el = <T extends HTMLElement = HTMLElement>(id: string): T | null =>
    document.getElementById(id) as T | null;

  const ensureCardActions = () => {
    const darkCard = document.querySelector('.trk-card.trk-dark');
    if (!darkCard) return;
    if (!document.getElementById('trkPrintBtn')) {
      const printBtn = document.createElement('button');
      printBtn.type = 'button';
      printBtn.id = 'trkPrintBtn';
      printBtn.className = 'trk-help';
      printBtn.style.cssText =
        'background:none;border:0;padding:0;cursor:pointer;display:inline-flex;align-items:center;gap:6px;margin-right:18px;font:inherit;';
      printBtn.innerHTML = 'Print waybill &amp; invoice <span aria-hidden="true">&#8599;</span>';
      printBtn.addEventListener('click', () => {
        if (currentMatchedShipment) {
          printInvoice(
            shipmentToInvoiceRecord(currentMatchedShipment),
            toInvoiceEvents(currentMatchedUpdates)
          );
        }
      });
      const helpLink = darkCard.querySelector('.trk-help');
      if (helpLink && helpLink.parentNode) {
        helpLink.parentNode.insertBefore(printBtn, helpLink);
      } else {
        darkCard.appendChild(printBtn);
      }
    }
  };

  const track = (raw: string) => {
    const n = normalizeTrackingCode(raw);
    currentActiveCode = n;
    const emptyEl = el('trkEmpty');
    const errEl = el('trkError');
    const resEl = el('trkResult');
    if (emptyEl) emptyEl.hidden = true;
    if (errEl) errEl.hidden = true;
    if (resEl) resEl.hidden = true;

    if (!n) {
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    const store = shipmentRepository.loadAll();
    const shipment = store.shipments.find((s) => normalizeTrackingCode(s.tracking) === n);

    if (!shipment) {
      currentMatchedShipment = null;
      currentMatchedUpdates = [];
      if (errEl) errEl.hidden = false;
      return;
    }

    const updates = store.trackingUpdates
      .filter((u) => u.shipmentId === shipment.id)
      .sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')));

    currentMatchedShipment = shipment;
    currentMatchedUpdates = updates;

    const stage = getTrackingStage(shipment.status);
    const latest = updates[0];
    const fromPlace = formatOriginLine(shipment);
    const toPlace = formatDestinationLine(shipment);

    const headline =
      shipment.status === 'Delivered'
        ? `Delivered in ${shipment.destinationCity || 'destination'}`
        : latest && latest.location
          ? `${shipment.status} · ${latest.location}`
          : `Heading to ${shipment.destinationCity || 'destination'}`;

    const note =
      (latest && latest.description) ||
      shipment.notes ||
      `Active ${shipment.mode} freight corridor operated by ${shipment.carrier || 'Haultrex Logistics'}.`;

    const etaText =
      shipment.status === 'Delivered'
        ? `Delivered ${formatDay(shipment.estimated || shipment.created)}`
        : formatDay(shipment.estimated);

    const updText = latest ? formatStamp(latest.timestamp) : formatDay(shipment.created);

    const rNum = el('rNum');
    const rBadge = el('rBadge');
    const rHead = el('rHead');
    const rNote = el('rNote');
    const rEta = el('rEta');
    const rUpd = el('rUpd');
    const rFrom = el('rFrom');
    const rTo = el('rTo');
    const rSteps = el('rSteps');
    const rTimeline = el('rTimeline');
    const rDetails = el('rDetails');
    const rFill = el('rFill');
    const rDot = el('rDot');

    if (rNum) rNum.textContent = shipment.tracking;
    if (rBadge) {
      rBadge.textContent = shipment.status;
      rBadge.className = `trk-badge ${getToneClass(stage.tone)}`.trim();
    }
    if (rHead) rHead.textContent = headline;
    if (rNote) rNote.textContent = note;
    if (rEta) rEta.textContent = etaText;
    if (rUpd) rUpd.textContent = updText;
    if (rFrom) rFrom.textContent = fromPlace;
    if (rTo) rTo.textContent = toPlace;

    if (rSteps) {
      rSteps.innerHTML = STEPS.map((s, i) => {
        const c =
          i < stage.step || shipment.status === 'Delivered'
            ? 'done'
            : i === stage.step
              ? 'cur'
              : '';
        return `<div class="trk-step ${c}" role="listitem"><div class="trk-dot">${c === 'done' ? '&#10003;' : i + 1}</div><div class="trk-step-name">${esc(s)}</div></div>`;
      }).join('');
    }

    if (rTimeline) {
      const timelineItems = updates.length
        ? updates
        : [
            {
              status: shipment.status,
              location: fromPlace,
              description: shipment.notes || 'Shipment registered in operations desk.',
              timestamp: shipment.created,
            },
          ];
      rTimeline.innerHTML = timelineItems
        .map(
          (ev, i) =>
            `<li class="trk-ev${i === 0 ? ' first' : ''}"><span class="trk-ev-dot"></span><div><div class="trk-ev-t">${esc(`${ev.status} — ${ev.location}`)}</div><div class="trk-ev-m">${esc(ev.description || ev.status)} &middot; ${esc(formatStamp(ev.timestamp))}</div></div></li>`
        )
        .join('');
    }

    if (rDetails) {
      const det: [string, string][] = [
        ['From', fromPlace],
        ['To', toPlace],
        ['Service', `${shipment.mode || 'Standard'} freight`],
        ['Carrier', shipment.carrier || 'Haultrex Logistics'],
        ['Cargo', shipment.cargo || 'Freight consignment'],
        ['Weight', shipment.weight || 'TBD'],
        ['Pieces', `${shipment.packages || '1'} pkg`],
        ['Payment', `${shipment.paymentStatus || 'Pending'} · ${formatMoney(shipment.total)}`],
        ['Reference', shipment.paymentReference || shipment.tracking],
      ];
      rDetails.innerHTML = det
        .map((x) => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`)
        .join('');
    }

    ensureCardActions();
    if (resEl) resEl.hidden = false;
    if (rFill) rFill.style.width = '0';
    if (rDot) rDot.style.left = '0';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (rFill) rFill.style.width = `${stage.pct}%`;
        if (rDot) rDot.style.left = `${stage.pct}%`;
      });
    });

    try {
      const url = new URL(window.location.href);
      url.searchParams.set('code', shipment.tracking);
      url.hash = `#${shipment.tracking}`;
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch {
      // Ignore history errors
    }
  };

  const syncSampleChips = () => {
    const hint = document.querySelector('.trk-hint');
    if (!hint) return;
    const store = shipmentRepository.loadAll();
    const codes = store.shipments.slice(0, 5).map((s) => s.tracking);
    if (!codes.length) return;
    hint.innerHTML = `Try a sample: ${codes
      .map(
        (code) =>
          `<button type="button" class="trk-chip" data-n="${esc(code)}">${esc(code)}</button>`
      )
      .join('')}`;
    hint.querySelectorAll<HTMLButtonElement>('.trk-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-n') || '';
        const input = el<HTMLInputElement>('trkInput');
        if (input) input.value = code;
        track(code);
        el('trkResult')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };

  shipmentRepository.loadAll();
  void shipmentRepository.syncFromServer();
  syncSampleChips();

  const form = el<HTMLFormElement>('trkForm');
  const onSubmit = (e: Event) => {
    e.preventDefault();
    const input = el<HTMLInputElement>('trkInput');
    track(input ? input.value : '');
  };
  form?.addEventListener('submit', onSubmit);

  const params = new URLSearchParams(window.location.search);
  const queryCode = params.get('code');
  const hashCode = decodeURIComponent((window.location.hash || '').slice(1));
  const initial = queryCode || hashCode;
  if (initial) {
    const input = el<HTMLInputElement>('trkInput');
    if (input) input.value = initial;
    track(initial);
  }

  const onSync = () => {
    syncSampleChips();
    if (currentActiveCode) track(currentActiveCode);
  };
  window.addEventListener('storage', onSync);
  window.addEventListener(STORE_SYNC_EVENT, onSync);

  return () => {
    form?.removeEventListener('submit', onSubmit);
    window.removeEventListener('storage', onSync);
    window.removeEventListener(STORE_SYNC_EVENT, onSync);
  };
}
