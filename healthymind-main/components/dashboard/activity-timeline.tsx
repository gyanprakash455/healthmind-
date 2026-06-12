import { cn } from "@/lib/utils";
import { Circle } from "lucide-react";

export interface TimelineItem {
  id: string;
  title: string;
  description: string;
  time: string;
  icon?: React.ReactNode;
  type: 'activity' | 'alert' | 'wellness';
}

export function ActivityTimeline({ items }: { items: TimelineItem[] }) {
  return (
    <div className="flow-root">
      <ul role="list" className="-mb-8">
        {items.map((item, itemIdx) => (
          <li key={item.id}>
            <div className="relative pb-8">
              {itemIdx !== items.length - 1 ? (
                <span className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-slate-100" aria-hidden="true" />
              ) : null}
              <div className="relative flex space-x-3">
                <div>
                  <span className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full ring-8 ring-white",
                    item.type === 'alert' ? 'bg-rose-50 text-rose-600' : 
                    item.type === 'wellness' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                  )}>
                    {item.icon || <Circle className="size-3 fill-current" />}
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">{item.description}</p>
                  </div>
                  <div className="whitespace-nowrap text-right text-xs font-medium text-slate-400">
                    <time dateTime={item.time}>{item.time}</time>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
