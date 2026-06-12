"use client";

import { useEffect, useCallback, useRef, useState } from "react";

const QUEUE_KEY = "mindcampus_offline_mood_queue";

interface QueuedMood {
  id: string;
  mood: number;
  note?: string;
  emotion?: string;
  queued_at: string;
}

function getQueue(): QueuedMood[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as QueuedMood[]) : [];
  } catch {
    return [];
  }
}

function setQueue(items: QueuedMood[]) {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
}

async function flush() {
  const queue = getQueue();
  if (!queue.length) return;

  const remaining: QueuedMood[] = [];
  for (const item of queue) {
    try {
      const res = await fetch("/api/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood: item.mood,
          note: item.note,
          emotion: item.emotion,
        }),
      });
      if (!res.ok) remaining.push(item);
    } catch {
      remaining.push(item);
    }
  }
  setQueue(remaining);
}

/**
 * useOfflineSync — queues mood entries when offline and syncs on reconnect.
 * Returns `saveMood` which saves immediately if online, or queues if offline.
 */
export function useOfflineSync() {
  const pendingRef = useRef(false);

  // Flush on reconnect
  useEffect(() => {
    const handleOnline = async () => {
      if (pendingRef.current) return;
      pendingRef.current = true;
      await flush();
      pendingRef.current = false;
    };

    window.addEventListener("online", handleOnline);
    // Also flush on mount if already online
    if (navigator.onLine) handleOnline();

    return () => window.removeEventListener("online", handleOnline);
  }, []);

  const saveMood = useCallback(
    async (payload: { mood: number; note?: string; emotion?: string }) => {
      if (!navigator.onLine) {
        // Queue for later
        const queue = getQueue();
        queue.push({
          id: crypto.randomUUID(),
          ...payload,
          queued_at: new Date().toISOString(),
        });
        setQueue(queue);
        return { ok: true, queued: true };
      }

      const res = await fetch("/api/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      return { ok: res.ok, queued: false, data };
    },
    []
  );

  const [queuedCount, setQueuedCount] = useState(0);

  useEffect(() => {
    setQueuedCount(getQueue().length);
    const handleStorage = (e: StorageEvent) => {
      if (e.key === QUEUE_KEY) setQueuedCount(getQueue().length);
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  return { saveMood, queuedCount };
}
