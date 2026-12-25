import type { ASCProduct } from '@/data/asc-products';
import { getProductMuse } from '@/data/asc-products';

export const GA_MEASUREMENT_ID = 'G-9H6ZLRGKDC';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (
      command: 'config' | 'event' | 'js' | 'set',
      targetIdOrAction: string | Date,
      params?: Record<string, unknown>
    ) => void;
  }
}

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean | undefined>
) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', eventName, params);
  } catch {
    // Ignore analytics errors so user interactions are never affected
  }
}

function getMuseLabel(product: ASCProduct): string {
  const muse = getProductMuse(product);
  if (muse === 'both') return 'Lala & Erika';
  if (muse === 'erika') return 'Erika Pick';
  return 'Lala Pick';
}

export function trackViewProduct(
  product: ASCProduct,
  viewMode: 'product' | 'look' = 'product'
) {
  trackEvent('view_item', {
    item_id: product.id,
    item_name: product.name,
    item_category: product.categoryLabel,
    item_brand: getMuseLabel(product),
    marketplace: product.marketplaceName,
    view_mode: viewMode,
  });
}

export function trackAffiliateClick(params: {
  id: string;
  name: string;
  category: string;
  marketplace: string;
  url: string;
  source: 'catalog_card' | 'product_modal' | 'wishlist_drawer' | 'mix_match';
}) {
  trackEvent('affiliate_click', {
    item_id: params.id,
    item_name: params.name,
    item_category: params.category,
    marketplace: params.marketplace,
    click_source: params.source,
    outbound_url: params.url,
  });
}

export function trackWishlistToggle(
  product: ASCProduct,
  action: 'add' | 'remove'
) {
  trackEvent(action === 'add' ? 'add_to_wishlist' : 'remove_from_wishlist', {
    item_id: product.id,
    item_name: product.name,
    item_category: product.categoryLabel,
    item_brand: getMuseLabel(product),
    marketplace: product.marketplaceName,
  });
}

export function trackCategoryFilter(category: string, subCategory: string = 'all') {
  trackEvent('select_category', {
    category_id: category,
    subcategory_id: subCategory,
  });
}

export function trackTabSwitch(tab: 'catalog' | 'mix-match') {
  trackEvent('select_tab', {
    tab_name: tab,
  });
}
