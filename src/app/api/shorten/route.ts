import { NextResponse } from 'next/server';
import { createLink, linkExists } from '@/lib/db';
import { getCloudflareEnv } from '@/lib/cloudflare';
import { isAuthorized, unauthorizedResponse } from '@/lib/auth';

function createShortCode() {
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function POST(req: Request) {
  try {
    if (!(await isAuthorized(req))) {
      return unauthorizedResponse();
    }

    const { url, robloxOnly } = await req.json();

    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
    }

    let validUrl = url;
    if (!validUrl.startsWith('http://') && !validUrl.startsWith('https://')) {
      validUrl = 'https://' + validUrl;
    }

    // Basic URL validation
    try {
      new URL(validUrl);
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }

    // Generate a unique 6-character short code
    let shortCode = '';
    let isUnique = false;

    while (!isUnique) {
      shortCode = createShortCode();
      if (!(await linkExists(shortCode))) isUnique = true;
    }

    await createLink(shortCode, validUrl, Boolean(robloxOnly));

    const configuredOrigin = getCloudflareEnv().APP_ORIGIN;
    const origin = configuredOrigin || new URL(req.url).origin;

    return NextResponse.json({
      shortUrl: `${origin}/${shortCode}`,
      originalUrl: validUrl,
    });
  } catch (error) {
    console.error('Error shortening url:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
