import type { CurrencyCode, CurrencyRate } from '../types';

export function formatCurrencyPrice(
  amountPkr: number,
  currency: CurrencyCode,
  rates: CurrencyRate[]
): string {
  const rateObj = rates.find((r) => r.code === currency) || {
    code: 'PKR' as CurrencyCode,
    symbol: 'Rs.',
    rate_from_pkr: 1,
  };
  const converted = amountPkr * rateObj.rate_from_pkr;

  if (currency === 'PKR') {
    return `Rs. ${Math.round(converted).toLocaleString('en-PK')}`;
  }
  return `${rateObj.symbol} ${converted.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function isSafeUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digitsOnly = whatsappNumber.replace(/[^0-9]/g, '') || '923208604933';
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(message)}`;
}

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ZYT-${year}-${rand}`;
}

/**
 * Strips disallowed tags, event handlers, and unsafe URLs before rendering rich blog HTML.
 */
export function sanitizeHtml(dirtyHtml: string): string {
  if (!dirtyHtml) return '';
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return dirtyHtml.replace(/<[^>]+>/g, '');
  }

  const allowedTags = new Set([
    'P',
    'H2',
    'H3',
    'H4',
    'STRONG',
    'B',
    'EM',
    'I',
    'U',
    'UL',
    'OL',
    'LI',
    'BLOCKQUOTE',
    'A',
    'BR',
  ]);

  const parser = new DOMParser();
  const doc = parser.parseFromString(dirtyHtml, 'text/html');

  const cleanNode = (node: Node): void => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement;
        if (!allowedTags.has(el.tagName)) {
          if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'IFRAME') {
            el.remove();
            continue;
          }
          // Unwrap unknown formatting tags while keeping their text/safe children
          const fragment = doc.createDocumentFragment();
          while (el.firstChild) {
            fragment.appendChild(el.firstChild);
          }
          cleanNode(fragment);
          el.replaceWith(fragment);
          continue;
        }

        // Remove all attributes except safe href on <a>
        const attrs = Array.from(el.attributes);
        for (const attr of attrs) {
          if (el.tagName === 'A' && attr.name === 'href') {
            if (!isSafeUrl(attr.value)) {
              el.removeAttribute('href');
            } else {
              el.setAttribute('rel', 'noopener noreferrer');
              el.setAttribute('target', '_blank');
            }
          } else {
            el.removeAttribute(attr.name);
          }
        }
        cleanNode(el);
      } else if (child.nodeType === Node.COMMENT_NODE) {
        child.remove();
      }
    }
  };

  cleanNode(doc.body);
  return doc.body.innerHTML;
}
