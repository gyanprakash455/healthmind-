type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

class CacheManager {
  private static instance: CacheManager;
  private storage = new Map<string, CacheEntry<any>>();

  private constructor() {}

  public static getInstance(): CacheManager {
    if (!CacheManager.instance) {
      CacheManager.instance = new CacheManager();
    }
    return CacheManager.instance;
  }

  public set<T>(key: string, value: T, ttlMs: number = 60000): void {
    this.storage.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
  }

  public get<T>(key: string): T | null {
    const entry = this.storage.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.storage.delete(key);
      return null;
    }

    return entry.value;
  }

  public delete(key: string): void {
    this.storage.delete(key);
  }

  public clear(): void {
    this.storage.clear();
  }
}

export const cache = CacheManager.getInstance();
