import type { ChildProcess } from 'node:child_process';
import { EventEmitter } from 'node:events';
import { getMaxWorkers } from '../../helpers/index.js';
import { HermesWorkerPool } from '../HermesBytecodePlugin/utils/HermesWorkerPool.js';

class FakeWorker extends EventEmitter {
  jobs: Array<{ id: number; bundlePath: string }> = [];
  send = jest.fn((job: { id: number; bundlePath: string }) => {
    this.jobs.push(job);
  });
  connected = true;
  disconnect = jest.fn(() => {
    this.connected = false;
  });
  kill = jest.fn();

  finish(result = { composedSourceMap: true }) {
    const { id } = this.jobs.shift()!;
    this.emit('message', { id, result });
  }

  fail(error: string) {
    const { id } = this.jobs.shift()!;
    this.emit('message', { id, error });
  }
}

function createPool(maxWorkers: number) {
  const workers: FakeWorker[] = [];
  const pool = new HermesWorkerPool({
    maxWorkers,
    forkWorker: () => {
      const worker = new FakeWorker();
      workers.push(worker);
      return worker as unknown as ChildProcess;
    },
  });
  return { pool, workers };
}

function job(bundlePath: string) {
  return {
    hermesCLIPath: 'path/to/hermesc',
    reactNativePath: 'path/to/react-native',
    bundlePath,
  };
}

