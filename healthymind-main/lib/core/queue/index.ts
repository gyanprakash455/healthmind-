export interface QueueMessage<T = any> {
  id: string;
  payload: T;
  retryCount: number;
  status: "pending" | "processing" | "failed" | "completed";
  createdAt: string;
}

export interface IQueue {
  enqueue<T>(payload: T): Promise<string>;
  dequeue<T>(): Promise<QueueMessage<T> | null>;
  ack(id: string): Promise<void>;
  nack(id: string, reason?: string): Promise<void>;
}

export class RetryQueue implements IQueue {
  // In a real production system, this would connect to Redis or PostgreSQL
  private messages: Map<string, QueueMessage> = new Map();
  private maxRetries: number;

  constructor(maxRetries = 3) {
    this.maxRetries = maxRetries;
  }

  async enqueue<T>(payload: T): Promise<string> {
    const id = Math.random().toString(36).substring(7);
    this.messages.set(id, {
      id,
      payload,
      retryCount: 0,
      status: "pending",
      createdAt: new Date().toISOString()
    });
    return id;
  }

  async dequeue<T>(): Promise<QueueMessage<T> | null> {
    for (const [id, msg] of this.messages) {
      if (msg.status === "pending" || (msg.status === "failed" && msg.retryCount < this.maxRetries)) {
        msg.status = "processing";
        this.messages.set(id, msg);
        return msg;
      }
    }
    return null;
  }

  async ack(id: string): Promise<void> {
    const msg = this.messages.get(id);
    if (msg) {
      msg.status = "completed";
      this.messages.set(id, msg);
      // Option to delete from queue completely: this.messages.delete(id);
    }
  }

  async nack(id: string, reason?: string): Promise<void> {
    const msg = this.messages.get(id);
    if (msg) {
      msg.retryCount++;
      msg.status = "failed";
      this.messages.set(id, msg);
      
      if (msg.retryCount >= this.maxRetries) {
        // Here we would typically move it to a DLQ (Dead Letter Queue)
        // await DLQRepository.insert(...)
      }
    }
  }
}

export const appQueue = new RetryQueue();
