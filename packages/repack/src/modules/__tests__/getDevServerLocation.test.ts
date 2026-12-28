describe('getDevServerLocation', () => {
  afterEach(() => {
    jest.resetModules();
  });

  it.each([
    ['http', 'ws://localhost:8081'],
    ['https', 'wss://localhost:8081'],
  ])('should match the WebSocket protocol to %s', (protocol, expected) => {
    Object.assign(globalThis, {
      __PUBLIC_PROTOCOL__: protocol,
      __PUBLIC_HOST__: 'localhost',
      __PUBLIC_PORT__: 8081,
    });

    const { getDevServerLocation } = require('../getDevServerLocation.js');
    expect(getDevServerLocation().webSocketOrigin).toBe(expected);
  });
});
