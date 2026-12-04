export const dynamic = 'force-dynamic';

export function GET(request: Request): Response {
  const enabled =
    process.env.VERCEL_ENV === 'production' &&
    request.headers.get('host') === 'www.lumagamehub.com' &&
    request.headers.get('x-vercel-ip-country') === 'US' &&
    request.headers.get('dnt') !== '1' &&
    request.headers.get('sec-gpc') !== '1';

  return Response.json(
    { enabled },
    {
      headers: { 'Cache-Control': 'private, no-store' },
    }
  );
}
