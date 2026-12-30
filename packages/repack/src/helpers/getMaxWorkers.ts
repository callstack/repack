import os from 'node:os';

interface GetMaxWorkersOptions {
  /**
   * Cores to leave free for the main process. Use 0 when it only waits for the workers.
   */
  reservedCores?: number;
}

/**
 * Default number of workers for CPU-heavy work, same as in Metro.
 *
 * Uses nearly every core on small machines and about half of them on large ones, where
 * more workers cost memory without making builds much faster.
 */
export function getMaxWorkers({
  reservedCores = 1,
}: GetMaxWorkersOptions = {}): number {
  // `os.availableParallelism` needs Node 18.14.
  const cores = os.availableParallelism?.() ?? os.cpus().length;

  // Goes from 1 with few cores down to 0.5 with many.
  const share = 0.5 + 0.5 * Math.exp(-0.07 * cores);

  return Math.max(1, Math.ceil(cores * share - reservedCores));
}
