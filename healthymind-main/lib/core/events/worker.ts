import { workerTick } from "./retry-queue";
import { Logger } from "../obs/logger";
import { consumer } from "./broker/redis-consumer";
import { registerAllHandlers } from "./handlers";

let isShuttingDown = false;
let isProcessing = false;
let workerInterval: NodeJS.Timeout | null = null;
const POLLING_INTERVAL_MS = 5000; // 5 seconds for retry queue
const CONCURRENCY_LIMIT = 10;

/**
 * Event Worker
 * Background loop to process event retries and start distributed stream consumers.
 * Features concurrency control and graceful shutdown.
 */
export async function startEventWorker() {
  if (workerInterval) return;
  Logger.info("[Worker] Event infrastructure worker starting...");

  // 1. Register all institutional event handlers
  await registerAllHandlers();

  // 2. Start distributed stream consumer (Async loop)
  consumer.start().catch(err => {
    Logger.error("[Worker] Stream consumer failed", err);
  });

  // 3. Start retry queue polling loop
  const processRetryTick = async () => {
    if (isShuttingDown || isProcessing) return;
    isProcessing = true;
    try {
      await workerTick(CONCURRENCY_LIMIT);
    } catch (err) {
      Logger.error("[Worker] Retry tick failed", err as Error);
    } finally {
      isProcessing = false;
    }
  };

  workerInterval = setInterval(processRetryTick, POLLING_INTERVAL_MS);

  // Graceful shutdown
  const shutdown = async () => {
    Logger.info("[Worker] Graceful shutdown initiated");
    isShuttingDown = true;
    
    if (workerInterval) clearInterval(workerInterval);
    consumer.stop();
    
    // Wait for current retry processing to finish
    let attempts = 0;
    while (isProcessing && attempts < 10) {
      await new Promise(r => setTimeout(r, 1000));
      attempts++;
    }
    
    Logger.info("[Worker] Shutdown complete");
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

// Allow running standalone
if (require.main === module) {
  startEventWorker();
}
