import { NextResponse } from 'next/server';

export interface EytversePost {
  id: string;
  title: string;
  url: string;
  summary: string;
  published: string;
  thumbnail: string | null;
  category: string;
}

interface BloggerEntry {
  id?: { $t?: string };
  title?: { $t?: string };
  summary?: { $t?: string };
  content?: { $t?: string };
  published?: { $t?: string };
  link?: Array<{ rel?: string; href?: string }>;
  category?: Array<{ term?: string }>;
  'media$thumbnail'?: { url?: string };
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function upgradeBloggerThumb(url: string | undefined): string | null {
  if (!url) return null;
  return url
    .replace(/\/s\d+(-c)?\//, '/w640-h400-c/')
    .replace(/=s\d+(-c)?$/, '=w640-h400-c');
}

function extractFirstImg(html: string): string | null {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match?.[1] || null;
}

export async function GET() {
  const feedUrl = 'https://www.eytverse.site/feeds/posts/default?alt=json&max-results=3';

  try {
    const res = await fetch(feedUrl, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(6500),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    const entries: BloggerEntry[] = data?.feed?.entry || [];

    const posts: EytversePost[] = entries.slice(0, 3).map((entry, idx) => {
      const altLink =
        entry.link?.find((l) => l.rel === 'alternate')?.href || 'https://www.eytverse.site/';
      const rawHtml = entry.summary?.$t || entry.content?.$t || '';
      const plain = stripHtml(rawHtml);
      const summary = plain.length > 135 ? `${plain.slice(0, 132).trim()}…` : plain;
      const thumb =
        upgradeBloggerThumb(entry['media$thumbnail']?.url) || extractFirstImg(rawHtml);
      const category = entry.category?.[0]?.term || 'EYTverse';

      return {
        id: entry.id?.$t || `eyt-post-${idx}`,
        title: entry.title?.$t || 'Eksplorasi Terbaru di EYTverse',
        url: altLink,
        summary,
        published: entry.published?.$t || '',
        thumbnail: thumb,
        category,
      };
    });

    return NextResponse.json(
      {
        success: true,
        siteUrl: 'https://www.eytverse.site/',
        posts,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1200',
        },
      }
    );
  } catch {
    // Graceful fallback if upstream Blogger feed is temporarily unreachable
    return NextResponse.json(
      {
        success: false,
        siteUrl: 'https://www.eytverse.site/',
        posts: [],
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=120',
        },
      }
    );
  }
}
