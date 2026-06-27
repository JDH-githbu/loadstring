import { NextResponse } from 'next/server';
import { getAnalyticsRows } from '@/lib/db';
import { isAuthorized, unauthorizedResponse } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    if (!(await isAuthorized(request))) {
      return unauthorizedResponse();
    }

    const rows = await getAnalyticsRows();
    const links = new Map<string, {
      id: string;
      originalUrl: string;
      createdAt: string;
      totalClicks: number;
      countryCounts: Record<string, number>;
      deviceCounts: Record<string, number>;
    }>();

    for (const row of rows) {
      const link = links.get(row.id) ?? {
        id: row.id,
        originalUrl: row.original_url,
        createdAt: row.created_at,
        totalClicks: 0,
        countryCounts: {},
        deviceCounts: {},
      };

      const clicks = Number(row.total_clicks);
      link.totalClicks += clicks;

      if (clicks > 0) {
        const country = row.country || 'Unknown';
        const device = row.device || 'Unknown';
        link.countryCounts[country] = (link.countryCounts[country] || 0) + clicks;
        link.deviceCounts[device] = (link.deviceCounts[device] || 0) + clicks;
      }

      links.set(row.id, link);
    }

    const analytics = [...links.values()].map((link) => ({
        id: link.id,
        originalUrl: link.originalUrl,
        createdAt: link.createdAt,
        totalClicks: link.totalClicks,
        topCountries: Object.entries(link.countryCounts)
          .map(([country, count]) => ({ country, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5),
        topDevices: Object.entries(link.deviceCounts)
          .map(([device, count]) => ({ device, count }))
          .sort((a, b) => b.count - a.count),
    }));

    return NextResponse.json(analytics);
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
