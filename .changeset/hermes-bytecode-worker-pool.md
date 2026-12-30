---
"@callstack/repack": minor
---

Fix `HermesBytecodePlugin` being very slow on Linux with many chunks. The plugin started `hermesc` and a Node process for every chunk directly from the bundler. On Linux, Node starts a process by forking the bundler, and every fork copies its page table, so each start gets slower the more memory the bundler uses. Chunks are now compiled in a pool of small worker processes, as many as fit the available CPU cores by default, and source maps are composed in the worker instead of in a separate Node process. Use the new `maxWorkers` option to change the number of workers.
