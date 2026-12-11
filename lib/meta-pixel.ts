type PurchaseData = {
  id: string;
  total: number;
  quantity?: number;
};

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

/** Queue one Meta Purchase for an order, deduped across checkout and receipt. */
export function trackPurchase(data: PurchaseData): boolean {
  if (!data.id || !Number.isFinite(data.total) || !window.fbq) return false;

  const marker = `meta-purchase-sent:${data.id}`;
  try {
    if (window.sessionStorage.getItem(marker)) return true;
  } catch {
    // Tracking should still work when browser storage is unavailable.
  }

  try {
    window.fbq(
      'track',
      'Purchase',
      {
        value: data.total,
        currency: 'NPR',
        content_ids: ['visionaire-5'],
        content_type: 'product',
        num_items: data.quantity ?? 1,
      },
      { eventID: data.id },
    );
  } catch {
    return false;
  }

  try {
    window.sessionStorage.setItem(marker, '1');
  } catch {
    // The event has already been queued; storage is only for deduplication.
  }
  return true;
}
