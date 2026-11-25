import { site } from '@/config/site';

/** Thousands-separated placeholder figure, prefixed with the configured symbol. */
export function money(amount: number, currency: string = site.currency): string {
  return currency + String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function fromPrice(amount: number | null): string {
  return amount === null ? 'Quote' : `from ${money(amount)}`;
}
