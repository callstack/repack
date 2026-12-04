import type { FastifyRequest } from 'fastify';

/**
 * Whether a request to a side-effecting devtools endpoint should be allowed.
 *
 * These endpoints are called by the React Native app (native HTTP client,
 * which sends no `Origin`/`Sec-Fetch-*` headers) and by the debugger frontend
 * served from the dev server itself (same origin). Requests coming from other
 * websites open in the developer's browser must be rejected, otherwise any page
 * could trigger them cross-site (CSRF) using CORS-simple requests.
 */
export function isAllowedDevToolsRequest(request: FastifyRequest): boolean {
  const secFetchSite = request.headers['sec-fetch-site'];
  if (typeof secFetchSite === 'string') {
    // 'none' is a user-initiated navigation (e.g. typing the URL).
    return secFetchSite === 'same-origin' || secFetchSite === 'none';
  }

  const origin = request.headers.origin;
  if (typeof origin === 'string') {
    // Fallback for browsers without Fetch Metadata support.
    try {
      return new URL(origin).host === request.headers.host;
    } catch {
      return false;
    }
  }

  // Non-browser clients (React Native app, CLI tools) don't send these headers.
  return true;
}

// `open` passes the target to the OS opener; on Windows it is embedded in a
// double-quoted PowerShell string, where `$` and backtick are interpreted.
const UNSAFE_URL_CHARS = /[$`"]/;

/**
 * Validate a URL before handing it to the OS opener.
 * Only plain http(s) URLs are allowed, local paths and other schemes are not.
 *
 * @returns Normalized URL or `null` when the URL is not allowed.
 */
export function validateURLForOpen(url: unknown): string | null {
  if (typeof url !== 'string') return null;

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return null;
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return null;
  }

  if (UNSAFE_URL_CHARS.test(parsedUrl.href)) {
    return null;
  }

  return parsedUrl.href;
}
