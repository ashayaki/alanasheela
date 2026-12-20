import { NextRequest, NextResponse } from 'next/server';
import { ASC_PRODUCTS, getProductMuse } from '@/data/asc-products';

const BASE_URL = 'https://www.alanasheela.shop';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const limitParam = Number(searchParams.get('limit') || '6');
  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 24) : 6;
  const museFilter = (searchParams.get('muse') || '').toLowerCase();
  const categoryFilter = (searchParams.get('category') || '').toLowerCase();
  const platformFilter = (searchParams.get('platform') || '').toLowerCase();

  let list = ASC_PRODUCTS.map((p) => ({
    product: p,
    muse: getProductMuse(p),
  }));

  if (museFilter === 'erika') {
    list = list.filter((item) => item.muse === 'erika' || item.muse === 'both');
  } else if (museFilter === 'lala') {
    list = list.filter((item) => item.muse === 'lala' || item.muse === 'both');
  }

  if (categoryFilter && categoryFilter !== 'all') {
    list = list.filter((item) => item.product.category === categoryFilter);
  }

  if (platformFilter) {
    list = list.filter((item) =>
      item.product.platforms.includes(platformFilter as 'shopee' | 'tiktok' | 'amazon' | 'aliexpress')
    );
  }

  // Prioritize freshest curated items (items with Pinterest Full Look / newest additions first)
  const prioritized = [
    ...list.filter((item) => Boolean(item.product.pinterestPinId)).reverse(),
    ...list.filter((item) => !item.product.pinterestPinId).reverse(),
  ].slice(0, limit);

  const items = prioritized.map(({ product, muse }) => ({
    id: product.id,
    name: product.name,
    category: product.category,
    categoryLabel: product.categoryLabel,
    badge: product.badge || product.marketplaceName,
    rating: product.rating,
    soldCount: product.soldCount,
    marketplaceName: product.marketplaceName,
    platforms: product.platforms,
    muse,
    hasFullLook: Boolean(product.pinterestPinId || product.fullLookImage),
    imageUrl: product.image.startsWith('http') ? product.image : `${BASE_URL}${product.image}`,
    shopUrl: `${BASE_URL}/?product=${encodeURIComponent(product.id)}`,
  }));

  return NextResponse.json(
    {
      success: true,
      brand: 'ASC — Lala & Erika Style Picks',
      siteUrl: BASE_URL,
      totalCatalog: ASC_PRODUCTS.length,
      count: items.length,
      items,
    },
    { headers: CORS_HEADERS }
  );
}
