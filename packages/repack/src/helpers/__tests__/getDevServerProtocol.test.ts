import { getDevServerProtocol } from '../getDevServerProtocol.js';

describe('getDevServerProtocol', () => {
  it('should return https when https options are set', () => {
    expect(getDevServerProtocol({ type: 'https', options: {} })).toBe('https');
  });

  it.each([
    undefined,
    'http',
    'https',
    { type: 'http' },
    { type: 'https' },
  ] as const)(
    'should return http for %j, which the dev server serves over http',
    (server) => {
      expect(getDevServerProtocol(server)).toBe('http');
    }
  );
});
