// Limited to site usage measurement. Unknown or malformed regions require an explicit choice.
const optOutRegions = new Set(['US', 'HK', 'JP', 'AU', 'NZ']);

// Revert India to opt-in before the May 2027 DPDP commencement window.
function defaultsOn(country: string) {
  return optOutRegions.has(country) ||
    (country === 'IN' && Date.now() < Date.UTC(2027, 4, 1));
}

type DeploymentContext = {
  production: boolean;
  hostname: string | null;
  country: string | null | undefined;
};

export function pvuvDefaultResponse(headers: Headers, deployment: DeploymentContext): Response {
  const enabled =
    deployment.production &&
    deployment.hostname === 'www.lumagamehub.com' &&
    defaultsOn(deployment.country ?? '') &&
    headers.get('dnt') !== '1' &&
    headers.get('sec-gpc') !== '1';

  return Response.json({ enabled }, { headers: { 'Cache-Control': 'private, no-store' } });
}

export function cloudflarePvuvDefaultResponse(
  request: Request & { cf?: { country?: string } },
  production: boolean,
): Response {
  return pvuvDefaultResponse(request.headers, {
    production,
    hostname: new URL(request.url).hostname,
    country: request.cf?.country,
  });
}
