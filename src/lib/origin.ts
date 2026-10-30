import { headers } from "next/headers";

const FALLBACK =
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  "http://localhost:3000";

/**
 * Scheme implied by the host: local dev is plain http, every deployed
 * environment (preview, production, custom domain) is https.
 * Only the Host header is trusted — forwarded headers can arrive spoofed
 * from a client, and a poisoned origin would end up in sitemap/robots and
 * in Stripe's post-payment redirects.
 */
function originFor(host: string | null | undefined): string | null {
  if (!host) return null;
  const hostname = host.trim().split(",")[0];
  if (!hostname) return null;
  const local = /^(localhost|127\.|0\.0\.0\.0|\[::1\])/i.test(hostname);
  return `${local ? "http" : "https"}://${hostname}`;
}

/**
 * Public origin of the current request.
 *
 * NEXT_PUBLIC_* values are inlined at build time, so a static route would
 * permanently carry whatever origin (usually http://localhost:3000) the build
 * happened to run with. Deployed URLs therefore come from the request, with
 * the environment only as a fallback for build-time evaluation.
 */
export async function requestOrigin(): Promise<string> {
  try {
    const origin = originFor((await headers()).get("host"));
    if (origin) return origin;
  } catch {
    // not inside a request scope — fall through to the environment
  }
  return FALLBACK;
}

/** Same, for route handlers that already hold the incoming Request. */
export function originFromRequest(req: Request): string {
  return originFor(req.headers.get("host")) ?? new URL(req.url).origin;
}