describe('HermesWorkerPool', () => {
  it('derives maxWorkers from available CPU cores by default', () => {
    expect(new HermesWorkerPool().maxWorkers).toBe(
      getMaxWorkers({ reservedCores: 0 })
    );
  });

  it('starts workers on demand, up to maxWorkers', () => {
    const { pool, workers } = createPool(2);
    expect(workers).toHaveLength(0);

    pool.run(job('a.bundle'));
    pool.run(job('b.bundle'));
    pool.run(job('c.bundle'));

    expect(workers).toHaveLength(2);
    expect(workers[0].jobs.map(({ bundlePath }) => bundlePath)).toEqual([
      'a.bundle',
    ]);
    expect(workers[1].jobs.map(({ bundlePath }) => bundlePath)).toEqual([
      'b.bundle',
    ]);
  });

  it('hands queued jobs to workers as they become idle', async () => {
    const { pool, workers } = createPool(1);

    const first = pool.run(job('a.bundle'));
    const second = pool.run(job('b.bundle'));
    expect(workers[0].send).toHaveBeenCalledTimes(1);

    workers[0].finish();
    await expect(first).resolves.toEqual({ composedSourceMap: true });
    expect(workers[0].send).toHaveBeenCalledTimes(2);

    workers[0].finish({ composedSourceMap: false });
    await expect(second).resolves.toEqual({ composedSourceMap: false });
    expect(workers).toHaveLength(1);
  });

  it('rejects a job that fails and keeps the worker', async () => {
    const { pool, workers } = createPool(1);

    const failing = pool.run(job('a.bundle'));
    const next = pool.run(job('b.bundle'));

    workers[0].fail('hermesc failed');
    await expect(failing).rejects.toThrow('hermesc failed');

    workers[0].finish();
    await expect(next).resolves.toEqual({ composedSourceMap: true });
    expect(workers).toHaveLength(1);
  });

  it('rejects the running job when its worker exits and replaces the worker', async () => {
    const { pool, workers } = createPool(1);

    const lost = pool.run(job('a.bundle'));
    const queued = pool.run(job('b.bundle'));

    workers[0].emit('exit', 1);
    await expect(lost).rejects.toThrow('Hermes worker exited with code 1');

    expect(workers).toHaveLength(2);
    workers[1].finish();
    await expect(queued).resolves.toEqual({ composedSourceMap: true });
  });

  it('rejects the running job when its worker fails and replaces the worker', async () => {
    const { pool, workers } = createPool(1);

    const lost = pool.run(job('a.bundle'));
    const queued = pool.run(job('b.bundle'));

    workers[0].emit('error', new Error('spawn EAGAIN'));
    await expect(lost).rejects.toThrow(
      /Hermes worker failed.*a\.bundle.*spawn EAGAIN/s
    );

    expect(workers[0].kill).toHaveBeenCalledTimes(1);

    // The exit that follows the error must not affect the new worker.
    workers[0].emit('exit', null, 'SIGTERM');
    expect(workers).toHaveLength(2);
    workers[1].finish();
    await expect(queued).resolves.toEqual({ composedSourceMap: true });
  });

  it('rejects the job when starting its worker throws', async () => {
    const pool = new HermesWorkerPool({
      maxWorkers: 1,
      forkWorker: () => {
        throw new Error('spawn ENOMEM');
      },
    });

    await expect(pool.run(job('a.bundle'))).rejects.toThrow(
      /Hermes worker failed.*a\.bundle.*spawn ENOMEM/s
    );
  });

  it('rejects queued jobs when a lost worker cannot be replaced', async () => {
    const worker = new FakeWorker();
    const forkWorker = jest
      .fn()
      .mockReturnValueOnce(worker)
      .mockImplementation(() => {
        throw new Error('spawn ENOMEM');
      });
    const pool = new HermesWorkerPool({ maxWorkers: 1, forkWorker });
    const lost = pool.run(job('a.bundle'));
    const queued = pool.run(job('b.bundle'));

    // Must not throw: nothing can catch an error thrown in an event listener.
    worker.emit('exit', null, 'SIGKILL');

    await expect(lost).rejects.toThrow(/signal SIGKILL.*a\.bundle/s);
    await expect(queued).rejects.toThrow(/b\.bundle.*spawn ENOMEM/s);
  });

  it('reports the spawn error of a worker without an IPC channel', async () => {
    const { send: _, ...events } = new FakeWorker();
    const worker = Object.assign(new EventEmitter(), events);
    const pool = new HermesWorkerPool({
      maxWorkers: 1,
      forkWorker: () => worker as unknown as ChildProcess,
    });

    const failing = pool.run(job('a.bundle'));
    worker.emit('error', new Error('spawn EMFILE'));

    await expect(failing).rejects.toThrow(/a\.bundle.*spawn EMFILE/s);
  });

  it('reports the signal and the asset when a worker is killed', async () => {
    const { pool, workers } = createPool(1);
    const lost = pool.run(job('a.bundle'));

    workers[0].emit('exit', null, 'SIGKILL');

    await expect(lost).rejects.toThrow(/signal SIGKILL.*a\.bundle/s);
  });

  it('does not reuse an idle worker that disconnected', async () => {
    const { pool, workers } = createPool(1);
    const first = pool.run(job('a.bundle'));
    workers[0].finish();
    await first;

    workers[0].connected = false;
    workers[0].emit('disconnect');
    pool.run(job('b.bundle'));

    expect(workers).toHaveLength(2);
    expect(workers[0].send).toHaveBeenCalledTimes(1);
    expect(workers[1].send).toHaveBeenCalledTimes(1);
  });

  it('skips workers that are already disconnected on close', () => {
    const { pool, workers } = createPool(1);
    pool.run(job('a.bundle')).catch(() => {});
    workers[0].connected = false;

    pool.close();

    expect(workers[0].disconnect).not.toHaveBeenCalled();
  });

  it('disconnects every worker on close', () => {
    const { pool, workers } = createPool(2);
    pool.run(job('a.bundle'));
    pool.run(job('b.bundle'));

    pool.close();

    for (const worker of workers) {
      expect(worker.disconnect).toHaveBeenCalledTimes(1);
    }
  });

  it('rejects queued jobs on close and starts no workers afterwards', async () => {
    const { pool, workers } = createPool(1);
    const running = pool.run(job('a.bundle'));
    const queued = pool.run(job('b.bundle'));

    pool.close();
    workers[0].emit('exit', 0);

    await expect(queued).rejects.toThrow('Hermes worker pool is closed');
    await expect(running).rejects.toThrow('Hermes worker exited with code 0');
    await expect(pool.run(job('c.bundle'))).rejects.toThrow(
      'Hermes worker pool is closed'
    );
    expect(workers).toHaveLength(1);
  });
});
