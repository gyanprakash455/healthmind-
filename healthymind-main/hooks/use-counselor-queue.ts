"use client";

import { useState, useEffect } from "react";

export interface QueueItem {
  id: string;
  studentName: string;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  waitTime: number; // in minutes
  status: 'waiting' | 'in-progress' | 'completed';
}

export function useCounselorQueue() {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial fetch mock
    const initialQueue: QueueItem[] = [
      { id: '1', studentName: 'Alex Johnson', severity: 'critical', waitTime: 2, status: 'waiting' },
      { id: '2', studentName: 'Jordan Smith', severity: 'high', waitTime: 15, status: 'waiting' },
      { id: '3', studentName: 'Casey Lee', severity: 'moderate', waitTime: 45, status: 'waiting' },
    ];
    setQueue(initialQueue);
    setLoading(false);

    // Live refresh every 30 seconds
    const interval = setInterval(() => {
      setQueue(prev => {
        // Randomly simulate a new student joining the queue
        if (Math.random() > 0.7) {
          const newItem: QueueItem = {
            id: Math.random().toString(36).substr(2, 9),
            studentName: 'New Student',
            severity: Math.random() > 0.5 ? 'low' : 'moderate',
            waitTime: 0,
            status: 'waiting'
          };
          return [newItem, ...prev];
        }
        return prev.map(item => ({ ...item, waitTime: item.waitTime + 1 }));
      });
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const resolveItem = (id: string) => {
    setQueue(prev => prev.filter(item => item.id !== id));
  };

  return { queue, loading, resolveItem };
}
