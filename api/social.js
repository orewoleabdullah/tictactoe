import { readFile } from 'node:fs/promises';
import path from 'node:path';

export default async function handler(request) {
  const host =
    request.headers['x-forwarded-host'] ||
    request.headers.host ||
    'localhost';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;
  const filePath = path.join(process.cwd(), 'dist', 'index.html');
  const html = await readFile(filePath, 'utf8');

  return new Response(html.replaceAll('__OG_BASE_URL__', baseUrl), {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    },
  });
}
