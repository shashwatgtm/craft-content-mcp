import { parentPort, workerData } from "node:worker_threads";
import { echoModuleUrl } from "./echo-module.mjs";

const { moduleUrl, exportName, batch } = workerData;
const fn = (await import(echoModuleUrl(moduleUrl, import.meta.url)))[exportName];
const clock = process.threadCpuUsage ?? process.cpuUsage;

function measure(input) {
  const start = clock();
  const output = fn(input);
  const cpu = clock(start);
  if (typeof output !== "string") throw new Error("Expected string output");
  return (cpu.user + cpu.system) / 1000;
}

// Warm every path, then measure both orders. Neither sample is discarded.
const quarter = input => input.slice(0, Math.ceil(input.length / 4));
for (const { input } of batch) fn(quarter(input));
parentPort.postMessage(batch.map(({ input, index }) => {
  const part = quarter(input);
  const small1 = measure(part);
  const full1 = measure(input);
  const full2 = measure(input);
  const small2 = measure(part);
  return { index, small: (small1 + small2) / 2, full: (full1 + full2) / 2, peak: Math.max(full1, full2) };
}));
