import assert from "node:assert/strict";
import { Worker } from "node:worker_threads";

export async function assertCpuBudget(moduleUrl, exportName, inputs, budgetMs) {
  // Distribute the longest strings across workers. A process clock would count
  // other workers too, so use one worker on runtimes without a thread clock.
  const width = process.threadCpuUsage ? Math.min(4, inputs.length) : 1;
  const batches = Array.from({ length: width }, () => []);
  inputs.map((input, index) => ({ input, index }))
    .sort((a, b) => b.input.length - a.input.length)
    .forEach((entry, i) => batches[i % width].push(entry));

  // One deadline covers all workers, including import and warmup. The parent
  // can stop a blocked synchronous call even when a worker cannot run a timer.
  // Allow for scheduler delays across warmup and both orders. The CPU limit stays 4 s.
  const workers = [];
  let timer;
  let samples;
  try {
    const deadline = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("Timing workers exceeded 60000 ms")), 60000);
    });
    const jobs = batches.map(batch => new Promise((resolve, reject) => {
      const worker = new Worker(new URL("./cpu-budget-worker.mjs", import.meta.url), {
        workerData: { moduleUrl: String(moduleUrl), exportName, batch },
      });
      workers.push(worker);
      worker.once("message", resolve);
      worker.once("error", reject);
      worker.once("exit", code => reject(new Error(`Worker exited without samples: ${code}`)));
    }));
    samples = (await Promise.race([Promise.all(jobs), deadline])).flat();
  } finally {
    clearTimeout(timer);
    await Promise.all(workers.map(worker => worker.terminate()));
  }

  // The budget covers the sum of peak times across the entire corpus.
  // It is never multiplied by the number of workers.
  samples.sort((a, b) => a.index - b.index);
  assert.deepEqual(samples.map(s => s.index), inputs.map((_, i) => i));
  const total = samples.reduce((sum, sample) => sum + sample.peak, 0);
  assert.ok(Number.isFinite(total) && total < budgetMs,
    `CPU budget exceeded: ${total.toFixed(2)} ms >= ${budgetMs} ms`);
  for (const { index, small, full } of samples) {
    // A 5 ms floor keeps timer noise out of the growth ratio for cheap inputs.
    assert.ok(full < 8 * Math.max(small, 5),
      `Superlinear CPU growth on input ${index}: ${small.toFixed(2)} to ${full.toFixed(2)} ms`);
  }
  console.log(`Peak CPU total for ${samples.length} inputs: ${total.toFixed(2)} ms`);
}
