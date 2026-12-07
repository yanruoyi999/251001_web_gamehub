import { pvuvDefaultResponse } from '@/lib/analytics/pvuv-default';

export const dynamic = 'force-dynamic';

export function GET(request: Request): Response {
  return pvuvDefaultResponse(request.headers, {
    production: process.env.VERCEL_ENV === 'production',
    hostname: request.headers.get('host'),
    country: request.headers.get('x-vercel-ip-country'),
  });
}
