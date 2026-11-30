import Fastify, { type FastifyInstance } from 'fastify';
import fastifyPlugin from 'fastify-plugin';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Server } from '../../../types.js';
import devtoolsPlugin from '../devtoolsPlugin.js';
import { validateURLForOpen } from '../requestGuards.js';

const { openMock, launchEditorMock } = vi.hoisted(() => ({
  openMock: vi.fn(),
  launchEditorMock: vi.fn(),
}));

vi.mock('open', () => ({ default: openMock }));
vi.mock('launch-editor', () => ({ default: launchEditorMock }));

const HOST = 'localhost:8081';

async function createInstance() {
  const broadcast = vi.fn();
  const instance = Fastify();
  await instance.register(
    fastifyPlugin(
      async (i) => {
        i.decorate('wss', { messageServer: { broadcast } } as any);
      },
      { name: 'wss-plugin' }
    )
  );
  const delegate = {
    devTools: { resolveProjectPath: (file: string) => `/project/${file}` },
  } as unknown as Server.Delegate;
  await instance.register(devtoolsPlugin, { delegate });
  await instance.ready();
  return { instance, broadcast };
}

describe('devtoolsPlugin', () => {
  let instance: FastifyInstance;
  let broadcast: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    ({ instance, broadcast } = await createInstance());
  });

  afterEach(async () => {
    await instance.close();
    vi.clearAllMocks();
  });

  describe('requests from the React Native app (no browser headers)', () => {
    it('opens URL in browser', async () => {
      const res = await instance.inject({
        method: 'POST',
        url: '/open-url',
        headers: { host: HOST, 'content-type': 'application/json' },
        payload: { url: 'https://reactnative.dev/docs' },
      });
      expect(res.statusCode).toBe(200);
      expect(openMock).toHaveBeenCalledWith('https://reactnative.dev/docs');
    });

    it('opens stack frame in editor (application/json)', async () => {
      const res = await instance.inject({
        method: 'POST',
        url: '/open-stack-frame',
        headers: { host: HOST, 'content-type': 'application/json' },
        payload: { file: 'src/App.tsx', lineNumber: 12 },
      });
      expect(res.statusCode).toBe(200);
      expect(launchEditorMock).toHaveBeenCalledWith(
        '/project/src/App.tsx:12',
        process.env.REACT_EDITOR
      );
    });

    it('opens stack frame in editor (text/plain, older RN)', async () => {
      const res = await instance.inject({
        method: 'POST',
        url: '/open-stack-frame',
        headers: { host: HOST, 'content-type': 'text/plain' },
        payload: JSON.stringify({ file: 'src/App.tsx', lineNumber: 3 }),
      });
      expect(res.statusCode).toBe(200);
      expect(launchEditorMock).toHaveBeenCalledTimes(1);
    });

    it('reloads app via GET/POST/PUT', async () => {
      for (const method of ['GET', 'POST', 'PUT'] as const) {
        const res = await instance.inject({
          method,
          url: '/reload',
          headers: { host: HOST },
        });
        expect(res.statusCode).toBe(200);
      }
      expect(broadcast).toHaveBeenCalledTimes(3);
    });
  });

  describe('requests from browsers', () => {
    it('allows same-origin requests (debugger frontend)', async () => {
      const res = await instance.inject({
        method: 'POST',
        url: '/open-stack-frame',
        headers: {
          host: HOST,
          origin: `http://${HOST}`,
          'sec-fetch-site': 'same-origin',
          'content-type': 'application/json',
        },
        payload: { file: 'src/App.tsx', lineNumber: 1 },
      });
      expect(res.statusCode).toBe(200);
      expect(launchEditorMock).toHaveBeenCalledTimes(1);
    });

    it('allows direct navigation to /reload', async () => {
      const res = await instance.inject({
        method: 'GET',
        url: '/reload',
        headers: { host: HOST, 'sec-fetch-site': 'none' },
      });
      expect(res.statusCode).toBe(200);
      expect(broadcast).toHaveBeenCalledTimes(1);
    });

    it('allows matching Origin when Fetch Metadata is unavailable', async () => {
      const res = await instance.inject({
        method: 'POST',
        url: '/reload',
        headers: { host: HOST, origin: `http://${HOST}` },
      });
      expect(res.statusCode).toBe(200);
    });

    it.each(['cross-site', 'same-site'])(
      'rejects %s requests to all endpoints',
      async (secFetchSite) => {
        const headers = {
          host: HOST,
          origin: 'http://evil.com',
          'sec-fetch-site': secFetchSite,
          'content-type': 'text/plain',
        };
        const responses = await Promise.all([
          instance.inject({
            method: 'POST',
            url: '/open-url',
            headers,
            payload: JSON.stringify({ url: 'file:///tmp/evil.command' }),
          }),
          instance.inject({
            method: 'POST',
            url: '/open-stack-frame',
            headers,
            payload: JSON.stringify({ file: '/etc/passwd', lineNumber: 1 }),
          }),
          instance.inject({ method: 'GET', url: '/reload', headers }),
        ]);
        for (const res of responses) expect(res.statusCode).toBe(403);
        expect(openMock).not.toHaveBeenCalled();
        expect(launchEditorMock).not.toHaveBeenCalled();
        expect(broadcast).not.toHaveBeenCalled();
      }
    );

    it('rejects mismatched Origin when Fetch Metadata is unavailable', async () => {
      const res = await instance.inject({
        method: 'POST',
        url: '/open-url',
        headers: {
          host: HOST,
          origin: 'http://localhost:3000',
          'content-type': 'text/plain',
        },
        payload: JSON.stringify({ url: 'https://example.com' }),
      });
      expect(res.statusCode).toBe(403);
      expect(openMock).not.toHaveBeenCalled();
    });
  });

  it('rejects non-http URLs in /open-url', async () => {
    const res = await instance.inject({
      method: 'POST',
      url: '/open-url',
      headers: { host: HOST, 'content-type': 'application/json' },
      payload: { url: '/Users/dev/Downloads/evil.command' },
    });
    expect(res.statusCode).toBe(400);
    expect(openMock).not.toHaveBeenCalled();
  });
});

describe('validateURLForOpen', () => {
  it.each([
    'http://localhost:8081/debugger-ui',
    'https://reactnative.dev/docs/getting-started?x=1#section',
    'https://example.com/path%20with%20spaces',
  ])('accepts %s', (url) => {
    expect(validateURLForOpen(url)).toBe(new URL(url).href);
  });

  it.each([
    'file:///tmp/evil.command',
    '/Users/dev/Downloads/evil.command',
    'C:\\Users\\dev\\Downloads\\evil.bat',
    'smb://attacker/share',
    'evilscheme://payload',
    'javascript:alert(1)',
    'https://example.com/$(calc)',
    `";Set-Content -Path "$env:TEMP\\poc.txt" -Value 'RCE';"`,
    'https://example.com/?q=`calc`',
    'not a url',
    42,
    undefined,
  ])('rejects %s', (url) => {
    expect(validateURLForOpen(url)).toBeNull();
  });
});
