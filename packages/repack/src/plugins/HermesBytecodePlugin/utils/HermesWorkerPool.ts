import { type ChildProcess, fork } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import type { HermesJob, HermesJobResult } from './runHermesJob.js';

type WorkerMessage =
  | { id: number; result: HermesJobResult }
  | { id: number; error: string };

interface PendingJob {
  job: HermesJob & { id: number };
  resolve: (result: HermesJobResult) => void;
  reject: (error: Error) => void;
}

/**
 * {@link HermesWorkerPool} options.
 */
export interface HermesWorkerPoolOptions {
  /** Maximum number of worker processes. Defaults to the number of available CPUs. */
  maxWorkers?: number;

  /** Starts a worker process. Defaults to forking `hermesWorker.js`. */
  forkWorker?: () => ChildProcess;
}

/**
 * Runs {@link HermesJob}s in a pool of small worker processes.
 *
 * On Linux, Node starts a process by forking the parent, and every fork copies the
 * parent's page table. Starting hermesc for every chunk from a bundler using several GB
 * gets very slow. The workers are small, so starting hermesc from them is cheap.
 *
 * Workers are only started when there's a job, so a build that emits no matching assets
 * starts none.
 */
export class HermesWorkerPool {
  readonly maxWorkers: number;

  private forkWorker: () => ChildProcess;
  private workers = new Set<ChildProcess>();
  private idleWorkers: ChildProcess[] = [];
  private queue: PendingJob[] = [];
  private running = new Map<number, PendingJob & { worker: ChildProcess }>();
  private nextJobId = 0;
  private closed = false;

  constructor({ maxWorkers, forkWorker }: HermesWorkerPoolOptions = {}) {
    this.maxWorkers = maxWorkers ?? getAvailableParallelism();
    this.forkWorker = forkWorker ?? forkHermesWorker;
  }

  /** Queues a job and resolves once a worker has finished it. */
  run(job: HermesJob): Promise<HermesJobResult> {
    return new Promise((resolve, reject) => {
      if (this.closed) {
        reject(createClosedError());
        return;
      }

      this.queue.push({
        job: { ...job, id: this.nextJobId++ },
        resolve,
        reject,
      });
      this.dispatch();
    });
  }

  /**
   * Stops all worker processes and rejects the jobs still queued.
   *
   * Jobs that are already running are rejected once their worker exits.
   */
  close() {
    this.closed = true;

    for (const { reject } of this.queue) {
      reject(createClosedError());
    }
    this.queue = [];

    for (const worker of this.workers) {
      // Disconnecting twice emits an `error`.
      if (worker.connected) {
        worker.disconnect();
      }
    }
    this.workers.clear();
    this.idleWorkers = [];
  }

  private dispatch() {
    while (!this.closed && this.queue.length > 0) {
      let worker: ChildProcess | undefined;
      try {
        worker = this.idleWorkers.pop() ?? this.startWorker();
      } catch (error) {
        // Some spawn errors, like ENOMEM, are thrown instead of emitted.
        const { job, reject } = this.queue.shift()!;
        reject(createWorkerError('Hermes worker failed', job, error as Error));
        continue;
      }

      if (!worker) {
        return;
      }

      const pendingJob = this.queue.shift()!;
      this.running.set(pendingJob.job.id, { ...pendingJob, worker });
      // There's no IPC channel when the process couldn't be started because of too many
      // open files. The `error` event that follows rejects the job.
      worker.send?.(pendingJob.job);
    }
  }

  private startWorker(): ChildProcess | undefined {
    if (this.workers.size >= this.maxWorkers) {
      return undefined;
    }

    const worker = this.forkWorker();
    this.workers.add(worker);

    worker.on('message', (message: WorkerMessage) => {
      const runningJob = this.running.get(message.id);
      if (!runningJob) {
        return;
      }

      this.running.delete(message.id);
      this.idleWorkers.push(worker);

      if ('error' in message) {
        runningJob.reject(new Error(message.error));
      } else {
        runningJob.resolve(message.result);
      }

      this.dispatch();
    });

    worker.on('exit', (code, signal) => {
      this.removeWorker(
        worker,
        `Hermes worker exited with ${signal ? `signal ${signal}` : `code ${code}`}`
      );
    });

    // Emitted when the worker can't be started or a job can't be sent to it. Without a
    // listener it would crash the bundler.
    worker.on('error', (error) => {
      worker.kill();
      this.removeWorker(worker, 'Hermes worker failed', error);
    });

    // The process can outlive its IPC channel for a moment, don't give it more jobs.
    worker.on('disconnect', () => {
      this.workers.delete(worker);
      this.idleWorkers = this.idleWorkers.filter((idle) => idle !== worker);
    });

    return worker;
  }

  /** Forgets a lost worker and rejects the job it was running. */
  private removeWorker(worker: ChildProcess, reason: string, error?: Error) {
    this.workers.delete(worker);
    this.idleWorkers = this.idleWorkers.filter((idle) => idle !== worker);

    for (const [id, runningJob] of this.running) {
      if (runningJob.worker === worker) {
        this.running.delete(id);
        runningJob.reject(createWorkerError(reason, runningJob.job, error));
      }
    }

    // Replace the lost worker for jobs that are still queued.
    this.dispatch();
  }
}

function forkHermesWorker() {
  return fork(path.join(__dirname, 'hermesWorker.js'), [], {
    // With the bundler's `--inspect-brk`, workers would wait for a debugger forever.
    execArgv: process.execArgv.filter((arg) => !arg.startsWith('--inspect')),
  });
}

function createWorkerError(reason: string, job: HermesJob, error?: Error) {
  return new Error(
    `[RepackHermesBytecodePlugin] ${reason} while compiling ${job.bundlePath}` +
      (error ? `. Reason:\n${error}` : '')
  );
}

function createClosedError() {
  return new Error('[RepackHermesBytecodePlugin] Hermes worker pool is closed');
}

function getAvailableParallelism() {
  // `os.availableParallelism` needs Node 18.14, and only respects CPU quotas in containers
  // on recent Node versions. `os.cpus` can be empty when `/proc` isn't available.
  return os.availableParallelism?.() ?? Math.max(1, os.cpus().length);
}
