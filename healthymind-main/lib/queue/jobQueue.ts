import { Logger } from "@/lib/logger";

export type JobStatus = "pending" | "processing" | "completed" | "failed" | "dead";

export interface Job<T = any> {
  id: string;
  type: string;
  payload: T;
  status: JobStatus;
  retryCount: number;
  maxRetries: number;
  createdAt: string;
  updatedAt: string;
  error?: string;
  result?: any;
}

export type JobHandler<T = any> = (payload: T) => Promise<any>;

/**
 * [DEPRECATED] JobQueue
 * @deprecated Use lib/core/events/EventBus for all background and async work.
 * The EventBus provides better isolation, transactional outbox support, and distributed safe retries.
 */
export class JobQueue {
  private static instance: JobQueue;
  private handlers = new Map<string, JobHandler>();
  private jobs = new Map<string, Job>();
  private deadLetterQueue: Job[] = [];
  private processing = false;

  private constructor() {}

  static getInstance(): JobQueue {
    if (!JobQueue.instance) {
      JobQueue.instance = new JobQueue();
    }
    return JobQueue.instance;
  }

  /**
   * Register a handler for a job type.
   */
  register<T>(jobType: string, handler: JobHandler<T>): void {
    this.handlers.set(jobType, handler);
    Logger.info(`[JobQueue] Registered handler for: ${jobType}`);
  }

  /**
   * Enqueue a job for async processing.
   */
  async enqueue<T>(jobType: string, payload: T, maxRetries: number = 3): Promise<string> {
    const id = crypto.randomUUID();
    const job: Job<T> = {
      id,
      type: jobType,
      payload,
      status: "pending",
      retryCount: 0,
      maxRetries,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.jobs.set(id, job);
    Logger.info(`[JobQueue] Enqueued job ${id} (${jobType})`);

    // Auto-process in background (non-blocking)
    if (!this.processing) {
      this.processNext();
    }

    return id;
  }

  /**
   * Process the next pending job.
   */
  private async processNext(): Promise<void> {
    this.processing = true;

    for (const [id, job] of this.jobs) {
      if (job.status !== "pending" && job.status !== "failed") continue;
      if (job.status === "failed" && job.retryCount >= job.maxRetries) continue;

      const handler = this.handlers.get(job.type);
      if (!handler) {
        Logger.warn(`[JobQueue] No handler for job type: ${job.type}`);
        continue;
      }

      job.status = "processing";
      job.updatedAt = new Date().toISOString();

      try {
        const result = await handler(job.payload);
        job.status = "completed";
        job.result = result;
        job.updatedAt = new Date().toISOString();
        Logger.info(`[JobQueue] Job ${id} completed successfully`);
      } catch (error: any) {
        job.retryCount++;
        job.error = error.message;
        job.updatedAt = new Date().toISOString();

        if (job.retryCount >= job.maxRetries) {
          job.status = "dead";
          this.deadLetterQueue.push({ ...job });
          this.jobs.delete(id);
          Logger.error(`[JobQueue] Job ${id} moved to DLQ after ${job.maxRetries} retries`, error);
        } else {
          job.status = "failed";
          // Exponential backoff: 1s, 2s, 4s...
          const delay = Math.pow(2, job.retryCount) * 1000;
          Logger.warn(`[JobQueue] Job ${id} failed, retrying in ${delay}ms (attempt ${job.retryCount}/${job.maxRetries})`);
          setTimeout(() => this.processNext(), delay);
        }
      }
    }

    this.processing = false;
  }

  /**
   * Get job status.
   */
  getJob(id: string): Job | undefined {
    return this.jobs.get(id);
  }

  /**
   * Get DLQ contents for admin review.
   */
  /**
   * Get DLQ contents for admin review.
   */
  getDeadLetterQueue(): Job[] {
    return [...this.deadLetterQueue];
  }

  /**
   * Get DLQ summary for monitoring dashboard.
   */
  getDLQMetadata() {
    return {
      size: this.deadLetterQueue.length,
      types: Array.from(new Set(this.deadLetterQueue.map(j => j.type))),
      lastFailure: this.deadLetterQueue[this.deadLetterQueue.length - 1]?.updatedAt
    };
  }

  /**
   * Move a job from DLQ back to active queue for manual recovery.
   */
  async retryJobFromDLQ(id: string): Promise<boolean> {
    const index = this.deadLetterQueue.findIndex(j => j.id === id);
    if (index === -1) return false;

    const job = this.deadLetterQueue.splice(index, 1)[0];
    job.status = "pending";
    job.retryCount = 0;
    job.updatedAt = new Date().toISOString();
    this.jobs.set(job.id, job);

    Logger.info(`[JobQueue] Manually retrying job ${id} from DLQ`);
    if (!this.processing) {
      this.processNext();
    }
    return true;
  }
}

// Job type constants
export const JOB_TYPES = {
  EMOTION_ANALYSIS: "emotion:analysis",
  SEND_NOTIFICATION: "notification:send",
  GENERATE_REPORT: "report:generate",
  SYNC_STRIPE_SEATS: "stripe:sync_seats",
  AI_INSIGHTS: "ai:insights",
} as const;

export const jobQueue = JobQueue.getInstance();
