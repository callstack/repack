import type { DevServerOptions } from '@callstack/repack-dev-server';

/**
 * Get the protocol the dev server really uses. It falls back to HTTP when
 * HTTPS is set without any `options`.
 */
export function getDevServerProtocol(
  server: DevServerOptions['server']
): 'http' | 'https' {
  return typeof server === 'object' && server.type === 'https' && server.options
    ? 'https'
    : 'http';
}
