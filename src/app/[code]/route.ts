import { NextResponse } from 'next/server';
import { getLinkById, logClick } from '@/lib/db';
import { UAParser } from 'ua-parser-js';

export async function GET(request: Request, props: { params: Promise<{ code: string }> }) {
  const params = await props.params;
  const { code } = params;

  if (!code) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const link = await getLinkById(code);

  if (!link) {
    return new NextResponse('Not Found', { status: 404 });
  }

  // Parse headers for analytics
  const headers = request.headers;
  const userAgent = headers.get('user-agent') || '';

  const country = headers.get('cf-ipcountry') || 'Unknown';

  const userAgentLower = userAgent.toLowerCase();
  
  // Enforce Roblox-only access if the link requires it
  if (link.roblox_only && !userAgentLower.includes('roblox')) {
    return new NextResponse('Access Denied: This link can only be executed via Roblox loadstring.', { status: 403 });
  }

  // Determine Device
  const parser = new UAParser(userAgent);
  const deviceType = parser.getDevice().type || 'Desktop'; // e.g., 'mobile', 'tablet', etc.
  const osName = parser.getOS().name || 'Unknown OS';
  const device = `${deviceType} - ${osName}`;

  // Log click asynchronously (we don't need to await this to redirect the user)
  // But Next.js might kill the function if we don't await, so we await it.
  await logClick(link.id, country, device);

  // Redirect to original URL
  return NextResponse.redirect(link.original_url, 301);
}
