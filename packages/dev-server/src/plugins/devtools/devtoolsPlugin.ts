import type { FastifyInstance, onRequestAsyncHookHandler } from 'fastify';
import fastifyPlugin from 'fastify-plugin';
import launchEditor from 'launch-editor';
import open from 'open';
import type { Server } from '../../types.js';
import {
  isAllowedDevToolsRequest,
  validateURLForOpen,
} from './requestGuards.js';

interface OpenURLRequestBody {
  url: string;
}

interface OpenStackFrameRequestBody {
  file: string;
  lineNumber: number;
}

function parseRequestBody<T>(body: unknown): T {
  if (typeof body === 'object') return body as T;
  if (typeof body === 'string') return JSON.parse(body) as T;
  throw new Error(`Unsupported body type: ${typeof body}`);
}

async function devtoolsPlugin(
  instance: FastifyInstance,
  { delegate }: { delegate: Server.Delegate }
) {
  // Reject cross-site requests to side-effecting endpoints (CSRF protection).
  const rejectCrossSiteRequests: onRequestAsyncHookHandler = async (
    request,
    reply
  ) => {
    if (isAllowedDevToolsRequest(request)) return;
    request.log.warn(
      `Blocked cross-site request to ${request.url} from ${request.headers.origin ?? 'unknown origin'}`
    );
    return reply.code(403).send('Forbidden');
  };

  // reference implementation in `@react-native-community/cli-server-api`:
  // https://github.com/react-native-community/cli/blob/46436a12478464752999d34ed86adf3212348007/packages/cli-server-api/src/openURLMiddleware.ts
  instance.route({
    method: ['POST'],
    url: '/open-url',
    onRequest: rejectCrossSiteRequests,
    handler: async (request, reply) => {
      const { url } = parseRequestBody<OpenURLRequestBody>(request.body);
      const validatedUrl = validateURLForOpen(url);
      if (!validatedUrl) {
        reply.code(400).send('Invalid URL');
        return;
      }
      await open(validatedUrl);
      reply.send('OK');
    },
  });

  // reference implementation in `@react-native-community/cli-server-api`:
  // https://github.com/react-native-community/cli/blob/46436a12478464752999d34ed86adf3212348007/packages/cli-server-api/src/openStackFrameMiddleware.ts
  instance.route({
    method: ['POST'],
    url: '/open-stack-frame',
    onRequest: rejectCrossSiteRequests,
    handler: async (request, reply) => {
      const { file, lineNumber } = parseRequestBody<OpenStackFrameRequestBody>(
        request.body
      );
      const openedRemotely = await delegate.devTools?.openStackFrame?.(
        file,
        lineNumber
      );
      if (!openedRemotely) {
        const filepath = delegate.devTools?.resolveProjectPath(file) ?? file;
        launchEditor(`${filepath}:${lineNumber}`, process.env.REACT_EDITOR);
      }
      reply.send('OK');
    },
  });

  instance.route({
    method: ['GET', 'POST', 'PUT'],
    url: '/reload',
    onRequest: rejectCrossSiteRequests,
    handler: (_request, reply) => {
      instance.wss.messageServer.broadcast('reload');
      reply.send('OK');
    },
  });
}

export default fastifyPlugin(devtoolsPlugin, {
  name: 'devtools-plugin',
  dependencies: ['wss-plugin'],
});
