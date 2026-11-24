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
    process.send?.({ id, result });
  } catch (error) {
    process.send?.({ id, error: (error as Error).message });
  }
});

// Don't stay around after the build ends or crashes.
process.on('disconnect', () => process.exit(0));
