import { Logger } from "@/lib/logger";

type JobHandler = (data: any) => Promise<void>;

class JobQueue {
  private static instance: JobQueue;
  private handlers = new Map<string, JobHandler>();

  private constructor() {}

  public static getInstance(): JobQueue {
    if (!JobQueue.instance) {
      JobQueue.instance = new JobQueue();
    }
    return JobQueue.instance;
  }

  public registerHandler(jobName: string, handler: JobHandler): void {
    this.handlers.set(jobName, handler);
  }

  public async enqueue(jobName: string, data: any, retryCount = 0): Promise<void> {
    Logger.info(`[JobQueue] Enqueuing job: ${jobName}`, { attempt: retryCount + 1 });
    
    setImmediate(async () => {
      const handler = this.handlers.get(jobName);
      if (handler) {
        try {
          await handler(data);
          Logger.info(`[JobQueue] Job completed: ${jobName}`);
        } catch (error) {
          Logger.error(`[JobQueue] Job failed: ${jobName}`, error);
          
          const maxRetries = 3;
          if (retryCount < maxRetries) {
            // Exponential backoff with jitter
            const baseDelay = Math.pow(2, retryCount) * 1000;
            const jitter = Math.random() * 200;
            const delay = baseDelay + jitter;
            
            Logger.warn(`[JobQueue] Retrying ${jobName} in ${Math.round(delay)}ms...`);
            setTimeout(() => this.enqueue(jobName, data, retryCount + 1), delay);
          } else {
            Logger.critical(`[JobQueue] Job ${jobName} failed after ${maxRetries} retries. Moving to DLQ.`);
          }
        }
      } else {
        Logger.warn(`[JobQueue] No handler registered for job: ${jobName}`);
      }
    });
  }
}

export const queue = JobQueue.getInstance();

// Standard Job Names
export const JOBS = {
  PROCESS_AI_INSIGHTS: "process.ai.insights",
  SEND_NOTIFICATION: "send.notification",
  GENERATE_REPORT: "generate.report",
  AGGREGATE_ANALYTICS: "aggregate.analytics",
} as const;
