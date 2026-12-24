import os from 'node:os';
import { getMaxWorkers } from '../getMaxWorkers.js';

describe('getMaxWorkers', () => {
  const { availableParallelism } = os;

  afterEach(() => {
    jest.restoreAllMocks();
    os.availableParallelism = availableParallelism;
  });

  it.each([
    { cores: 1, workers: 1, withoutReserved: 1 },
    { cores: 2, workers: 1, withoutReserved: 2 },
    { cores: 4, workers: 3, withoutReserved: 4 },
    { cores: 8, workers: 6, withoutReserved: 7 },
    { cores: 10, workers: 7, withoutReserved: 8 },
    { cores: 16, workers: 10, withoutReserved: 11 },
    { cores: 64, workers: 32, withoutReserved: 33 },
  ])('scales with $cores cores', ({ cores, workers, withoutReserved }) => {
    jest.spyOn(os, 'availableParallelism').mockReturnValue(cores);

    expect(getMaxWorkers()).toBe(workers);
    expect(getMaxWorkers({ reservedCores: 0 })).toBe(withoutReserved);
  });

  it('falls back to os.cpus on Node versions without availableParallelism', () => {
    os.availableParallelism = undefined as never;
    const cpus = jest.spyOn(os, 'cpus');

    cpus.mockReturnValue(new Array(4));
    expect(getMaxWorkers()).toBe(3);

    // Can be empty when `/proc` isn't available.
    cpus.mockReturnValue([]);
    expect(getMaxWorkers()).toBe(1);
  });
});
