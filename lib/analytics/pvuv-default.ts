type DeploymentContext = {
  production: boolean;
  hostname: string | null;
  country: string | null | undefined;
};

export function pvuvDefaultResponse(headers: Headers, deployment: DeploymentContext): Response {
  const enabled =
    deployment.production &&
    deployment.hostname === 'www.lumagamehub.com' &&
    deployment.country === 'US' &&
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
