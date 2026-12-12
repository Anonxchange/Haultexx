import { generateTrackingNumber, shipmentRepository } from '../data/shipmentRepository';

export function initContactBridge(): () => void {
  void shipmentRepository.syncFromServer();
  const form = document.getElementById('wf-form-Contact-Form') as HTMLFormElement | null;
  const newsletter = document.getElementById('email-form') as HTMLFormElement | null;

  const onContactSubmit = (e: Event) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!form) return;

    const getVal = (id: string) =>
      ((document.getElementById(id) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)
        ?.value || '').trim();

    const name = getVal('name');
    const company = getVal('Company');
    const email = getVal('email');
    const phone = getVal('Phone');
    const service = getVal('Select-Field') || 'Freight quote';
    const notes = getVal('Text-Field');

    const tracking = generateTrackingNumber(shipmentRepository.loadAll().shipments);
    shipmentRepository.createQuoteShipment({
      trackingNumber: tracking,
      service,
      company: company || name || 'New Quote Request',
      contactName: name || company || email || 'Client',
      email,
      phone,
      cargoNotes: notes,
    });

    const wrapper = form.closest('.w-form');
    const doneEl = wrapper?.querySelector('.w-form-done') as HTMLElement | null;
    const failEl = wrapper?.querySelector('.w-form-fail') as HTMLElement | null;
    form.style.display = 'none';
    if (failEl) failEl.style.display = 'none';
    if (doneEl) {
      doneEl.style.display = 'block';
      doneEl.innerHTML = `<div>Thank you! Your request has been logged in our dispatch desk with tracking reference <strong>${tracking}</strong>. <a href="/tracking?code=${encodeURIComponent(tracking)}" style="text-decoration:underline;color:inherit;margin-left:6px;">Track shipment &rarr;</a></div>`;
    }
  };

  const onNewsletterSubmit = (e: Event) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!newsletter) return;
    const wrapper = newsletter.closest('.w-form');
    const doneEl = wrapper?.querySelector('.w-form-done') as HTMLElement | null;
    const failEl = wrapper?.querySelector('.w-form-fail') as HTMLElement | null;
    newsletter.style.display = 'none';
    if (failEl) failEl.style.display = 'none';
    if (doneEl) doneEl.style.display = 'block';
  };

  form?.addEventListener('submit', onContactSubmit, true);
  newsletter?.addEventListener('submit', onNewsletterSubmit, true);

  return () => {
    form?.removeEventListener('submit', onContactSubmit, true);
    newsletter?.removeEventListener('submit', onNewsletterSubmit, true);
  };
}
