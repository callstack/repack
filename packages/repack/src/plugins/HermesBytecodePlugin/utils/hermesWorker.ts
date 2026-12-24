/**
 * Entry point of a {@link HermesWorkerPool} worker process.
 *
 * Gets one {@link HermesJob} at a time from the pool and sends back the result or the
 * error, with the job's id.
 */
import { type HermesJob, runHermesJob } from './runHermesJob.js';

process.on('message', async ({ id, ...job }: HermesJob & { id: number }) => {
  try {
    const result = await runHermesJob(job);
    reply({ id, result });
  } catch (error) {
    reply({ id, error: (error as Error).message });
  }
});

function reply(message: object) {
  // When another job fails, the pool closes while this one is still running. Without a
  // callback, the failed send would crash the worker and print a stack trace.
  process.send?.(message, undefined, undefined, () => {});
}

// Don't stay around after the build ends or crashes.
process.on('disconnect', () => process.exit(0));
